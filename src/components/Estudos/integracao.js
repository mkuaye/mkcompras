import { useEffect, useMemo, useState } from 'react'
import { diaKey, useConcurso, useEstudosStore } from '../../store/estudosStore'
import { acharDisciplina, acharTopico, materiasDaTeoria, teoriaDoTopico } from '../../store/vinculos'
import { banco } from './banco'

/* ───────────── Índice da teoria (uma busca por sessão) ───────────── */

let indicePromessa = null

export function carregarIndiceTeoria() {
  indicePromessa ||= banco('teoria-indice')
    .then(({ disciplinas }) => disciplinas)
    .catch((e) => {
      indicePromessa = null
      throw e
    })
  return indicePromessa
}

/** Matérias → seções → tópicos da teoria (null enquanto carrega; [] se falhar) */
export function useIndiceTeoria() {
  const [indice, setIndice] = useState(null)
  useEffect(() => {
    let vivo = true
    carregarIndiceTeoria()
      .then((d) => vivo && setIndice(d))
      .catch(() => vivo && setIndice([]))
    return () => {
      vivo = false
    }
  }, [])
  return indice
}

/** Tópicos de teoria de uma matéria, achatados: [{ id, titulo, secao, questoes, disciplina }] */
export const topicosDaMateria = (materia) =>
  materia ? materia.secoes.flatMap((s) => s.topicos.map((t) => ({ ...t, secao: s.nome, disciplina: materia.nome }))) : []

/**
 * Tópicos do edital ({ nome, nivel, teoriaId }) a partir de matérias da teoria, para importarTopicos().
 * comSecoes: seção vira tópico-pai; incluir(t): quais tópicos de teoria entram.
 */
export function itensDaTeoria(materias, { comSecoes = true, incluir = () => true } = {}) {
  const itens = []
  for (const m of materias) {
    for (const s of m.secoes) {
      const lista = s.topicos.filter(incluir)
      if (!lista.length) continue
      if (comSecoes) itens.push({ nome: materias.length > 1 ? `${s.nome} (${m.nome})` : s.nome, nivel: 0 })
      lista.forEach((t) => itens.push({ nome: t.titulo, nivel: comSecoes ? 1 : 0, teoriaId: t.id }))
    }
  }
  return itens
}

/** Matérias da teoria correspondentes a uma disciplina do edital */
export const materiasDaDisciplina = (nomeDisciplina, indice) =>
  materiasDaTeoria(nomeDisciplina, indice.map((m) => m.nome)).map((n) => indice.find((m) => m.nome === n))

/* ───────────── Teoria ↔ edital do concurso ───────────── */

/** Tópicos de teoria ligados a um tópico do edital (e as matérias da teoria da disciplina dele) */
export function useTeoriaDoTopico(topico) {
  const indice = useIndiceTeoria()
  const { disciplinaPorId } = useConcurso()
  const disciplina = topico ? disciplinaPorId[topico.disciplinaId] : null
  return useMemo(() => {
    if (!indice || !topico || !disciplina) return { carregando: !indice, materias: [], topicos: [] }
    const nomes = materiasDaTeoria(disciplina.nome, indice.map((m) => m.nome))
    const materias = nomes.map((n) => indice.find((m) => m.nome === n))
    const candidatos = materias.flatMap(topicosDaMateria)
    return { carregando: false, materias, topicos: teoriaDoTopico(topico, candidatos) }
  }, [indice, topico, disciplina])
}

/** Disciplina e tópico do edital do concurso ativo ligados a um tópico de teoria (ou a um item de prova) */
export function useVinculoEdital(alvo) {
  const { concurso, disciplinas, topicos } = useConcurso()
  return useMemo(() => {
    if (!concurso || !alvo) return { concurso, disciplina: null, topico: null }
    const disciplina = acharDisciplina(alvo.disciplina, disciplinas)
    const topico = disciplina ? acharTopico(alvo, topicos.filter((t) => t.disciplinaId === disciplina.id)) : null
    return { concurso, disciplina, topico }
  }, [concurso, disciplinas, topicos, alvo])
}

/* ───────────── Fila de erros ───────────── */

/** Itens de prova errados: os que vencem hoje, os que ainda estão na fila e os já dominados */
export function useFilaErros() {
  const itensRevisao = useEstudosStore((s) => s.itensRevisao)
  return useMemo(() => {
    const hoje = diaKey()
    const ativos = itensRevisao.filter((x) => !x.dominado)
    return {
      hoje: ativos.filter((x) => x.proximaRevisao && x.proximaRevisao <= hoje),
      ativos,
      dominados: itensRevisao.filter((x) => x.dominado),
    }
  }, [itensRevisao])
}

/* ───────────── Item de prova → caderno e flashcards ───────────── */

const LETRAS = 'ABCDEF'
const nomeResposta = (item, r) => (item.alternativas?.length ? r : r === 'C' ? 'Certo' : r === 'E' ? 'Errado' : r)

/** Anotação do caderno de erros a partir de um item errado (Markdown, mostrado como tal no caderno) */
export function notaDeErro(item, resposta, prova) {
  const p = prova || item.prova || {}
  const alternativas = item.alternativas?.length ? `\n\n${item.alternativas.map((a, i) => `${LETRAS[i]}) ${a}`).join('\n\n')}` : ''
  const conteudo = [
    `**${[p.banca, p.titulo].filter(Boolean).join(' · ')} — ${item.alternativas?.length ? 'questão' : 'item'} ${item.numero}**`,
    `${item.enunciado}${alternativas}`,
    `**Marquei:** ${resposta ? nomeResposta(item, resposta) : '(em branco)'} · **Gabarito:** ${nomeResposta(item, item.gabarito)}`,
    `**Por quê:** ${item.explicacao}`,
  ].join('\n\n')
  // "Movimento circular · PRF 2019 #38": sigla do órgão (entre parênteses no nome) e ano
  const sigla = p.orgao?.match(/\(([^)]+)\)\s*$/)?.[1] || p.orgao || p.titulo || 'Prova'
  const origem = `${sigla}${p.ano ? ` ${p.ano}` : ''} #${item.numero}`
  const titulo = item.assunto ? `${item.assunto} · ${origem}` : origem
  return { tipo: 'erro', titulo: titulo.length > 90 ? `${titulo.slice(0, 87)}…` : titulo, conteudo, formato: 'md', itemProvaId: item.id, tags: [p.banca, 'prova anterior'].filter(Boolean).join(', ') }
}

/** Os flashcards mostram texto puro: tira negrito/itálico do Markdown */
const textoPuro = (md = '') => md.replace(/\*\*(.+?)\*\*/g, '$1').replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1$2').replace(/^#+\s*/gm, '')

/** Flashcard a partir de um item: frente = enunciado (com alternativas); verso = gabarito e comentário */
export function cardDeItem(item) {
  const alternativas = item.alternativas?.length ? `\n\n${item.alternativas.map((a, i) => `${LETRAS[i]}) ${a}`).join('\n')}` : ''
  return {
    frente: textoPuro(`${item.enunciado}${alternativas}`),
    verso: textoPuro(`Gabarito: ${nomeResposta(item, item.gabarito)}\n\n${item.explicacao}`),
    itemProvaId: item.id,
    origem: 'prova',
  }
}
