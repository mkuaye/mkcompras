import { sairEstudos, tokenAcesso } from './acesso'

const CHAVE_OCULTAS = 'mk_questoes_ocultas'

/** Questões que você escondeu por terem erro (ficam só neste navegador) */
export function questoesOcultas() {
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE_OCULTAS) || '[]')
    return Array.isArray(lista) ? lista : []
  } catch {
    return []
  }
}

export function ocultarQuestao(id) {
  try {
    localStorage.setItem(CHAVE_OCULTAS, JSON.stringify([...new Set([...questoesOcultas(), id])]))
  } catch {
    /* sem storage: a questão só some desta tela */
  }
}

/** Banco de questões prontas (arquivos de data/questoes), somente leitura */
export async function banco(acao, dados = {}, signal) {
  const excluir = [...(dados.excluir || []), ...questoesOcultas()]
  const resp = await fetch('/api/estudos-banco', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenAcesso() || ''}` },
    body: JSON.stringify({ acao, ...dados, excluir }),
    signal,
  })
  // Token vencido ou senha trocada: volta para a tela de senha
  if (resp.status === 401) sairEstudos()
  if (!resp.ok) {
    let msg = `Erro ${resp.status}`
    try {
      msg = (await resp.json()).error || msg
    } catch {
      /* resposta sem JSON */
    }
    throw new Error(msg)
  }
  return resp.json()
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
