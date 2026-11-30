/**
 * Monta data/provas/<id>.json a partir do texto extraído do caderno oficial e do gabarito definitivo.
 *
 * Uso: node scripts/montar-prova.mjs especificacao.mjs [--listar]
 *
 * A especificação (módulo ES com export default) informa:
 *   meta        dados da prova (id, titulo, orgao, cargo, banca, ano, edital, estilo, correcao, fontes, direitos)
 *   caderno     caminho do .txt do caderno (gerado por `npm run pdf:texto`)
 *   gabarito    caminho do .txt do gabarito definitivo ("*" = anulada)
 *   gabaritoPagina, gabaritoTipo   (opcionais) página do arquivo de gabarito e tipo de caderno (FGV: 1 a 4)
 *   primeiro, ultimo   numeração dos itens
 *   numeroSozinho   (opcional) o número da questão fica sozinho na linha (FGV)
 *   aPartirDe   (opcional) começo da linha a partir da qual o caderno é lido, para pular a capa
 *   parar       (opcional) começo da linha onde a parte objetiva termina (ex.: "Prova Discursiva")
 *   ruido       regex extras de linhas a descartar
 *   textos      { id: { de, ate, paragrafos: [inícios], titulo? } }  textos de apoio recortados do caderno
 *   grupos      [{ disciplina, de, ate, inicio?, comando?, texto?, contexto?, contextoExtra?, substituirContexto? }]
 *               `contexto` substitui o contexto extraído; `contextoExtra` é acrescentado ao fim (figuras transcritas);
 *               `substituirContexto` = [[de, para]] ajustes pontuais no contexto e no comando
 *   desifenizar (opcional) junta palavras separadas por sílaba no fim da linha ("passa-|gem"), exceto ênclises
 *   numeroSozinhoItens  (opcional) itens cujo número fica sozinho na linha (enunciado só com figura)
 *   textos[id].conteudo (opcional) texto já transcrito, para cadernos que numeram as linhas (ℓ.)
 *               `inicio` = começo da linha onde o enunciado do grupo começa (contexto ou comando)
 *               `comando` = começo do comando ("Considerando...", "Julgue...")
 *               Em múltipla escolha, basta { disciplina, de, ate, texto? }: cada questão tem seu enunciado.
 *   itens       { numero: { assunto, explicacao, justificativaBanca?, observacao?, substituir?: [[de, para]],
 *                           enunciado?, alternativas? } }
 *               `enunciado`/`alternativas` substituem o texto extraído quando o PDF não se presta (tabelas, código)
 *
 * Em `estilo` diferente de "certo_errado", as alternativas (A) a (E) de cada questão são separadas do enunciado.
 *
 * Os enunciados e o gabarito vêm sempre dos arquivos oficiais; só o comentário é escrito à mão.
 * Com --listar, imprime número, gabarito e enunciado de cada item (para escrever os comentários).
 */
import { readFile, writeFile } from 'fs/promises'
import { pathToFileURL } from 'url'
import path from 'path'

const [arquivoSpec, ...flags] = process.argv.slice(2)
if (!arquivoSpec) {
  console.error('Uso: node scripts/montar-prova.mjs especificacao.mjs [--listar]')
  process.exit(1)
}
const spec = (await import(pathToFileURL(path.resolve(arquivoSpec)))).default
const listar = flags.includes('--listar')

const RUIDO = [/^=== página \d+ ===$/, /^CEBRASPE – .* – (Aplicação|Edital): \d{4}$/, /^Espaço livre$/, /^BLOCO [IVX]+$/, /^-- PROVA OBJETIVA --$/, ...(spec.ruido || [])]

let bruto = (await readFile(spec.caderno, 'utf8')).split(/\r?\n/).map((l) => l.trim())
// Descarta a capa (as instruções numeradas confundiriam a busca pelos itens)
if (spec.aPartirDe) bruto = bruto.slice(bruto.findIndex((l) => l.startsWith(spec.aPartirDe)))
// `parar`: começo da linha onde a parte objetiva acaba (ex.: "Prova Discursiva")
if (spec.parar && bruto.some((l) => l.startsWith(spec.parar))) bruto = bruto.slice(0, bruto.findIndex((l) => l.startsWith(spec.parar)))
const linhas = bruto.filter((l) => l && !RUIDO.some((r) => r.test(l)))

