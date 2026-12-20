import { semelhancaDisciplina } from '../../store/vinculos'

const semAcento = (t = '') =>
  String(t)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
const FRACAS = new Set('de da do das dos e geral gerais publica publico direito nocoes legislacao'.split(' '))
const palavras = (t) => new Set(semAcento(t).split(/[^a-z0-9]+/).filter((p) => p.length > 3 && !FRACAS.has(p)))

/** Parecido o bastante quando a comparação normal falha ("Contabilidade Geral e Pública" ~ "Contabilidade Geral e Avançada") */
function semelhancaFraca(a, b) {
  const pa = palavras(a)
  const pb = palavras(b)
  const comuns = [...pa].filter((p) => pb.has(p)).length
  return comuns ? (0.2 * comuns) / Math.max(pa.size, pb.size) : 0
}

/**
 * Plano para aplicar o peso e o número de questões de um modelo às disciplinas que o concurso já tem.
 * Cada disciplina do modelo fica com a do concurso mais parecida; uma disciplina do modelo que junta duas
 * do concurso ("Raciocínio Lógico e Estatística") divide as questões entre elas; o que não casa é criado.
 *
 * Devolve { itens: [{ modelo, alvos: [{ disciplina, qtdQuestoes }], criar }], sobras: [disciplinas sem par] }
 */
export function planoModelo(modelo, existentes) {
  const pares = []
  modelo.forEach((m, i) =>
    existentes.forEach((d) => {
      const nota = semelhancaDisciplina(m.nome, d.nome) || semelhancaFraca(m.nome, d.nome)
      if (nota > 0) pares.push({ i, d, nota })
    })
  )
  pares.sort((a, b) => b.nota - a.nota)
  const alvos = modelo.map(() => [])
  const usadas = new Set()
  // 1º: um par para cada disciplina do modelo
  for (const p of pares) {
    if (alvos[p.i].length || usadas.has(p.d.id)) continue
    alvos[p.i].push(p.d)
    usadas.add(p.d.id)
  }
  // 2º: o que sobrou do concurso e está contido numa disciplina do modelo entra junto com ela
  for (const p of pares) {
    if (usadas.has(p.d.id) || !semelhancaDisciplina(modelo[p.i].nome, p.d.nome)) continue
    alvos[p.i].push(p.d)
    usadas.add(p.d.id)
  }
  const itens = modelo.map((m, i) => {
    const lista = alvos[i]
    const total = Number(m.qtdQuestoes) || 0
    const base = lista.length ? Math.floor(total / lista.length) : 0
    return {
      modelo: m,
      criar: lista.length === 0,
      alvos: lista.map((d, k) => ({ disciplina: d, qtdQuestoes: base + (k < total - base * lista.length ? 1 : 0) })),
    }
  })
  return { itens, sobras: existentes.filter((d) => !usadas.has(d.id)) }
}
