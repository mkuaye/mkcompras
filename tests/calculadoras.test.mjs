// Testes das calculadoras escolares: `npm run test:calculadoras`
// Valores conferidos à mão.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  calcularMedia,
  calcularNotaNecessaria,
  calcularNotaExame,
  calcularCR,
  calcularFaltas,
  aulasPorCarga,
  calcularSisu,
  regraDeTres,
  porcentagem,
  mdc,
  mmc,
  fatoracaoTexto,
  operarFracoes,
  simplificar,
  bhaskara,
  lerLista,
  estatistica,
  areaPerimetro,
  converter,
  jurosSimples,
} from '../src/calculadoras/calc.js'
import { lerNumero } from '../src/simuladores/formato.js'
import { CALCULADORAS } from '../src/calculadoras/conteudo.js'
import { EXEMPLOS } from '../src/calculadoras/exemplos.js'

const perto = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`)

test('média aritmética e ponderada', () => {
  const r = calcularMedia([{ nota: 6, peso: 2 }, { nota: 8, peso: 3 }, { nota: 7, peso: 5 }])
  perto(r.aritmetica, 7)
  perto(r.ponderada, 7.1) // (12 + 24 + 35) / 10
  // sem pesos, a ponderada é igual à aritmética
  perto(calcularMedia([{ nota: 5 }, { nota: 10 }]).ponderada, 7.5)
  // 0,1 + 0,2 não vira 0,30000000000000004
  perto(calcularMedia([{ nota: 0.1 }, { nota: 0.2 }]).aritmetica * 2, 0.3, 0)
})

test('quanto preciso tirar', () => {
  // Fez 5 (peso 1) e 6 (peso 1), falta a 3ª de peso 2, quer média 6 → (6×4 − 11) / 2 = 6,5
  const r = calcularNotaNecessaria({ feitas: [{ nota: 5, peso: 1 }, { nota: 6, peso: 1 }], pesoRestante: 2, mediaDesejada: 6 })
  perto(r.necessaria, 6.5)
  assert.equal(r.situacao, 'possivel')
  assert.equal(calcularNotaNecessaria({ feitas: [{ nota: 10, peso: 2 }], pesoRestante: 1, mediaDesejada: 6 }).situacao, 'garantido')
  assert.equal(calcularNotaNecessaria({ feitas: [{ nota: 1, peso: 3 }], pesoRestante: 1, mediaDesejada: 7 }).situacao, 'impossivel')
  assert.ok(calcularNotaNecessaria({ feitas: [], pesoRestante: 0, mediaDesejada: 6 }).erro)
  // Exame: (média + exame) / 2 ≥ 5 com média 4 → 6
  perto(calcularNotaExame({ media: 4, mediaFinal: 5 }), 6)
  // Média com peso 6 e exame peso 4, final 5, média 3,5 → (50 − 21) / 4 = 7,25
  perto(calcularNotaExame({ media: 3.5, mediaFinal: 5, pesoMedia: 6, pesoExame: 4 }), 7.25)
})

test('CR ponderado por créditos', () => {
  const r = calcularCR([{ nota: 8, creditos: 4 }, { nota: 6, creditos: 2 }, { nota: 9, creditos: 4 }])
  perto(r.cr, 8) // (32 + 12 + 36) / 10
  assert.equal(r.creditos, 10)
  assert.equal(calcularCR([]).cr, 0)
})

test('faltas com 75% de frequência', () => {
  const r = calcularFaltas({ totalAulas: 80, faltas: 12 })
  assert.equal(r.limite, 20)
  assert.equal(r.restantes, 8)
  perto(r.frequencia, 85)
  assert.equal(r.reprovado, false)
  assert.equal(calcularFaltas({ totalAulas: 30, faltas: 0 }).limite, 7) // 7,5 → 7 (não pode passar de 25%)
  assert.equal(calcularFaltas({ totalAulas: 80, faltas: 21 }).reprovado, true)
  assert.equal(aulasPorCarga(60, 50), 72) // 60 h com hora-aula de 50 min
})

test('nota do SISU com pesos', () => {
  const notas = { redacao: 800, linguagens: 600, humanas: 650, natureza: 550, matematica: 700 }
  const iguais = calcularSisu(notas, { redacao: 1, linguagens: 1, humanas: 1, natureza: 1, matematica: 1 })
  perto(iguais.media, 660)
  const r = calcularSisu(notas, { redacao: 2, linguagens: 1, humanas: 1, natureza: 2, matematica: 4 })
  perto(r.media, 675) // (1600 + 600 + 650 + 1100 + 2800) / 10
})

test('regra de três e porcentagem', () => {
  perto(regraDeTres({ a: 3, b: 12, c: 5 }), 20)
  perto(regraDeTres({ a: 4, b: 6, c: 8, inversa: true }), 3) // 4 pedreiros 6 dias → 8 pedreiros 3 dias
  perto(porcentagem('de', 15, 200), 30)
  perto(porcentagem('quanto', 30, 120), 25)
  perto(porcentagem('aumento', 10, 50), 55)
  perto(porcentagem('desconto', 20, 80), 64)
  perto(porcentagem('variacao', 80, 100), 25)
  perto(porcentagem('variacao', 100, 80), -20)
})

test('MMC, MDC e fatoração', () => {
  assert.equal(mdc([12, 18]), 6)
  assert.equal(mmc([12, 18]), 36)
  assert.equal(mmc([4, 6, 10]), 60)
  assert.equal(mdc([24, 36, 60]), 12)
  assert.equal(fatoracaoTexto(360), '2³ × 3² × 5')
  assert.equal(fatoracaoTexto(13), '13')
})

test('frações', () => {
  assert.deepEqual(operarFracoes({ num: 1, den: 2 }, '+', { num: 1, den: 3 }).resultado, { num: 5, den: 6 })
  const r = operarFracoes({ num: 3, den: 4 }, '÷', { num: 1, den: 2 })
  assert.deepEqual(r.resultado, { num: 3, den: 2 })
  assert.deepEqual(r.misto, { inteiro: 1, num: 1, den: 2 })
  assert.deepEqual(operarFracoes({ num: 2, den: 3 }, '×', { num: 3, den: 4 }).resultado, { num: 1, den: 2 })
  assert.deepEqual(operarFracoes({ num: 1, den: 4 }, '-', { num: 3, den: 4 }).resultado, { num: -1, den: 2 })
  assert.deepEqual(simplificar(6, -8), { num: -3, den: 4 })
  assert.ok(operarFracoes({ num: 1, den: 0 }, '+', { num: 1, den: 2 }).erro)
})

test('Bhaskara', () => {
  const r = bhaskara(1, -5, 6)
  assert.equal(r.delta, 1)
  assert.deepEqual(r.raizes, [3, 2])
  assert.deepEqual(r.vertice, { x: 2.5, y: -0.25 })
  assert.deepEqual(bhaskara(1, -4, 4).raizes, [2])
  const c = bhaskara(1, 2, 5)
  assert.equal(c.tipo, 'complexas')
  assert.deepEqual(c.complexas, { real: -1, imag: 2 })
  assert.deepEqual(bhaskara(0, 2, -8).raizes, [4])
})

test('estatística básica', () => {
  const v = lerLista('2; 4 4 4\n5;5;7;9', lerNumero)
  assert.deepEqual(v, [2, 4, 4, 4, 5, 5, 7, 9])
  const r = estatistica(v)
  perto(r.media, 5)
  perto(r.mediana, 4.5)
  assert.deepEqual(r.moda, [4])
  perto(r.desvio, 2) // exemplo clássico: desvio populacional 2
  perto(r.desvioAmostral, Math.sqrt(32 / 7))
  assert.deepEqual(estatistica([1, 2, 3]).moda, [])
  assert.deepEqual(lerLista('7,5; 8,25', lerNumero), [7.5, 8.25])
})

test('área e perímetro', () => {
  assert.deepEqual(
    [areaPerimetro('retangulo', { base: 5, altura: 3 }).area, areaPerimetro('retangulo', { base: 5, altura: 3 }).perimetro],
    [15, 16]
  )
  const t = areaPerimetro('triangulo', { a: 3, b: 4, c: 5 })
  perto(t.area, 6)
  perto(t.perimetro, 12)
  assert.ok(areaPerimetro('triangulo', { a: 1, b: 2, c: 5 }).erro)
  perto(areaPerimetro('circulo', { raio: 2 }).area, 12.5663706144)
  perto(areaPerimetro('trapezio', { baseMaior: 8, baseMenor: 4, altura: 3 }).area, 18)
  const l = areaPerimetro('losango', { diagonalMaior: 8, diagonalMenor: 6 })
  perto(l.area, 24)
  perto(l.perimetro, 20)
})

test('conversor de unidades', () => {
  perto(converter('comprimento', 1.5, 'km', 'm'), 1500)
  perto(converter('comprimento', 1, 'pol', 'cm'), 2.54)
  perto(converter('massa', 500, 'g', 'kg'), 0.5)
  perto(converter('volume', 1, 'm3', 'L'), 1000)
  perto(converter('area', 1, 'ha', 'm2'), 10000)
  perto(converter('temperatura', 100, 'C', 'F'), 212)
  perto(converter('temperatura', 0, 'K', 'C'), -273.15)
  perto(converter('velocidade', 36, 'kmh', 'ms'), 10)
  perto(converter('tempo', 2, 'h', 'min'), 120)
})

test('juros simples', () => {
  const r = jurosSimples({ capital: 1000, taxa: 2, tempo: 5 })
  perto(r.juros, 100)
  perto(r.montante, 1100)
})

test('todas as calculadoras têm conteúdo completo e exemplo', () => {
  const slugs = CALCULADORAS.map((c) => c.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const c of CALCULADORAS) {
    for (const campo of ['nome', 'titulo', 'tituloSeo', 'descricao', 'resumo', 'intro', 'resposta'])
      assert.ok(c[campo], `${c.slug} sem ${campo}`)
    assert.ok(c.descricao.length <= 170, `${c.slug}: descrição longa (${c.descricao.length})`)
    assert.ok(c.secoes.length >= 2, `${c.slug} com poucas seções`)
    assert.ok(c.faq.length >= 3, `${c.slug} com pouca FAQ`)
    assert.ok(typeof EXEMPLOS[c.slug] === 'function', `${c.slug} sem exemplo`)
    const ex = EXEMPLOS[c.slug]()
    assert.ok(ex.length && ex[0].linhas.length, `${c.slug}: exemplo vazio`)
    for (const r of c.relacionados) assert.ok(slugs.includes(r), `${c.slug}: relacionado ${r} não existe`)
  }
})
