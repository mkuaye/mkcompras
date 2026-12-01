import { normalizarNicho, linkDoGrupo, registrarClique, resumoCliques } from '../services/cliquesGrupos.js';

/**
 * GET /g/<nicho>?o=<origem>  -> registra o clique e redireciona para o grupo
 * GET /api/g?resumo=1&dias=7 -> JSON com os cliques (protegido por CLIQUES_TOKEN, se definido)
 */
export default async function grupoRedirectHandler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  if (req.query?.resumo) {
    const token = process.env.CLIQUES_TOKEN;
    const enviado = req.headers['x-cliques-token'] || req.query.token;
    if (token && enviado !== token) return res.status(401).json({ error: 'Não autorizado.' });
    try {
      return res.status(200).json(await resumoCliques(req.query.dias));
    } catch (e) {
      return res.status(500).json({ error: 'Falha ao ler cliques.', detalhe: e.message });
    }
  }

  const nicho = normalizarNicho(req.query?.nicho);
  const destino = linkDoGrupo(nicho);

  const ua = String(req.headers['user-agent'] || '');
  const ehRobo = /bot|crawler|spider|preview|facebookexternalhit|whatsapp|slurp/i.test(ua);
  if (nicho && !ehRobo && req.method === 'GET') {
    try {
      await registrarClique(nicho, req.query?.o);
    } catch (e) {
      console.error('cliques_grupos: falha ao registrar clique:', e.message);
    }
  }

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Location', destino);
  return res.status(302).end();
}
