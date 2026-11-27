/**
 * Confere os arquivos de teoria (data/teoria/*.md) e de provas anteriores (data/provas/*.json).
 * Uso: npm run conteudo:validar
 */
import { itensDaProva, lerConteudo } from '../src/server/services/conteudoEstudos.js'

const problemas = []
const { teoria, provas } = await lerConteudo()

// Provas
const itensPorId = {}
for (const p of provas) {
  for (const campo of ['id', 'titulo', 'orgao', 'cargo', 'banca', 'ano', 'estilo', 'grupos']) {
    if (!p[campo]) problemas.push(`prova ${p.id || '?'}: falta "${campo}"`)
  }
  if (!p.fontes?.length) problemas.push(`prova ${p.id}: sem fontes oficiais`)
  const itens = itensDaProva(p)
  const numeros = itens.map((i) => i.numero)
  numeros.forEach((n, i) => numeros.indexOf(n) !== i && problemas.push(`prova ${p.id}: item ${n} repetido`))
  for (const it of itens) {
    itensPorId[it.id] = it
    const validos = p.estilo === 'certo_errado' ? ['C', 'E', 'X'] : ['A', 'B', 'C', 'D', 'E', 'X']
    if (!validos.includes(it.gabarito)) problemas.push(`${it.id}: gabarito "${it.gabarito}" inválido`)
    if (p.estilo !== 'certo_errado' && it.gabarito !== 'X' && !Array.isArray(it.alternativas)) problemas.push(`${it.id}: sem alternativas`)
    if (!it.enunciado?.trim()) problemas.push(`${it.id}: sem enunciado`)
    if (!it.disciplina) problemas.push(`${it.id}: sem disciplina`)
    if ((it.explicacao || '').trim().length < 20) problemas.push(`${it.id}: comentário ausente ou curto`)
    if (it.texto && !p.textos?.[it.texto]) problemas.push(`${it.id}: texto de apoio "${it.texto}" não existe`)
  }
}

// Teoria
const ids = new Set()
for (const t of teoria) {
  if (ids.has(t.id)) problemas.push(`teoria: tópico repetido "${t.id}"`)
  ids.add(t.id)
  if (t.conteudo.length < 200) problemas.push(`teoria ${t.id}: conteúdo curto demais`)
  for (const ref of t.questoes) if (!itensPorId[ref]) problemas.push(`teoria ${t.id}: questão "${ref}" não existe em data/provas`)
}

// Resumo
const porDisc = {}
for (const t of teoria) {
  const d = (porDisc[t.disciplina] ||= { topicos: 0, comQuestao: 0 })
  d.topicos++
  if (t.questoes.length) d.comQuestao++
}
console.log('Teoria')
for (const [d, v] of Object.entries(porDisc)) console.log(`  ${d.padEnd(28)} ${String(v.topicos).padStart(3)} tópicos · ${v.comQuestao} com questão de prova`)
console.log('Provas')
for (const p of provas) {
  const itens = itensDaProva(p)
  console.log(`  ${p.titulo} (${p.banca}): ${itens.length} itens, ${itens.filter((i) => i.gabarito === 'X').length} anulados`)
}
if (problemas.length) {
  console.log(`\n${problemas.length} problema(s):`)
  problemas.forEach((p) => console.log(`  ✕ ${p}`))
  process.exit(1)
}
console.log('\ntudo certo')
