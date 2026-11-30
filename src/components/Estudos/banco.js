import { useEstudosStore } from '../../store/estudosStore'
import { apiEstudos } from './acesso'

/** Questões que você escondeu por terem erro (ficam no progresso: valem em todo aparelho da conta) */
export const questoesOcultas = () => useEstudosStore.getState().questoesOcultas || []

export const ocultarQuestao = (id) => useEstudosStore.getState().ocultarQuestao(id)

/** Banco de questões prontas (arquivos de data/questoes), somente leitura */
export function banco(acao, dados = {}, signal) {
  // Sessão vencida (401): apiEstudos volta para a tela de login
  return apiEstudos(acao, { ...dados, excluir: [...(dados.excluir || []), ...questoesOcultas()] }, { signal })
}

/** Converte uma questão do banco para o formato local de exercício da sala de estudo */
export const exercicioDoBanco = (q, topico) => ({
  bancoId: q.id,
  enunciado: q.enunciado,
  alternativas: q.alternativas,
  correta: q.correta,
  explicacao: q.explicacao,
  dificuldade: q.dificuldade,
  estilo: q.estilo,
  disciplinaId: topico.disciplinaId,
  topicoId: topico.id,
  resposta: null,
  acertou: null,
  origem: 'banco',
})

/** Contexto do tópico para buscar no banco: disciplina e caminho no edital */
export function contextoTopico(topico, { disciplinaPorId, topicoPorId }) {
  const caminho = []
  let atual = topico
  while (atual) {
    caminho.unshift(atual.nome)
    atual = atual.parentId ? topicoPorId[atual.parentId] : null
  }
  return { disciplina: disciplinaPorId[topico.disciplinaId]?.nome || '', caminho }
}

/** Bancas que usam o formato certo/errado */
export const estiloPadrao = (banca = '') => (/cespe|cebraspe/i.test(banca) ? 'certo_errado' : 'multipla')
