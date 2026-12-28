import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

/**
 * Logins da página de Estudos e o progresso de cada um no Postgres.
 *
 * - Logins de convite são criados pelo usuário master (papel 'master'), na página de admin, e não vencem.
 * - Cadastro aberto (só com ESTUDOS_CADASTRO_ABERTO=1): a pessoa cria a própria conta com ESTUDOS_DIAS_TESTE dias
 *   de teste (7 por padrão). Depois disso o acesso vale até a data paga (ver pagamentosEstudos.js). Uma conta
 *   vencida ainda entra e sincroniza o progresso, mas o conteúdo (trilha, questões, teoria...) responde 402.
 * - O master é criado uma única vez, quando ainda não existe nenhum login, por quem souber o código de acesso
 *   (a senha antiga da página: ESTUDOS_SENHA, ou ADMIN_PASSWORD na falta dela). Depois disso não dá para criar outro.
 * - A senha é guardada como hash scrypt com sal.
 * - Quem entra recebe um token de 30 dias: "v3.<usuário>.<geração>.<expira em ms>.<HMAC>". O segredo do HMAC vem
 *   de ESTUDOS_SEGREDO ou, na falta dele, é gerado uma vez e guardado no próprio banco.
 * - A cada pedido o login é conferido no banco (com cache curto): desativar o login ou trocar a senha dele
 *   aumenta a "geração" e derruba as sessões abertas.
 * - O progresso (concursos, edital, sessões, questões, revisões...) fica num JSON por usuário, com
 *   número de versão para detectar quando outro aparelho salvou antes (ver salvarProgresso).
 * - O texto das aulas e materiais (que no navegador fica no IndexedDB) fica em estudos_arquivos.
 */

const scrypt = promisify(scryptCb);
const VALIDADE_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_FALHAS = 8;
const BLOQUEIO_MIN = 15;
export const MAX_PROGRESSO = 4 * 1024 * 1024; // a Vercel recusa corpos acima de 4,5 MB
export const MAX_ARQUIVO = 1024 * 1024;

export const SCHEMA_CONTAS = [
  `create table if not exists estudos_usuarios (
    id serial primary key,
    email text not null unique,
    nome text not null default '',
    senha_hash text not null,
    falhas integer not null default 0,
    bloqueado_ate timestamptz,
    criado_em timestamptz not null default now(),
    ultimo_acesso timestamptz
  )`,
  `alter table estudos_usuarios add column if not exists papel text not null default 'aluno'`,
  `alter table estudos_usuarios add column if not exists ativo boolean not null default true`,
  `alter table estudos_usuarios add column if not exists geracao integer not null default 0`,
  `alter table estudos_usuarios add column if not exists criado_por integer`,
  // null = sem vencimento (logins de convite e o master)
  `alter table estudos_usuarios add column if not exists acesso_ate timestamptz`,
  // 'convite' (criado pelo master) ou 'cadastro' (a própria pessoa criou)
  `alter table estudos_usuarios add column if not exists origem text not null default 'convite'`,
  // null (convite), 'teste' ou 'assinante'
  `alter table estudos_usuarios add column if not exists plano text`,
  `create table if not exists estudos_progresso (
    usuario_id integer primary key references estudos_usuarios(id) on delete cascade,
    dados jsonb not null,
    versao integer not null default 1,
    tamanho integer not null default 0,
    atualizado_em timestamptz not null default now()
  )`,
  `create table if not exists estudos_arquivos (
    usuario_id integer not null references estudos_usuarios(id) on delete cascade,
    id text not null,
    conteudo text not null,
    atualizado_em timestamptz not null default now(),
    primary key (usuario_id, id)
  )`,
];

export class ErroAcesso extends Error {
  constructor(mensagem, status = 401) {
    super(mensagem);
    this.status = status;
  }
}

const iguais = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/* ───────────── Segredo dos tokens ───────────── */

let segredoCache = null;

