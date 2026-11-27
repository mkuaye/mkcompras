import { createHmac, timingSafeEqual } from 'crypto';

/**
 * Senha da página de Estudos.
 * A senha fica na variável de ambiente ESTUDOS_SENHA (na falta dela, vale ADMIN_PASSWORD).
 * Quem acerta a senha recebe um token assinado com validade de 30 dias:
 *   "<expira em ms>.<HMAC-SHA256(senha, expira)>"
 * Trocar a senha invalida todos os tokens já emitidos.
 */

const VALIDADE_MS = 30 * 24 * 60 * 60 * 1000;

const senhaConfigurada = () => process.env.ESTUDOS_SENHA || process.env.ADMIN_PASSWORD || '';

const assinar = (senha, expira) => createHmac('sha256', senha).update(`estudos:${expira}`).digest('base64url');

const iguais = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

export class ErroAcesso extends Error {
  constructor(mensagem, status = 401) {
    super(mensagem);
    this.status = status;
  }
}

/** Confere a senha e devolve um token novo */
export async function entrar(senha) {
  const certa = senhaConfigurada();
  if (!certa) throw new ErroAcesso('Senha não configurada no servidor (defina ESTUDOS_SENHA).', 503);
  if (typeof senha !== 'string' || !iguais(senha, certa)) {
    // Atraso curto em cada erro para dificultar tentativas em série
    await new Promise((r) => setTimeout(r, 600));
    throw new ErroAcesso('Senha incorreta.');
  }
  const expira = Date.now() + VALIDADE_MS;
  return { token: `${expira}.${assinar(certa, expira)}`, expira };
}

/** Lança ErroAcesso se o pedido não trouxer um token válido em Authorization: Bearer */
export function exigirAcesso(req) {
  const certa = senhaConfigurada();
  if (!certa) throw new ErroAcesso('Senha não configurada no servidor (defina ESTUDOS_SENHA).', 503);
  const auth = req.headers?.authorization || req.headers?.Authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) throw new ErroAcesso('Digite a senha para entrar.');
  const [expira, assinatura] = token.split('.');
  if (!expira || !assinatura || !/^\d+$/.test(expira) || Number(expira) < Date.now() || !iguais(assinatura, assinar(certa, expira))) {
    throw new ErroAcesso('Acesso expirado. Digite a senha de novo.');
  }
}
