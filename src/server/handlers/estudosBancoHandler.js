import { buscar, contar, estatisticas, porIds, sortear } from '../services/bancoQuestoes.js';

/**
 * Banco de questões do módulo de Estudos (somente leitura, sem senha).
 * As questões vêm dos arquivos de data/questoes/.
 *
 * POST /api/estudos-banco { acao, ...dados }
 *  contar | buscar      questões de um tópico
 *  simulado             sorteio por disciplina para montar um simulado
 *  porIds               questões pelo id (correção de simulados)
 *  estatisticas         total por disciplina
 */

const idsValidos = (v) => (Array.isArray(v) ? v.slice(0, 5000) : []);

const criteriosTopico = (b) => {
  const caminho = Array.isArray(b.caminho) ? b.caminho.map(String) : [];
  return {
    disciplina: b.disciplina,
    assunto: caminho.at(-1) || '',
    contexto: caminho.slice(0, -1).join(' '),
    estilo: b.estilo,
    excluir: idsValidos(b.excluir),
  };
};

const acoes = {
  async contar(b) {
    return { total: await contar(criteriosTopico(b)) };
  },

  async buscar(b) {
    return { questoes: await buscar({ ...criteriosTopico(b), limite: b.quantidade }) };
  },

  async simulado(b) {
    const itens = (Array.isArray(b.itens) ? b.itens : []).slice(0, 40);
    if (!itens.length) throw new ErroUso('Escolha ao menos uma disciplina.');
    const resultado = [];
    for (const it of itens) {
      const questoes = await sortear({
        disciplina: it.disciplina,
        estilo: b.estilo,
        quantidade: it.quantidade,
        evitar: idsValidos(b.evitar),
        excluir: idsValidos(b.excluir),
      });
      resultado.push({ disciplinaId: it.disciplinaId, disciplina: it.disciplina, pedidas: Number(it.quantidade) || 0, questoes });
    }
    return { itens: resultado };
  },

  async porIds(b) {
    return { questoes: await porIds(idsValidos(b.ids)) };
  },

  async estatisticas() {
    return estatisticas();
  },
};

class ErroUso extends Error {}

export default async function estudosBancoHandler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' });

  const corpo = req.body || {};
  const acao = Object.hasOwn(acoes, corpo.acao) ? acoes[corpo.acao] : null;
  if (!acao) return res.status(400).json({ error: 'Ação inválida.' });

  try {
    return res.status(200).json(await acao(corpo));
  } catch (err) {
    if (err instanceof ErroUso) return res.status(400).json({ error: err.message });
    console.error('estudos-banco:', err);
    return res.status(500).json({ error: `Banco de questões indisponível: ${err.message}` });
  }
}
