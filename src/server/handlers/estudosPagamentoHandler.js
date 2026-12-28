import { getDb } from '../services/bancoQuestoes.js';
import { ErroPagamento, assinaturaValida, registrarAviso } from '../services/pagamentosEstudos.js';

/**
 * Webhook da Kiwify para a assinatura de Estudos: POST /api/estudos-pagamento?signature=<hmac>
 * Configure na Kiwify (Apps → Webhooks) com os eventos de compra aprovada, reembolso, chargeback e assinatura
 * (renovada, cancelada, atrasada), e guarde o token do webhook em KIWIFY_WEBHOOK_TOKEN na Vercel.
 */

/** Corpo exatamente como chegou: a assinatura é calculada sobre esses bytes */
async function corpoCru(req) {
  if (typeof req.rawBody === 'string' || Buffer.isBuffer(req.rawBody)) return Buffer.from(req.rawBody);
  if (req.readable && !req.readableEnded) {
    const partes = [];
    for await (const parte of req) partes.push(typeof parte === 'string' ? Buffer.from(parte) : parte);
    if (partes.length) return Buffer.concat(partes);
  }
  // Ambiente que já leu e interpretou o JSON: a Kiwify manda JSON compacto, então serializar de novo
  // reproduz os mesmos bytes. Se não reproduzir, a assinatura não confere e o aviso é recusado.
  if (req.body && typeof req.body === 'object') return Buffer.from(JSON.stringify(req.body));
  if (typeof req.body === 'string') return Buffer.from(req.body);
  return Buffer.alloc(0);
}

export default async function estudosPagamentoHandler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' });
  res.setHeader('Cache-Control', 'no-store');

  const token = process.env.KIWIFY_WEBHOOK_TOKEN || '';
  if (!token) return res.status(503).json({ error: 'Webhook de pagamento não configurado.' });

  const assinatura = req.query?.signature ?? new URL(req.url || '/', 'http://x').searchParams.get('signature');
  const cru = await corpoCru(req);
  if (!assinaturaValida(cru, assinatura, token)) return res.status(401).json({ error: 'Assinatura inválida.' });

  let aviso;
  try {
    aviso = JSON.parse(cru.toString('utf8'));
  } catch {
    return res.status(400).json({ error: 'Corpo inválido.' });
  }

  try {
    return res.status(200).json(await registrarAviso(await getDb(), aviso));
  } catch (err) {
    if (err instanceof ErroPagamento) return res.status(err.status).json({ error: err.message });
    console.error('estudos-pagamento:', err);
    // 500: a Kiwify tenta de novo mais tarde
    return res.status(500).json({ error: 'Não foi possível registrar o pagamento agora.' });
  }
}
