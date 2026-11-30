/**
 * Vínculos entre o conteúdo fixo (teoria e provas anteriores) e o edital do concurso ativo.
 *
 * A teoria e as provas usam nomes próprios ("Direito Administrativo", "Atos administrativos: requisitos e
 * atributos"); o edital tem os nomes que o usuário cadastrou ("Noções de Direito Administrativo", "Atos
 * administrativos: conceito, requisitos, atributos e espécies"). Aqui os nomes são comparados por termos
 * normalizados, no mesmo espírito de mesmaDisciplina() em src/server/services/bancoQuestoes.js.
 */

const STOPWORDS = new Set(
  'a o as os e de da do das dos em no na nos nas para por com sem um uma ao aos ou que se sua seu suas seus lei n art arts sobre entre'.split(' ')
)

/** minúsculas, sem acento e sem pontuação */
const semAcento = (texto = '') =>
  String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** Radical simples: "licitações" = "licitação", "atos" = "ato", "administrativa" = "administrativo" */
function radical(p) {
  if (p.length <= 3 || /^\d+$/.test(p)) return p
  let r = p.replace(/(coes|cao)$/, 'c').replace(/(oes|aos|aes|ao)$/, '')
  if (r.length > 3 && r.endsWith('s')) r = r.slice(0, -1)
  if (r.length > 4 && /[aoe]$/.test(r)) r = r.slice(0, -1)
  return r
}

const conjunto = (lista) => new Set(lista.map(radical))

const termos = (texto, ignorar = new Set()) =>
  new Set(
    semAcento(texto)
      .split(' ')
      .filter((p) => p && !STOPWORDS.has(p))
      .map(radical)
      .filter((t) => t.length > 1 && !ignorar.has(t) && !/^\d+$/.test(t))
  )

/* ───────────── Disciplinas ───────────── */

// Palavras que não identificam a disciplina ("Noções de Informática" = "Informática")
const GENERICAS_DISC = conjunto(
  'nocoes nocao conhecimento conhecimentos geral gerais basico basicos basica basicas especifico especificos especifica especificas fundamento fundamentos introducao elemento elementos legislacao aplicada'.split(' ')
)
// Sozinhas não bastam para dizer que duas disciplinas são a mesma ("Noções de Direito" ≠ "Direito Penal")
const FRACAS_DISC = conjunto(['direito', 'direitos'])

const termosDisciplina = (nome) =>
  termos(
    semAcento(nome)
      .replace(/\blingua portuguesa\b/g, 'portugues')
      .replace(/\bportuguesa\b/g, 'portugues')
      .replace(/\blogico matematico\b/g, 'logico')
      .replace(/\binformatica basica\b/g, 'informatica'),
    GENERICAS_DISC
  )

const PROCESSUAL = radical('processual')

/** 0 = não é a mesma disciplina; 1 = mesmos termos. Uma tem de conter os termos da outra. */
export function semelhancaDisciplina(a, b) {
  const ta = termosDisciplina(a)
  const tb = termosDisciplina(b)
  if (!ta.size || !tb.size) return 0
  // "Direito Penal" ≠ "Direito Processual Penal"
  if (ta.has(PROCESSUAL) !== tb.has(PROCESSUAL)) return 0
  const comuns = [...ta].filter((t) => tb.has(t))
  if (!comuns.some((t) => !FRACAS_DISC.has(t))) return 0
  if (comuns.length !== ta.size && comuns.length !== tb.size) return 0
  return comuns.length / Math.max(ta.size, tb.size)
}

/** Disciplina do edital que corresponde ao nome vindo da teoria ou de uma prova (ou null) */
export function acharDisciplina(nome, disciplinas) {
  let melhor = null
  let nota = 0
  for (const d of disciplinas) {
    const s = semelhancaDisciplina(nome, d.nome)
    if (s > nota) {
      melhor = d
      nota = s
    }
  }
  return melhor
}

/** Matérias da teoria (nomes) que correspondem a uma disciplina do edital, da mais parecida à menos */
export function materiasDaTeoria(nomeDisciplina, nomesTeoria) {
  return nomesTeoria
    .map((nome) => ({ nome, nota: semelhancaDisciplina(nomeDisciplina, nome) }))
    .filter((x) => x.nota > 0)
    .sort((x, y) => y.nota - x.nota)
    .map((x) => x.nome)
}

/* ───────────── Tópicos ───────────── */

// Palavras comuns em títulos de edital que não dizem o assunto
const GENERICAS_TOPICO = conjunto(
  'conceito conceitos nocoes nocao geral gerais aspecto aspectos principais principal tipo tipos introducao disposicoes caracteristicas estudo regras regra parte'.split(' ')
)

const termosTopico = (texto) => termos(texto, GENERICAS_TOPICO)

/**
 * Semelhança entre dois títulos de tópico (0 a 1): a fração do título menor coberta pelo maior,
 * exigindo dois termos em comum quando os dois títulos têm mais de um termo.
 */
export function semelhancaTopico(a, b) {
  const ta = termosTopico(a)
  const tb = termosTopico(b)
  if (!ta.size || !tb.size) return 0
  const comuns = [...ta].filter((t) => tb.has(t)).length
  const menor = Math.min(ta.size, tb.size)
  if (comuns < Math.min(2, menor)) return 0
  const cobertura = comuns / menor
  // desempate leve: títulos de tamanho parecido valem um pouco mais
  return cobertura >= 0.75 ? cobertura - (Math.max(ta.size, tb.size) - comuns) * 0.01 : 0
}

/**
 * Tópico do edital ligado a um item de prova ou tópico de teoria.
 * alvo: { teoria: [{ id, titulo }], assunto }; topicos: só os da disciplina certa.
 * Primeiro o vínculo exato (tópico importado da teoria), depois a semelhança de títulos.
 */
export function acharTopico(alvo, topicos) {
  // Na ordem da teoria do alvo: quem chama põe primeiro o tópico de teoria preferido
  for (const t of alvo.teoria || []) {
    const exato = topicos.find((x) => x.teoriaId === t.id)
    if (exato) return exato
  }
  const titulos = [...(alvo.teoria || []).map((t) => t.titulo), alvo.assunto].filter(Boolean)
  let melhor = null
  let nota = 0
  for (const t of topicos) {
    for (const titulo of titulos) {
      const s = semelhancaTopico(titulo, t.nome)
      if (s > nota) {
        melhor = t
        nota = s
      }
    }
  }
  return melhor
}

/**
 * Tópicos de teoria ligados a um tópico do edital (os mais parecidos primeiro).
 * candidatos: [{ id, titulo }] das matérias correspondentes.
 */
export function teoriaDoTopico(topico, candidatos, limite = 3) {
  if (topico.teoriaId) {
    const exato = candidatos.find((c) => c.id === topico.teoriaId)
    if (exato) return [exato]
  }
  return candidatos
    .map((c) => ({ c, nota: semelhancaTopico(c.titulo, topico.nome) }))
    .filter((x) => x.nota > 0)
    .sort((x, y) => y.nota - x.nota)
    .slice(0, limite)
    .map((x) => x.c)
}