async function segredo(query) {
  if (process.env.ESTUDOS_SEGREDO) return process.env.ESTUDOS_SEGREDO;
  if (segredoCache) return segredoCache;
  await query(`insert into banco_meta (chave, valor) values ('segredo_tokens', $1) on conflict (chave) do nothing`, [randomBytes(32).toString('base64url')]);
  const [linha] = await query(`select valor from banco_meta where chave = 'segredo_tokens'`);
  segredoCache = linha.valor;
  return segredoCache;
}

const assinar = (chave, usuarioId, geracao, expira) =>
  createHmac('sha256', chave).update(`estudos:v3:${usuarioId}:${geracao}:${expira}`).digest('base64url');

const comoIso = (v) => (v ? new Date(v).toISOString() : null);

const publico = (u) => ({
  id: u.id,
  email: u.email,
  nome: u.nome,
  papel: u.papel || 'aluno',
  acessoAte: comoIso(u.acesso_ate),
  plano: u.plano || null,
});

/** true se a conta tem prazo e ele já passou (o master e os convites não vencem) */
export const acessoVencido = (u) => !!u?.acessoAte && u.papel !== 'master' && new Date(u.acessoAte).getTime() < Date.now();

async function emitirToken(query, usuario) {
  const expira = Date.now() + VALIDADE_MS;
  const g = usuario.geracao || 0;
  const token = `v3.${usuario.id}.${g}.${expira}.${assinar(await segredo(query), usuario.id, g, expira)}`;
  return { token, expira, usuario: publico(usuario) };
}

// Login conferido há pouco (por instância do servidor): evita uma consulta a mais em cada pedido
const cacheLogins = new Map();
const CACHE_MS = 30000;
const esquecerLogin = (id) => cacheLogins.delete(Number(id));

/** Usuário ({ id, email, nome, papel }) do token em Authorization: Bearer; lança ErroAcesso se não valer */
export async function exigirAcesso(query, req) {
  const auth = req.headers?.authorization || req.headers?.Authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) throw new ErroAcesso('Entre na sua conta para continuar.');
  const [v, id, geracao, expira, assinatura] = token.split('.');
  if (v !== 'v3' || ![id, geracao, expira].every((x) => /^\d+$/.test(x || '')) || !assinatura) {
    throw new ErroAcesso('Entre na sua conta para continuar.');
  }
  if (Number(expira) < Date.now() || !iguais(assinatura, assinar(await segredo(query), id, geracao, expira))) {
    throw new ErroAcesso('Sua sessão expirou. Entre de novo.');
  }
  let u = cacheLogins.get(Number(id));
  if (!u || u.em < Date.now() - CACHE_MS) {
    const [linha] = await query(`select id, email, nome, papel, ativo, geracao, acesso_ate, plano from estudos_usuarios where id = $1`, [Number(id)]);
    u = linha ? { ...linha, em: Date.now() } : null;
    if (u) cacheLogins.set(u.id, u);
  }
  if (!u || !u.ativo || u.geracao !== Number(geracao)) throw new ErroAcesso('Seu acesso foi alterado pelo administrador. Entre de novo.');
  return publico(u);
}

/** Conteúdo pago: com o teste ou a assinatura vencidos, responde 402 (a tela mostra como assinar) */
export function exigirAssinatura(usuario) {
  if (acessoVencido(usuario)) throw new ErroAcesso('Seu período de acesso terminou. Assine para continuar estudando.', 402);
}

export function exigirMaster(usuario) {
  if (usuario?.papel !== 'master') throw new ErroAcesso('Só o usuário master pode fazer isso.', 403);
}

/* ───────────── Senhas ───────────── */

async function hashSenha(senha) {
  const sal = randomBytes(16);
  const hash = await scrypt(senha, sal, 64);
  return `scrypt$${sal.toString('base64url')}$${hash.toString('base64url')}`;
}

async function conferirSenha(senha, guardado) {
  const [tipo, sal, hash] = String(guardado).split('$');
  if (tipo !== 'scrypt' || !sal || !hash) return false;
  const calculado = await scrypt(senha, Buffer.from(sal, 'base64url'), 64);
  return iguais(calculado.toString('base64url'), hash);
}