/** Junta linhas quebradas pelo PDF e limpa os espaços que o itálico deixa. */
const quebrasComHifen = []
// Pronomes que seguem o hífen em ênclise/mesóclise ("pôs-|se", "aperfeiçoá-|la"): nesses casos o hífen fica
const CLITICOS = /^(se|lhe|lhes|lo|la|los|las|no|na|nos|nas|me|te|vos|o|a|os|as)\b/
function juntar(ls) {
  let s = ''
  for (const l of ls) {
    if (s.endsWith('-')) {
      // `desifenizar` (cadernos que separam sílabas, como os da Cesgranrio): "passa-|gem" vira "passagem"
      if (spec.desifenizar && /^[a-zà-ú]/.test(l) && !CLITICOS.test(l)) {
        quebrasComHifen.push(`${s.split(' ').at(-1)}${l.split(' ')[0]} → juntada`)
        s = s.slice(0, -1) + l
        continue
      }
      // Sem `desifenizar`, o hífen é mantido (ex.: "desenvolveram-|se"), mas fica anotado para conferência
      quebrasComHifen.push(`${s.split(' ').at(-1)}${l.split(' ')[0]}`)
    }
    s += !s ? l : s.endsWith('-') ? l : ` ${l}`
  }
  return s
    .replace(/\s+([,.;:)!?”])/g, '$1')
    .replace(/([(“])\s+/g, '$1')
    .replace(/\(\)/g, '( )')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

// Gabarito: pares de linhas "números" / "letras" ("*" = questão anulada).
// `gabaritoPagina` limita a leitura a uma página do arquivo; `gabaritoTipo` escolhe o tipo de caderno
// quando o arquivo traz vários (FGV: tipo 1, 2, 3, 4), contando a ocorrência de cada número.
const gabarito = {}
{
  let txt = await readFile(spec.gabarito, 'utf8')
  if (spec.gabaritoPagina) txt = txt.split(/^=== página \d+ ===$/m)[spec.gabaritoPagina] || ''
  const g = txt.split(/\r?\n/).map((l) => l.trim().replace(/^(Item|Gabarito)\s+/, ''))
  const vistos = {}
  for (let i = 0; i < g.length - 1; i++) {
    const nums = g[i].split(/\s+/)
    const letras = g[i + 1].split(/\s+/)
    if (!nums.every((n) => /^\d+$/.test(n)) || !letras.every((l) => /^[A-EX0*]$/.test(l))) continue
    nums.forEach((n, k) => {
      if (n === '0' || !letras[k] || letras[k] === '0') return
      vistos[n] = (vistos[n] || 0) + 1
      if (vistos[n] === (spec.gabaritoTipo || 1)) gabarito[Number(n)] = letras[k] === '*' ? 'X' : letras[k]
    })
  }
}
const multiplaEscolha = spec.meta.estilo !== 'certo_errado'

/** Separa enunciado e alternativas "(A) … (E)" de uma questão de múltipla escolha. */
function separarAlternativas(ls, n) {
  const marcas = []
  for (const letra of 'ABCDE') {
    const desde = marcas.length ? marcas.at(-1) + 1 : 0
    const i = ls.findIndex((l, j) => j >= desde && l.startsWith(`(${letra})`))
    if (i < 0) throw new Error(`questão ${n}: alternativa (${letra}) não encontrada`)
    marcas.push(i)
  }
  const alternativas = marcas.map((ini, k) => juntar(ls.slice(ini, marcas[k + 1] ?? ls.length)).replace(/^\([A-E]\)\s*/, ''))
  return { enunciado: juntarParagrafos(ls.slice(0, marcas[0])), alternativas }
}

/** Como `juntar`, mas mantém parágrafos onde a linha anterior termina em ponto/dois-pontos e é curta. */
function juntarParagrafos(ls) {
  const pars = []
  let atual = []
  for (const l of ls) {
    // Itens de lista ("I.", "1.", "( )", "- ", "•") sempre começam parágrafo
    if (atual.length && /^(\(\s?\)|[IVX]+\.\s|\d+\.\s|- |•)/.test(l)) {
      pars.push(juntar(atual))
      atual = []
    }
    atual.push(l)
    if (/[.:?;]$/.test(l) && l.length < 60) {
      pars.push(juntar(atual))
      atual = []
    }
  }
  if (atual.length) pars.push(juntar(atual))
  return pars.map((p) => p.replace(/^•\s*/, '- ')).join('\n\n')
}

// Recorte dos textos de apoio (antes da busca pelos itens: linhas numeradas dos textos não são itens)
// `conteudo` (opcional): texto já transcrito, usado quando o caderno numera as linhas (ℓ.) e o recorte
// automático perderia essa numeração. `de`/`ate` continuam marcando as linhas do texto no caderno.
const textos = {}
const linhasDeTexto = new Set()
for (const [id, t] of Object.entries(spec.textos || {})) {
  const a = linhas.findIndex((l) => l.startsWith(t.de))
  const b = linhas.findIndex((l, i) => i >= a && l.includes(t.ate))
  if (a < 0 || b < 0) throw new Error(`texto ${id}: limites não encontrados`)
  for (let i = a; i <= b; i++) linhasDeTexto.add(i)
  if (t.conteudo) {
    textos[id] = `**${t.titulo || `Texto ${id}`}**\n\n${t.conteudo}`
    continue
  }
  const pars = []
  let atual = []
  for (let i = a; i <= b; i++) {
    const l = linhas[i]
    if (atual.length && (t.paragrafos.some((p) => l.startsWith(p)) || (t.fonte && l.startsWith(t.fonte)))) {
      pars.push(juntar(atual))
      atual = []
    }
    atual.push(l)
  }
  pars.push(juntar(atual))
  if (t.fonte) pars[pars.length - 1] = `*${pars[pars.length - 1]}*`
  textos[id] = `**${t.titulo || `Texto ${id}`}**\n\n${pars.join('\n\n')}`
}

// Início de cada item, em ordem
const inicioItem = {}
{
  let pos = 0
  for (let n = spec.primeiro; n <= spec.ultimo; n++) {
    // Cebraspe: "12 Texto do item"; FGV: o número fica sozinho na linha (`numeroSozinho`)
    // `numeroSozinhoItens`: itens cujo enunciado é só uma figura (o número fica sozinho na linha)
    const re = spec.numeroSozinho || spec.numeroSozinhoItens?.includes(n) ? new RegExp(`^${n}$`) : new RegExp(`^${n}\\s+\\S`)
    let i = pos
    while (i < linhas.length && (linhasDeTexto.has(i) || !re.test(linhas[i]))) i++
    if (i >= linhas.length) throw new Error(`item ${n} não encontrado no caderno`)
    inicioItem[n] = i
    pos = i + 1
  }
}

// Grupos
const grupos = []
const inicioGrupo = spec.grupos.map((g, k) => {
  // Sem `inicio` (múltipla escolha): o grupo é só a faixa de questões de uma matéria
  if (g.inicio == null) return inicioItem[g.de]
  const desde = k === 0 ? 0 : inicioItem[spec.grupos[k - 1].de]
  let i = desde
  while (i < inicioItem[g.de] && !(linhas[i].startsWith(g.inicio) && !linhasDeTexto.has(i))) i++
  if (i >= inicioItem[g.de]) throw new Error(`grupo ${g.de}-${g.ate}: início "${g.inicio}" não encontrado`)
  return i
})
const avisos = []
spec.grupos.forEach((g, k) => {
  const pre = juntar(linhas.slice(inicioGrupo[k], inicioItem[g.de]).filter((_, j) => !linhasDeTexto.has(inicioGrupo[k] + j)))
  const c = g.comando == null ? pre.length : pre.indexOf(g.comando)
  if (c < 0) throw new Error(`grupo ${g.de}-${g.ate}: comando "${g.comando}" não encontrado em "${pre}"`)
  let contexto = [g.contexto ?? pre.slice(0, c).trim(), g.contextoExtra].filter(Boolean).join('\n\n')
  let comando = pre.slice(c).trim()
  // `substituirContexto`: ajustes pontuais no contexto e no comando do grupo (listas, expoentes e espaços partidos pelo PDF)
  for (const [de, para] of g.substituirContexto || []) {
    if (!contexto.includes(de) && !comando.includes(de)) throw new Error(`grupo ${g.de}-${g.ate}: trecho "${de}" não encontrado no contexto nem no comando`)
    contexto = contexto.split(de).join(para)
    comando = comando.split(de).join(para)
  }
  const fimGrupo = k + 1 < spec.grupos.length ? inicioGrupo[k + 1] : linhas.length
  const itens = []
  for (let n = g.de; n <= g.ate; n++) {
    const fim = n < g.ate ? inicioItem[n + 1] : fimGrupo
    const extra = spec.itens?.[n] || {}
    let enunciadoPdf
    let alternativas = null
    if (multiplaEscolha) {
      const ls = linhas.slice(inicioItem[n] + 1, fim).filter((_, j) => !linhasDeTexto.has(inicioItem[n] + 1 + j))
      ;({ enunciado: enunciadoPdf, alternativas } = separarAlternativas(ls, n))
    } else enunciadoPdf = juntar(linhas.slice(inicioItem[n], fim)).replace(new RegExp(`^${n}\\s+`), '')
    if (extra.alternativas) alternativas = extra.alternativas
    // `substituir`: ajustes pontuais de formatação (subscritos, quebras, tabelas) sem redigitar a questão
    let enunciado = extra.enunciado || enunciadoPdf
    for (const [de, para] of extra.substituir || []) {
      const emAlt = alternativas?.some((a) => a.includes(de))
      if (!enunciado.includes(de) && !emAlt) throw new Error(`item ${n}: trecho "${de}" não encontrado para substituir`)
      enunciado = enunciado.split(de).join(para)
      if (alternativas) alternativas = alternativas.map((a) => a.split(de).join(para))
    }
    if (!gabarito[n]) throw new Error(`item ${n} sem gabarito`)
    avisos.push(...quebrasComHifen.splice(0).map((q) => `item ${n}: palavra partida no fim da linha, confira: "${q}"`))
    itens.push({
      numero: n,
      assunto: extra.assunto || '',
      gabarito: gabarito[n],
      enunciado,
      ...(alternativas ? { alternativas } : {}),
      explicacao: extra.explicacao || '',
      ...(extra.justificativaBanca ? { justificativaBanca: extra.justificativaBanca } : {}),
      ...(extra.observacao ? { observacao: extra.observacao } : {}),
    })
  }
  grupos.push({
    disciplina: g.disciplina,
    ...(g.texto ? { texto: g.texto } : {}),
    ...(contexto ? { contexto } : {}),
    ...(comando ? { comando } : {}),
    itens,
  })
})

if (listar) {
  for (const g of grupos) {
    console.log(`\n## ${g.disciplina} (${g.itens[0].numero}-${g.itens.at(-1).numero})${g.contexto ? `\nCTX: ${g.contexto}` : ''}\nCMD: ${g.comando}`)
    for (const it of g.itens) console.log(`${it.numero} [${it.gabarito}] ${it.enunciado}${(it.alternativas || []).map((a, k) => `\n   (${'ABCDE'[k]}) ${a}`).join('')}`)
  }
  avisos.forEach((a) => console.log(`! ${a}`))
  process.exit(0)
}

const semComentario = grupos.flatMap((g) => g.itens).filter((i) => !i.explicacao || !i.assunto).map((i) => i.numero)
if (semComentario.length) console.warn(`itens sem assunto/comentário: ${semComentario.join(', ')}`)
avisos.forEach((a) => console.warn(`! ${a}`))

const prova = { ...spec.meta, textos, grupos }
const destino = path.join('data', 'provas', `${spec.meta.id}.json`)
await writeFile(destino, `${JSON.stringify(prova, null, 2)}\n`)
const todos = grupos.flatMap((g) => g.itens)
console.log(`${destino}: ${todos.length} itens, ${todos.filter((i) => i.gabarito === 'X').length} anulados`)
