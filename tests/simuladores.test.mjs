// Testes das fórmulas dos simuladores: `npm run test:simuladores`
// Os exemplos marcados "Receita" vêm da orientação da Receita Federal sobre a Lei 15.270/2025;
// os demais são contas feitas à mão com as regras citadas em src/simuladores/tabelas.js.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calcularInss, calcularIrrfMensal, calcularIrpfAnual } from '../src/simuladores/calc/impostos.js'
import {
  calcularSalarioLiquido,
  calcularDecimoTerceiro,
  calcularFerias,
  calcularHorasExtras,
  calcularRescisao,
  avosFerias,
  lerData,
} from '../src/simuladores/calc/trabalho.js'
import {
  calcularSaqueAniversario,
  calcularFinanciamento,
  calcularJurosCompostos,
  calcularInvestimentos,
  aliquotaIrRendaFixa,
} from '../src/simuladores/calc/financas.js'

const perto = (a, b, tol = 0.02) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`)

test('INSS 2026 progressivo', () => {
  perto(calcularInss(1621).inss, 121.58) // 1.621 × 7,5%
  perto(calcularInss(6000).inss, 641.51) // 121,575 + 115,37 + 174,17 + 230,40
  // Teto: 121,575 + 115,3656 + 174,1716 + 576,9792 = 988,09
  perto(calcularInss(20000).inss, 988.09)
  assert.equal(calcularInss(20000).noTeto, true)
})

test('IRRF mensal — exemplos da Receita (Lei 15.270)', () => {
  // R$ 4.500 com desconto simplificado: tabela dá R$ 200,39, redução zera
  const a = calcularIrrfMensal({ rendimento: 4500 })
  perto(a.base, 3892.8)
  perto(a.impostoTabela, 200.39)
  assert.equal(a.imposto, 0)
  // R$ 6.000 com desconto simplificado: 574,29 − 179,75 = 394,54
  const b = calcularIrrfMensal({ rendimento: 6000 })
  perto(b.impostoTabela, 574.29)
  perto(b.reducao, 179.75)
  perto(b.imposto, 394.54)
})

test('IRRF mensal — acima de R$ 7.350 não tem redução', () => {
  // Exemplo da Receita: bruto 7.607,20, simplificado → base 7.000 → R$ 1.016,27
  const r = calcularIrrfMensal({ rendimento: 7607.2 })
  perto(r.impostoTabela, 1016.27)
  assert.equal(r.reducao, 0)
  perto(r.imposto, 1016.27)
})

test('Salário líquido de R$ 6.000 (INSS deduzido do IR)', () => {
  const r = calcularSalarioLiquido({ bruto: 6000 })
  perto(r.inss, 641.51)
  perto(r.ir.impostoTabela, 564.85)
  perto(r.ir.imposto, 385.1)
  perto(r.liquido, 4973.39)
  // R$ 4.000: o simplificado (607,20) ganha do INSS (368,60); tabela 114,76, zerado pela redução
  const s = calcularSalarioLiquido({ bruto: 4000 })
  perto(s.inss, 368.6)
  assert.equal(s.ir.usaSimplificado, true)
  perto(s.ir.impostoTabela, 114.76)
  assert.equal(s.ir.imposto, 0)
})

test('IRPF anual (declaração 2027)', () => {
  // R$ 60 mil: simplificado 12 mil → base 48 mil → 2.694,15 de tabela, zerado
  const a = calcularIrpfAnual({ rendimentosTributaveis: 60000 })
  perto(a.simplificado.impostoTabela, 2694.15)
  assert.equal(a.devido, 0)
  // R$ 72 mil: base 57.600 → 4.935,34; redução 8.429,73 − 0,095575 × 72.000 = 1.548,33
  const b = calcularIrpfAnual({ rendimentosTributaveis: 72000, impostoRetido: 4000 })
  perto(b.simplificado.impostoTabela, 4935.34)
  perto(b.simplificado.reducao, 1548.33)
  perto(b.devido, 3387.01)
  perto(b.aRestituir, 612.99)
  // R$ 100 mil: simplificado limitado a 17.640 → base 82.360 → 11.744,34, sem redução
  const c = calcularIrpfAnual({ rendimentosTributaveis: 100000 })
  perto(c.simplificado.deducoes, 17640)
  perto(c.devido, 11744.34)
  // Completo vence quando as deduções passam do simplificado
  const d = calcularIrpfAnual({ rendimentosTributaveis: 100000, previdenciaOficial: 11000, saude: 12000, dependentes: 1 })
  assert.equal(d.melhor, 'completo')
})

test('13º salário', () => {
  const r = calcularDecimoTerceiro({ salario: 6000, meses: 12 })
  perto(r.primeiraParcela, 3000)
  perto(r.inss, 641.51)
  perto(r.ir.imposto, 385.1)
  perto(r.segundaParcela, 6000 - 3000 - 641.51 - 385.1)
  const p = calcularDecimoTerceiro({ salario: 3000, meses: 7 })
  perto(p.bruto, 1750)
})

test('Férias com e sem venda de 10 dias', () => {
  const a = calcularFerias({ salario: 3000 })
  perto(a.valorFerias, 3000)
  perto(a.tercoFerias, 1000)
  perto(a.inss, 368.6)
  assert.equal(a.ir.imposto, 0)
  perto(a.liquido, 3631.4)
  const b = calcularFerias({ salario: 3000, diasVendidos: 10 })
  assert.equal(b.diasGozo, 20)
  perto(b.valorFerias, 2000)
  perto(b.abono, 1000)
  perto(b.tercoAbono, 333.33)
  // não deixa vender mais de 1/3
  assert.equal(calcularFerias({ salario: 3000, diasVendidos: 15 }).diasVendidos, 10)
})

test('Horas extras, adicional noturno e DSR', () => {
  const r = calcularHorasExtras({ salario: 2200, horas50: 10, horas100: 4, horasNoturnas: 7, diasUteis: 25, domingosFeriados: 5 })
  perto(r.valorHora, 10)
  perto(r.extras50, 150)
  perto(r.extras100, 80)
  perto(r.horasNoturnasComputadas, 8)
  perto(r.noturno, 16)
  perto(r.dsr, 49.2)
  perto(r.total, 295.2)
})

test('FGTS saque-aniversário (faixas da Lei 13.932/2019)', () => {
  perto(calcularSaqueAniversario(400).valor, 200)
  perto(calcularSaqueAniversario(500).valor, 250)
  perto(calcularSaqueAniversario(1500).valor, 600)
  perto(calcularSaqueAniversario(8000).valor, 2250)
  perto(calcularSaqueAniversario(25000).valor, 4150)
})

test('Financiamento SAC x Price (1% ao mês, 120 meses)', () => {
  const taxaAnual = (Math.pow(1.01, 12) - 1) * 100
  const r = calcularFinanciamento({ valorImovel: 120000, entrada: 20000, prazoMeses: 120, jurosAnual: taxaAnual })
  perto(r.principal, 100000)
  perto(r.price.primeira, 1434.71)
  perto(r.price.ultima, 1434.71)
  perto(r.sac.primeira, 1833.33)
  perto(r.sac.ultima, 841.67)
  perto(r.sac.totalJuros, 60500) // i × P × (n + 1) / 2
  perto(r.price.totalJuros, 1434.709 * 120 - 100000, 0.5)
  assert.ok(r.diferencaJuros > 0)
})

test('Juros compostos com aporte', () => {
  const r = calcularJurosCompostos({ inicial: 1000, aporteMensal: 100, taxa: 1, tipoTaxa: 'mensal', meses: 12 })
  perto(r.montante, 2395.08)
  perto(r.investido, 2200)
  const z = calcularJurosCompostos({ inicial: 1000, aporteMensal: 0, taxa: 12, tipoTaxa: 'anual', meses: 24 })
  perto(z.montante, 1254.4)
})

test('IR regressivo da renda fixa', () => {
  assert.equal(aliquotaIrRendaFixa(180), 0.225)
  assert.equal(aliquotaIrRendaFixa(181), 0.2)
  assert.equal(aliquotaIrRendaFixa(365), 0.175)
  assert.equal(aliquotaIrRendaFixa(721), 0.15)
})

test('Poupança x CDB x Tesouro Selic, R$ 10 mil por 12 meses', () => {
  const r = calcularInvestimentos({ valor: 10000, meses: 12, selic: 13.75, cdi: 13.65, percentualCdb: 100, tr: 0.1687 })
  assert.equal(r.dias, 365)
  assert.equal(r.aliquotaIr, 0.175)
  perto(r.poupanca.rendimentoBruto, 10000 * (Math.pow(1.006687, 12) - 1))
  perto(r.cdb.rendimentoBruto, 1365)
  perto(r.cdb.ir, 238.88)
  perto(r.cdb.rendimentoLiquido, 1126.13)
  perto(r.tesouro.rendimentoBruto, 1375)
  perto(r.tesouro.ir, 240.63)
  // custódia: só sobre o que passa de R$ 10 mil (saldo médio ≈ 10.687,50) × 0,20%
  perto(r.tesouro.custos, 1.38)
  // Selic baixa: poupança passa a render 70% da Selic + TR
  const baixa = calcularInvestimentos({ valor: 1000, meses: 1, selic: 7, tr: 0 })
  perto(baixa.poupanca.taxaMensal, Math.pow(1.049, 1 / 12) - 1, 1e-9)
})

test('Rescisão sem justa causa com aviso indenizado', () => {
  const r = calcularRescisao({
    salario: 3000,
    admissao: '2024-03-01',
    saida: '2026-06-15',
    tipo: 'sem_justa_causa',
    aviso: 'indenizado',
    saldoFgts: 7000,
  })
  assert.equal(r.anosCompletos, 2)
  assert.equal(r.diasAvisoDireito, 36)
  assert.equal(r.fimProjetado, '2026-07-21')
  const v = Object.fromEntries(r.verbas.map((x) => [x.nome.split(' (')[0], x.valor]))
  perto(v['Saldo de salário'], 1500)
  perto(v['Aviso prévio indenizado'], 3600)
  perto(v['13º proporcional'], 1750) // 7/12
  perto(v['Férias proporcionais'], 1250) // 5/12
  perto(v['1/3 das férias proporcionais'], 416.67)
  perto(r.saldoFgtsTotal, 7548) // 7.000 + 8% × (1.500 + 3.600 + 1.750)
  perto(r.multaFgts, 3019.2)
  perto(r.totalDescontos, 112.5 + 133.19)
  perto(r.liquido, 11290.18)
  assert.equal(r.seguroDesemprego, true)
})

test('Rescisão: pedido de demissão, justa causa e acordo', () => {
  const base = { salario: 3000, admissao: '2024-03-01', saida: '2026-06-15', saldoFgts: 7000 }
  const pedido = calcularRescisao({ ...base, tipo: 'pedido', aviso: 'nao_cumprido' })
  assert.equal(pedido.multaFgts, 0)
  assert.equal(pedido.saqueFgts, 0)
  assert.ok(pedido.descontos.some((d) => d.nome === 'Aviso prévio não cumprido' && d.valor === 3000))
  assert.ok(pedido.verbas.some((v) => v.nome.startsWith('13º proporcional (6/12 de 2026)')))

  const justa = calcularRescisao({ ...base, tipo: 'justa_causa', periodosFeriasVencidas: 1 })
  assert.deepEqual(
    justa.verbas.map((v) => v.nome.split(' (')[0]),
    ['Saldo de salário', 'Férias vencidas', '1/3 das férias vencidas']
  )

  const acordo = calcularRescisao({ ...base, tipo: 'acordo', aviso: 'indenizado' })
  assert.ok(acordo.verbas.some((v) => v.nome === 'Aviso prévio indenizado (18 dias)'))
  assert.equal(acordo.pctMulta, 0.2)
  assert.equal(acordo.pctSaque, 0.8)
})

test('Rescisão com aviso que passa para o ano seguinte', () => {
  const r = calcularRescisao({ salario: 3000, admissao: '2024-03-01', saida: '2026-12-15', saldoFgts: 7000 })
  assert.equal(r.fimProjetado, '2027-01-20')
  const nomes = r.verbas.map((v) => v.nome)
  assert.ok(nomes.includes('13º proporcional (12/12 de 2026)'))
  assert.ok(nomes.includes('13º proporcional (1/12 de 2027)'))
  assert.ok(nomes.includes('Férias proporcionais (11/12)'))
})

test('Avos de férias: fração de 15 dias conta', () => {
  assert.equal(avosFerias(lerData('2025-01-10'), lerData('2025-03-24')).avos, 3) // 2 meses + 15 dias
  assert.equal(avosFerias(lerData('2025-01-10'), lerData('2025-03-23')).avos, 2) // 2 meses + 14 dias
  assert.equal(avosFerias(lerData('2025-01-10'), lerData('2025-02-20')).avos, 1) // 1 mês + 11 dias
  assert.equal(avosFerias(lerData('2025-01-10'), lerData('2026-01-09')).avos, 12)
})

test('páginas de casos específicos e exemplos com números', async () => {
  const { VARIACOES } = await import('../src/simuladores/variacoes.js')
  const { SIMULADORES, porSlug } = await import('../src/simuladores/conteudo.js')
  const { EXEMPLOS, respostaDe } = await import('../src/simuladores/exemplos.js')
  const { FONTES } = await import('../src/simuladores/tabelas.js')
  const slugs = [...SIMULADORES, ...VARIACOES].map((p) => p.slug)
  assert.equal(new Set(slugs).size, slugs.length, 'endereços repetidos')
  const semNaN = (e) => e.linhas.flat().forEach((c) => assert.ok(!/NaN|undefined|Infinity/.test(String(c)), `${e.titulo}: ${c}`))
  for (const s of SIMULADORES) {
    assert.ok(EXEMPLOS[s.slug], `sem exemplo: ${s.slug}`)
    EXEMPLOS[s.slug]().forEach(semNaN)
    assert.ok(respostaDe(s.slug).length > 80, `sem resposta rápida: ${s.slug}`)
  }
  for (const v of VARIACOES) {
    assert.ok(porSlug[v.pai], `pai inexistente: ${v.slug}`)
    v.exemplos().forEach(semNaN)
    v.fontes.forEach((f) => assert.ok(FONTES[f], `fonte inexistente: ${f}`))
    v.relacionados.forEach((r) => assert.ok(slugs.includes(r), `relacionado inexistente: ${r}`))
  }
  // A página de pedido de demissão mostra o mesmo valor que a calculadora abre
  const pedido = VARIACOES.find((v) => v.slug === 'rescisao-pedido-de-demissao').exemplos()[0]
  perto(pedido.resultado.liquido, 5972.23)
})