const normalizarEmail = (email) => (typeof email === 'string' ? email.trim().toLowerCase() : '');
const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 200;
const nomeValido = (nome) => (typeof nome === 'string' ? nome.trim().slice(0, 80) : '');

function validarSenhaNova(senha) {
  if (typeof senha !== 'string' || senha.length < 8) throw new ErroAcesso('A senha precisa ter pelo menos 8 caracteres.', 400);
  if (senha.length > 200) throw new ErroAcesso('Senha longa demais.', 400);
}

/* ───────────── Entrada e master ───────────── */

const codigoAcesso = () => process.env.ESTUDOS_SENHA || process.env.ADMIN_PASSWORD || '';

/** Sem nenhum login no banco, a tela de entrada mostra a configuração do master */
export async function situacao(query) {
  const [{ n }] = await query(`select count(*)::int as n from estudos_usuarios`);
  return {
    precisaConfigurar: n === 0,
    cadastroAberto: cadastroAberto(),
    diasTeste: diasTeste(),
    checkoutUrl: checkoutUrl(),
  };
}

/* ───────────── Cadastro aberto ───────────── */

export const cadastroAberto = () => process.env.ESTUDOS_CADASTRO_ABERTO === '1';

export const diasTeste = () => {
  const d = Number(process.env.ESTUDOS_DIAS_TESTE);
  return Number.isInteger(d) && d >= 0 && d <= 60 ? d : 7;
};

/** Link do checkout (Kiwify); só aceita https, para a tela nunca mandar a pessoa para outro lugar */
export const checkoutUrl = () => {
  const url = process.env.ESTUDOS_CHECKOUT_URL || '';
  return /^https:\/\/[^\s]+$/.test(url) ? url : null;
};

/**
 * A pessoa cria a própria conta (aluno, origem 'cadastro') com os dias de teste.
 * Se ela já pagou com este e-mail antes de se cadastrar, a data paga vale desde já.
 */
export async function cadastrar(query, { nome, email, senha }) {
  if (!cadastroAberto()) throw new ErroAcesso('O cadastro ainda não está aberto.', 403);
  const e = normalizarEmail(email);
  if (!emailValido(e)) throw new ErroAcesso('Digite um e-mail válido.', 400);
  validarSenhaNova(senha);
  const fimTeste = new Date(Date.now() + diasTeste() * 86400000).toISOString();
  const [novo] = await query(
    `insert into estudos_usuarios (email, nome, senha_hash, papel, origem, plano, acesso_ate, ultimo_acesso)
     values ($1, $2, $3, 'aluno', 'cadastro', 'teste', $4, now())
     on conflict (email) do nothing
     returning id, email, nome, papel, geracao, acesso_ate, plano`,
    [e, nomeValido(nome), await hashSenha(senha), fimTeste]
  );
  if (!novo) {
    await esperar(600);
    throw new ErroAcesso('Já existe uma conta com este e-mail. Entre com a sua senha.', 409);
  }
  const pago = await pagamentoPendente(query, e);
  if (pago) {
    const [atualizado] = await query(
      `update estudos_usuarios set acesso_ate = $2, plano = $3 where id = $1 returning id, email, nome, papel, geracao, acesso_ate, plano`,
      [novo.id, pago.acessoAte, pago.plano]
    );
    return emitirToken(query, atualizado);
  }
  return emitirToken(query, novo);
}

/** Último pagamento recebido para o e-mail antes de a conta existir: { acessoAte, plano } ou null */
async function pagamentoPendente(query, email) {
  const [p] = await query(
    `select acesso_ate, revogado from estudos_pagamentos where email = $1 and acesso_ate is not null
     order by recebido_em desc, id desc limit 1`,
    [email]
  );
  // Reembolso, chargeback ou prazo já passado: fica só o teste normal
  if (!p || p.revogado || new Date(p.acesso_ate).getTime() < Date.now()) return null;
  return { acessoAte: comoIso(p.acesso_ate), plano: 'assinante' };
}

