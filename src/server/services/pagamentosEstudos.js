import { createHmac, timingSafeEqual } from 'crypto';

/**
 * Pagamentos da assinatura de Estudos, recebidos pelo webhook da Kiwify (POST /api/estudos-pagamento).
 *
 * - Cada aviso chega assinado: ?signature=<HMAC-SHA1 em hex do corpo exatamente como chegou>, com o token
 *   cadastrado no webhook da Kiwify como chave (KIWIFY_WEBHOOK_TOKEN). Sem token configurado, nada é aceito.
 * - Todo aviso válido fica em estudos_pagamentos (o mesmo pedido + evento só conta uma vez).
 * - Compra aprovada ou renovação: o acesso da conta com o mesmo e-mail vai até o fim do período pago, mais 1 dia
 *   de folga. Reembolso ou chargeback: o acesso acaba na hora. Assinatura cancelada: vale até o fim do período.
 * - Se ainda não existe conta com o e-mail, o pagamento fica guardado e vale quando a pessoa se cadastrar.
 * - Logins de convite (sem prazo) e o master nunca são alterados.
 */

const DIA = 86400000;

export const SCHEMA_PAGAMENTOS = [
  `create table if not exists estudos_pagamentos (
    id serial primary key,
    email text not null,
    evento text not null,
    pedido text not null,
    assinatura text,
    acesso_ate timestamptz,
    revogado boolean not null default false,
    recebido_em timestamptz not null default now(),
    dados jsonb not null,
    unique (pedido, evento)
  )`,
  `create index if not exists estudos_pagamentos_email on estudos_pagamentos (email)`,
];

export class ErroPagamento extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem);
    this.status = status;
  }
}

/** Confere ?signature= (HMAC-SHA1 hex do corpo cru com o token do webhook) */
export function assinaturaValida(corpoCru, assinatura, token) {
  if (!token || typeof assinatura !== 'string' || !/^[0-9a-f]{40}$/i.test(assinatura)) return false;
  const esperado = createHmac('sha1', token).update(corpoCru).digest('hex');
  const a = Buffer.from(esperado);
  const b = Buffer.from(assinatura.toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}

const data = (v) => {
  const t = v ? new Date(String(v).replace(' ', 'T')).getTime() : NaN;
  return Number.isFinite(t) ? t : null;
};

const emailDe = (aviso) => {
  const e = aviso?.Customer?.email ?? aviso?.customer?.email ?? '';
  return typeof e === 'string' ? e.trim().toLowerCase() : '';
};

/**
 * O que um aviso da Kiwify faz com o acesso, sem tocar no banco.
 * Devolve { email, evento, pedido, assinatura, acao: 'liberar' | 'revogar' | 'cancelar' | 'nada', acessoAte }.
 * acessoAte (ms) é a data até quando a conta passa a valer (para 'liberar', 'revogar' e 'cancelar').
 */
export function interpretarAviso(aviso, agora = Date.now()) {
  if (!aviso || typeof aviso !== 'object') throw new ErroPagamento('Aviso inválido.');
  const evento = String(aviso.webhook_event_type || '');
  const pedido = String(aviso.order_id || '');
  if (!evento || !pedido) throw new ErroPagamento('Aviso sem evento ou pedido.');
  const sub = aviso.Subscription || null;
  const base = { email: emailDe(aviso), evento, pedido, assinatura: aviso.subscription_id || sub?.id || null };

  // Fim do período pago, pela ordem de confiança: o acesso que a Kiwify diz, a próxima cobrança,
  // o passe com data fixa (ESTUDOS_PASSE_ATE) e, por fim, 31 dias
  const fimPeriodo = () => {
    const doKiwify = data(sub?.customer_access?.access_until) ?? data(sub?.next_payment);
    if (doKiwify) return doKiwify;
    const passe = data(process.env.ESTUDOS_PASSE_ATE);
    if (!sub && passe) return passe;
    return agora + 31 * DIA;
  };

  switch (evento) {
    case 'order_approved':
    case 'subscription_renewed':
      if (aviso.order_status && aviso.order_status !== 'paid') return { ...base, acao: 'nada', acessoAte: null };
      return { ...base, acao: 'liberar', acessoAte: Math.max(fimPeriodo(), agora) + DIA };
    case 'order_refunded':
    case 'chargeback':
      return { ...base, acao: 'revogar', acessoAte: agora };
    case 'subscription_canceled': {
      const temAcesso = sub?.customer_access?.has_access;
      const ate = data(sub?.customer_access?.access_until) ?? data(sub?.next_payment);
      if (temAcesso === false || !ate) return { ...base, acao: 'cancelar', acessoAte: agora };
      return { ...base, acao: 'cancelar', acessoAte: ate + DIA };
    }
    default:
      // pix/boleto gerado, recusado, atrasado... ficam só registrados
      return { ...base, acao: 'nada', acessoAte: null };
  }
}

/**
 * Registra o aviso e aplica na conta do e-mail. Devolve { ok, aplicado, duplicado }.
 * query: (sql, params) => linhas
 */
export async function registrarAviso(query, aviso, agora = Date.now()) {
  const r = interpretarAviso(aviso, agora);
  if (!r.email) throw new ErroPagamento('Aviso sem e-mail do cliente.');
  const acessoIso = r.acessoAte ? new Date(r.acessoAte).toISOString() : null;
  const revogado = r.acao === 'revogar' || (r.acao === 'cancelar' && r.acessoAte <= agora);
  const [novo] = await query(
    `insert into estudos_pagamentos (email, evento, pedido, assinatura, acesso_ate, revogado, dados)
     values ($1, $2, $3, $4, $5, $6, $7::jsonb)
     on conflict (pedido, evento) do nothing returning id`,
    [r.email, r.evento, r.pedido, r.assinatura, acessoIso, revogado, JSON.stringify(aviso)]
  );
  if (!novo) return { ok: true, aplicado: false, duplicado: true };
  if (r.acao === 'nada') return { ok: true, aplicado: false };

  // Só contas que têm prazo (cadastro aberto); convites e o master ficam como estão
  const plano = r.acao === 'liberar' ? 'assinante' : r.acao === 'revogar' ? 'teste' : null;
  const linhas = await query(
    `update estudos_usuarios
        set acesso_ate = $2, plano = coalesce($3, plano)
      where email = $1 and papel <> 'master' and origem = 'cadastro'
      returning id`,
    [r.email, acessoIso, plano]
  );
  return { ok: true, aplicado: linhas.length > 0 };
}
