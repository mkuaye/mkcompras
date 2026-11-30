import { getAnalyticsSummary } from '../services/analyticsService.js';
import { exigirAdminLoja } from '../services/adminLoja.js';

export default async function analyticsHandler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (!(await exigirAdminLoja(req, res))) return;

  if (req.method === 'GET') {
    const summary = await getAnalyticsSummary();
    return res.status(200).json(summary);
  }

  return res.status(405).json({ error: 'Método não permitido.' });
}