/** Cria o usuário master — só enquanto não existe nenhum login, e exige o código de acesso */
export async function configurarMaster(query, { nome, email, senha, codigo }) {
  const certo = codigoAcesso();
  if (!certo) throw new ErroAcesso('Defina ESTUDOS_SENHA no servidor para configurar o master.', 503);
  if (typeof codigo !== 'string' || !iguais(codigo, certo)) {
    await esperar(600);
    throw new ErroAcesso('Código de acesso incorreto.', 403);
  }
  const e = normalizarEmail(email);
  if (!emailValido(e)) throw new ErroAcesso('Digite um e-mail válido.', 400);
  validarSenhaNova(senha);
  // insert condicional: duas configurações ao mesmo tempo não criam dois masters
  const [novo] = await query(
    `insert into estudos_usuarios (email, nome, senha_hash, papel, ultimo_acesso)
     select $1, $2, $3, 'master', now() where not exists (select 1 from estudos_usuarios)
     returning id, email, nome, papel, geracao`,
    [e, nomeValido(nome), await hashSenha(senha)]
  );
  if (!novo) throw new ErroAcesso('O master já foi configurado. Entre com seu login.', 409);
  return emitirToken(query, novo);
}

export async function entrar(query, { email, senha }) {
  const e = normalizarEmail(email);
  if (!e || typeof senha !== 'string' || !senha) throw new ErroAcesso('Digite o e-mail e a senha.', 400);
  const [u] = await query(
    `select id, email, nome, papel, ativo, geracao, acesso_ate, plano, senha_hash, falhas, bloqueado_ate from estudos_usuarios where email = $1`,
    [e]
  );
  if (u?.bloqueado_ate && new Date(u.bloqueado_ate) > new Date()) {
    throw new ErroAcesso(`Muitas tentativas erradas. Tente de novo em até ${BLOQUEIO_MIN} minutos.`, 429);
  }
  if (!u || !(await conferirSenha(senha, u.senha_hash))) {
    if (u) {
      const falhas = (u.falhas || 0) + 1;
      // Na 8ª senha errada seguida o login fica bloqueado por 15 minutos (e o contador recomeça)
      await query(`update estudos_usuarios set falhas = $2, bloqueado_ate = $3 where id = $1`, [
        u.id,
        falhas >= MAX_FALHAS ? 0 : falhas,
        falhas >= MAX_FALHAS ? new Date(Date.now() + BLOQUEIO_MIN * 60000).toISOString() : null,
      ]);
    }
    await esperar(600);
    throw new ErroAcesso('E-mail ou senha incorretos.');
  }
  if (!u.ativo) throw new ErroAcesso('Este login está desativado. Fale com o administrador.', 403);
  await query(`update estudos_usuarios set falhas = 0, bloqueado_ate = null, ultimo_acesso = now() where id = $1`, [u.id]);
  return emitirToken(query, u);
}

export async function eu(query, usuarioId) {
  const [u] = await query(`select id, email, nome, papel, acesso_ate, plano from estudos_usuarios where id = $1`, [usuarioId]);
  if (!u) throw new ErroAcesso('Conta não encontrada. Entre de novo.');
  esquecerLogin(usuarioId);
  return { usuario: publico(u) };
}

/** Troca a própria senha: as sessões em outros aparelhos caem e esta recebe um token novo */
export async function trocarSenha(query, usuarioId, { atual, nova }) {
  const [u] = await query(`select senha_hash from estudos_usuarios where id = $1`, [usuarioId]);
  if (!u) throw new ErroAcesso('Conta não encontrada. Entre de novo.');
  if (typeof atual !== 'string' || !(await conferirSenha(atual, u.senha_hash))) {
    await esperar(600);
    throw new ErroAcesso('A senha atual está incorreta.', 403);
  }
  validarSenhaNova(nova);
  const [atualizado] = await query(
    `update estudos_usuarios set senha_hash = $2, geracao = geracao + 1 where id = $1 returning id, email, nome, papel, geracao, acesso_ate, plano`,
    [usuarioId, await hashSenha(nova)]
  );
  esquecerLogin(usuarioId);
  return { ok: true, ...(await emitirToken(query, atualizado)) };
}

