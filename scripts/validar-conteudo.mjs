/**
 * Confere os arquivos de teoria (data/teoria/*.md), de provas anteriores (data/provas/*.json)
 * de questões discursivas (data/discursivas/*.json) e as trilhas (data/trilhas/*.json).
 * Uso: npm run conteudo:validar
 */
import { itensDaProva, lerConteudo, problemasTrilha } from '../src/server/services/conteudoEstudos.js'

const problemas = []
const { teoria, provas, discursivas, trilhas } = await lerConteudo()

// Discursivas
const idsDiscursivas = new Set()
for (const q of discursivas) {
  const onde = `discursiva ${q.id || `${q.disciplina} #${q.ordem + 1}`}`
  if (!q.id) problemas.push(`${onde}: falta "id"`)
  else if (idsDiscursivas.has(q.id)) problemas.push(`${onde}: id repetido`)
  idsDiscursivas.add(q.id)
  for (const campo of ['titulo', 'assunto', 'enunciado', 'padrao']) if (!String(q[campo] || '').trim()) problemas.push(`${onde}: falta "${campo}"`)
  if (!['questao', 'peca', 'redacao'].includes(q.tipo)) problemas.push(`${onde}: tipo "${q.tipo}" inválido (questao, peca ou redacao)`)
  if (!(Number.isInteger(q.linhas) && q.linhas >= 5 && q.linhas <= 120)) problemas.push(`${onde}: "linhas" deve ser um inteiro entre 5 e 120`)
  if (q.tempo != null && !(Number.isInteger(q.tempo) && q.tempo > 0)) problemas.push(`${onde}: "tempo" deve ser um inteiro em minutos`)
  if (!Array.isArray(q.quesitos) || !q.quesitos.length) problemas.push(`${onde}: sem quesitos de correção`)
  for (const [i, x] of (q.quesitos || []).entries()) {
    if (!String(x.descricao || '').trim()) problemas.push(`${onde}: quesito ${i + 1} sem descrição`)
    if (!String(x.esperado || '').trim()) problemas.push(`${onde}: quesito ${i + 1} sem o que se espera da resposta`)
    if (!(Number(x.pontos) > 0)) problemas.push(`${onde}: quesito ${i + 1} sem pontuação`)
  }
  if (q.fontes != null && !Array.isArray(q.fontes)) problemas.push(`${onde}: "fontes" deve ser uma lista`)
  for (const f of Array.isArray(q.fontes) ? q.fontes : []) {
    if (!String(f.rotulo || '').trim() || !/^https:\/\//.test(f.url || '')) problemas.push(`${onde}: fonte sem rótulo ou com url inválida`)
  }
}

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

// Trilhas
const idsTrilhas = new Set()
for (const t of trilhas) {
  if (idsTrilhas.has(t.id)) problemas.push(`trilha ${t.id}: id repetido`)
  idsTrilhas.add(t.id)
  problemas.push(...problemasTrilha(t, ids))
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
console.log('Discursivas')
const discPorMateria = {}
for (const q of discursivas) discPorMateria[q.disciplina] = (discPorMateria[q.disciplina] || 0) + 1
for (const [d, n] of Object.entries(discPorMateria)) console.log(`  ${d.padEnd(28)} ${String(n).padStart(3)} questão(ões)`)
console.log('Trilhas')
for (const t of trilhas) console.log(`  ${t.titulo}: ${t.mundos.length} mundos, ${t.mundos.reduce((a, m) => a + m.licoes.length, 0)} lições`)
if (problemas.length) {
  console.log(`\n${problemas.length} problema(s):`)
  problemas.forEach((p) => console.log(`  ✕ ${p}`))
  process.exit(1)
}
console.log('\ntudo certo')
