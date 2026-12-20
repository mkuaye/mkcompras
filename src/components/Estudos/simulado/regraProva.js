import { pct } from '../../../store/estudosStore'

/**
 * Regras de prova por blocos de peso, como no edital da Receita Federal (2026):
 * básicas valem 1 ponto e específicas 2, com nota mínima em cada bloco e eliminação de quem zera uma matéria.
 *
 * Os blocos saem do peso das disciplinas do edital; a nota mínima e a matéria zerada vêm do concurso
 * (notaMinimaBloco em %, eliminaZerada).
 */

/** Blocos da prova pelos pesos das disciplinas; null quando todas têm o mesmo peso */
export function blocosDoConcurso(disciplinas) {
  const pesoDe = (d) => Number(d.peso) || 1
  const pesos = [...new Set(disciplinas.map(pesoDe))].sort((a, b) => a - b)
  if (pesos.length < 2) return null
  const nome = (p, i) => (pesos.length === 2 ? (i === 0 ? 'Básicas' : 'Específicas') : `Peso ${p}`)
  return pesos.map((p, i) => ({ peso: p, nome: nome(p, i), disciplinas: disciplinas.filter((d) => pesoDe(d) === p) }))
}

/** Blocos em que todas as disciplinas têm o número de questões da prova preenchido */
export function blocosComQuestoes(disciplinas) {
  const blocos = blocosDoConcurso(disciplinas)
  if (!blocos) return null
  const completos = blocos.filter((b) => b.disciplinas.every((d) => Number(d.qtdQuestoes) > 0))
  return completos.length === blocos.length
    ? completos.map((b) => ({ ...b, questoes: b.disciplinas.reduce((a, d) => a + Number(d.qtdQuestoes), 0) }))
    : null
}

/**
 * Resultado de um simulado pelas regras do concurso.
 * resultados: [{ disciplinaId, total, acertos }] (como em simulado.resultados)
 */
export function avaliarPelaRegra(concurso, disciplinas, resultados) {
  const blocos = blocosDoConcurso(disciplinas)
  if (!blocos) return null
  const minimo = Number(concurso?.notaMinimaBloco) || 0
  const porId = Object.fromEntries(resultados.map((r) => [r.disciplinaId, r]))
  const linhas = blocos
    .map((b) => {
      const rs = b.disciplinas.map((d) => porId[d.id]).filter((r) => r && r.total > 0)
      if (!rs.length) return null
      const max = rs.reduce((a, r) => a + r.total, 0) * b.peso
      const pontos = rs.reduce((a, r) => a + r.acertos, 0) * b.peso
      const p = pct(pontos, max)
      return { nome: b.nome, peso: b.peso, pontos, max, pct: p, abaixo: minimo > 0 && p < minimo }
    })
    .filter(Boolean)
  if (!linhas.length) return null
  const zeradas = concurso?.eliminaZerada ? resultados.filter((r) => r.total > 0 && r.acertos === 0).map((r) => r.disciplinaId) : []
  return {
    blocos: linhas,
    pontos: linhas.reduce((a, l) => a + l.pontos, 0),
    max: linhas.reduce((a, l) => a + l.max, 0),
    minimo,
    zeradas,
    temRegra: minimo > 0 || !!concurso?.eliminaZerada,
    eliminado: linhas.some((l) => l.abaixo) || zeradas.length > 0,
  }
}