/* ───────────── Logins (só o master) ───────────── */

export function listarLogins(query) {
  return query(
    `select u.id, u.email, u.nome, u.papel, u.ativo, u.criado_em as "criadoEm", u.ultimo_acesso as "ultimoAcesso",
            p.versao, p.tamanho, p.atualizado_em as "salvoEm"
     from estudos_usuarios u left join estudos_progresso p on p.usuario_id = u.id
     order by u.papel = 'master' desc, lower(coalesce(nullif(u.nome, ''), u.email))`
  );
}

export async function criarLogin(query, master, { nome, email, senha }) {
  const e = normalizarEmail(email);
  if (!emailValido(e)) throw new ErroAcesso('Digite um e-mail válido.', 400);
  validarSenhaNova(senha);
  const [novo] = await query(
    `insert into estudos_usuarios (email, nome, senha_hash, papel, criado_por) values ($1, $2, $3, 'aluno', $4)
     on conflict (email) do nothing returning id, email, nome, papel, ativo`,
    [e, nomeValido(nome), await hashSenha(senha), master.id]
  );
  if (!novo) throw new ErroAcesso('Já existe um login com este e-mail.', 409);
  return { usuario: novo };
}

/** Altera nome, e-mail, senha ou ativo de um login. Senha nova ou desativar derruba as sessões dele. */
export async function atualizarLogin(query, master, { id, nome, email, senha, ativo }) {
  const alvo = Number(id);
  const [u] = await query(`select id from estudos_usuarios where id = $1`, [alvo]);
  if (!u) throw new ErroAcesso('Login não encontrado.', 404);
  const sets = [];
  const vals = [alvo];
  const definir = (coluna, valor) => {
    vals.push(valor);
    sets.push(`${coluna} = $${vals.length}`);
  };
  if (nome !== undefined) definir('nome', nomeValido(nome));
  if (email !== undefined) {
    const e = normalizarEmail(email);
    if (!emailValido(e)) throw new ErroAcesso('Digite um e-mail válido.', 400);
    definir('email', e);
  }
  let derrubar = false;
  if (senha !== undefined) {
    validarSenhaNova(senha);
    definir('senha_hash', await hashSenha(senha));
    sets.push('falhas = 0', 'bloqueado_ate = null');
    derrubar = true;
  }
  if (ativo !== undefined) {
    if (alvo === master.id && !ativo) throw new ErroAcesso('Você não pode desativar o seu próprio login.', 400);
    definir('ativo', !!ativo);
    if (!ativo) derrubar = true;
  }
  if (!sets.length) return { ok: true };
  // O próprio master trocando a senha aqui continuaria com a sessão: só derruba as dos outros
  if (derrubar && alvo !== master.id) sets.push('geracao = geracao + 1');
  try {
    await query(`update estudos_usuarios set ${sets.join(', ')} where id = $1`, vals);
  } catch (e) {
    if (/unique|duplicate/i.test(e.message)) throw new ErroAcesso('Já existe um login com este e-mail.', 409);
    throw e;
  }
  esquecerLogin(alvo);
  return { ok: true };
}

/** Apaga o login, o progresso e os textos dele (o master não pode ser apagado) */
export async function excluirLogin(query, master, { id }) {
  const alvo = Number(id);
  if (alvo === master.id) throw new ErroAcesso('Você não pode excluir o seu próprio login.', 400);
  await query(`delete from estudos_usuarios where id = $1 and papel <> 'master'`, [alvo]);
  esquecerLogin(alvo);
  return { ok: true };
}

/* ───────────── Progresso ───────────── */

const comoData = (v) => (v ? new Date(v).toISOString() : null);

/** Só a versão (para saber, sem baixar tudo, se outro aparelho salvou) */
export async function versaoProgresso(query, usuarioId) {
  const [p] = await query(`select versao, atualizado_em from estudos_progresso where usuario_id = $1`, [usuarioId]);
  return { versao: p?.versao || 0, atualizadoEm: comoData(p?.atualizado_em) };
}

