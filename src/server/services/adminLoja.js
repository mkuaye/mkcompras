import { createHash, timingSafeEqual } from 'crypto';

/**
 * Acesso ao admin da loja (produtos e métricas): Authorization: Bearer <ADMIN_PASSWORD>.
 * A comparação é feita em tempo constante (sobre o hash, para não depender do tamanho), e cada tentativa
 * errada espera um pouco antes de responder, o que freia quem tenta adivinhar a senha em sequência.
 */
const resumo = (texto) => createHash('sha256').update(String(texto)).digest();

export function senhaAdminConfere(req) {
  const senha = process.env.ADMIN_PASSWORD;
  if (!senha) return false;
  const auth = req.headers?.authorization || req.headers?.Authorization || '';
  return timingSafeEqual(resumo(auth), resumo(`Bearer ${senha}`));
}

/** Pedido sem a senha certa: espera ~0,7 s antes de recusar */
export async function exigirAdminLoja(req, res) {
  if (senhaAdminConfere(req)) return true;
  await new Promise((r) => setTimeout(r, 700));
  res.status(401).json({ error: 'Não autorizado.' });
  return false;
}