export async function baixarProgresso(query, usuarioId) {
  const [p] = await query(`select dados, versao, atualizado_em from estudos_progresso where usuario_id = $1`, [usuarioId]);
  if (!p) return { dados: null, versao: 0, atualizadoEm: null };
  const dados = typeof p.dados === 'string' ? JSON.parse(p.dados) : p.dados;
  return { dados, versao: p.versao, atualizadoEm: comoData(p.atualizado_em) };
}

/**
 * Grava o progresso se ninguém salvou depois da versão em que o aparelho se baseou (versaoBase).
 * Se outro aparelho salvou antes, devolve { conflito: true, ...progresso atual } para o aparelho juntar e reenviar.
 */
export async function salvarProgresso(query, usuarioId, { dados, versaoBase }) {
  if (!dados || typeof dados !== 'object' || !Array.isArray(dados.concursos)) throw new ErroAcesso('Progresso inválido.', 400);
  const json = JSON.stringify(dados);
  if (json.length > MAX_PROGRESSO) throw new ErroAcesso('O progresso passou do limite de 4 MB. Apague anotações ou materiais antigos.', 413);
  const base = Number(versaoBase) || 0;
  let linha;
  if (base === 0) {
    [linha] = await query(
      `insert into estudos_progresso (usuario_id, dados, versao, tamanho) values ($1, $2::jsonb, 1, $3)
       on conflict (usuario_id) do nothing returning versao, atualizado_em`,
      [usuarioId, json, json.length]
    );
  } else {
    [linha] = await query(
      `update estudos_progresso set dados = $2::jsonb, versao = versao + 1, tamanho = $4, atualizado_em = now()
       where usuario_id = $1 and versao = $3 returning versao, atualizado_em`,
      [usuarioId, json, base, json.length]
    );
  }
  if (!linha) return { conflito: true, ...(await baixarProgresso(query, usuarioId)) };
  return { versao: linha.versao, atualizadoEm: comoData(linha.atualizado_em) };
}

/* ───────────── Texto das aulas e materiais ───────────── */

const idArquivo = (id) => {
  if (typeof id !== 'string' || !id || id.length > 100) throw new ErroAcesso('Arquivo inválido.', 400);
  return id;
};

export async function salvarArquivo(query, usuarioId, { id, conteudo }) {
  if (typeof conteudo !== 'string') throw new ErroAcesso('Só textos são salvos na conta.', 400);
  if (conteudo.length > MAX_ARQUIVO) throw new ErroAcesso('Texto grande demais para salvar na conta (limite de 1 MB).', 413);
  await query(
    `insert into estudos_arquivos (usuario_id, id, conteudo) values ($1, $2, $3)
     on conflict (usuario_id, id) do update set conteudo = excluded.conteudo, atualizado_em = now()`,
    [usuarioId, idArquivo(id), conteudo]
  );
  return { ok: true };
}

export async function lerArquivos(query, usuarioId, { ids }) {
  const lista = (Array.isArray(ids) ? ids : []).slice(0, 500).map(idArquivo);
  if (!lista.length) return { arquivos: {} };
  const linhas = await query(`select id, conteudo from estudos_arquivos where usuario_id = $1 and id = any($2::text[])`, [usuarioId, lista]);
  return { arquivos: Object.fromEntries(linhas.map((l) => [l.id, l.conteudo])) };
}

export async function apagarArquivos(query, usuarioId, { ids }) {
  const lista = (Array.isArray(ids) ? ids : []).slice(0, 2000).map(idArquivo);
  if (lista.length) await query(`delete from estudos_arquivos where usuario_id = $1 and id = any($2::text[])`, [usuarioId, lista]);
  return { ok: true };
}

/** Apaga todos os textos da conta (botão "Apagar todos os dados"; o progresso vazio é salvo pela sincronização) */
export async function apagarTodosArquivos(query, usuarioId) {
  await query(`delete from estudos_arquivos where usuario_id = $1`, [usuarioId]);
  return { ok: true };
}
