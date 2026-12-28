import { FGTS_SAQUE_ANIVERSARIO, IR_RENDA_FIXA, TAXAS } from '../tabelas.js'
import { arred } from './impostos.js'

// ---------- FGTS saque-aniversário ----------
export function calcularSaqueAniversario(saldo) {
  const s = Math.max(0, saldo || 0)
  if (s === 0) return { valor: 0, aliquota: 0, adicional: 0 }
  const faixa = FGTS_SAQUE_ANIVERSARIO.find((f) => s <= f.ate)
  return { valor: arred(s * faixa.aliquota + faixa.adicional), aliquota: faixa.aliquota, adicional: faixa.adicional, faixa }
}

// ---------- Taxas ----------
export const anualParaMensal = (anualPct) => Math.pow(1 + anualPct / 100, 1 / 12) - 1
export const mensalParaAnual = (mensalPct) => Math.pow(1 + mensalPct / 100, 12) - 1

// ---------- Financiamento: SAC x Price ----------
export function calcularFinanciamento({ valorImovel, entrada = 0, prazoMeses, jurosAnual }) {
  const principal = Math.max(0, valorImovel - entrada)
  const n = Math.max(1, Math.floor(prazoMeses))
  const i = anualParaMensal(jurosAnual)

  // SAC: amortização constante, parcela cai com o tempo
  const amort = principal / n
  let saldo = principal
  let jurosSac = 0
  const sac = []
  for (let k = 1; k <= n; k++) {
    const juros = saldo * i
    const parcela = amort + juros
    saldo -= amort
    jurosSac += juros
    sac.push({ mes: k, parcela, juros, amortizacao: amort, saldo: Math.max(0, saldo) })
  }

  // Price: parcela fixa
  const pmt = i === 0 ? principal / n : (principal * i) / (1 - Math.pow(1 + i, -n))
  saldo = principal
  let jurosPrice = 0
  const price = []
  for (let k = 1; k <= n; k++) {
    const juros = saldo * i
    const amortizacao = pmt - juros
    saldo -= amortizacao
    jurosPrice += juros
    price.push({ mes: k, parcela: pmt, juros, amortizacao, saldo: Math.max(0, saldo) })
  }

  const resumo = (linhas, juros) => ({
    primeira: arred(linhas[0].parcela),
    ultima: arred(linhas[linhas.length - 1].parcela),
    totalJuros: arred(juros),
    totalPago: arred(principal + juros),
  })

  return {
    principal: arred(principal),
    jurosMensal: i,
    sac: { ...resumo(sac, jurosSac), linhas: sac },
    price: { ...resumo(price, jurosPrice), linhas: price },
    diferencaJuros: arred(jurosPrice - jurosSac),
  }
}

// ---------- Juros compostos com aporte mensal ----------
// Aportes no fim de cada mês.
export function calcularJurosCompostos({ inicial = 0, aporteMensal = 0, taxa, tipoTaxa = 'anual', meses }) {
  const i = tipoTaxa === 'anual' ? anualParaMensal(taxa) : taxa / 100
  const n = Math.max(0, Math.floor(meses))
  let saldo = inicial
  const porAno = []
  for (let k = 1; k <= n; k++) {
    saldo = saldo * (1 + i) + aporteMensal
    if (k % 12 === 0 || k === n) {
      const investido = inicial + aporteMensal * k
      porAno.push({ mes: k, saldo: arred(saldo), investido: arred(investido), juros: arred(saldo - investido) })
    }
  }
  const investido = inicial + aporteMensal * n
  return {
    montante: arred(saldo),
    investido: arred(investido),
    juros: arred(saldo - investido),
    taxaMensal: i,
    porAno,
  }
}

// ---------- Rendimento: poupança x CDB x Tesouro Selic ----------
export function aliquotaIrRendaFixa(dias) {
  return IR_RENDA_FIXA.find((f) => dias <= f.ateDias).aliquota
}

export function rendimentoPoupancaMensal({ selic, tr }) {
  if (selic > TAXAS.poupancaSelicCorte) return 0.005 + tr / 100
  return anualParaMensal(selic * 0.7) + tr / 100
}

export function calcularInvestimentos({ valor, meses, selic = TAXAS.selic, cdi = TAXAS.cdi, percentualCdb = 100, tr = TAXAS.tr }) {
  const n = Math.max(1, Math.floor(meses))
  const dias = Math.round((n * 365) / 12)
  const anos = n / 12
  const aliquotaIr = aliquotaIrRendaFixa(dias)

  // Poupança: rende por mês completo, isenta de IR
  const rPoup = rendimentoPoupancaMensal({ selic, tr })
  const brutoPoup = valor * Math.pow(1 + rPoup, n) - valor

  // CDB pós-fixado: % do CDI
  const taxaCdb = (cdi * percentualCdb) / 100
  const brutoCdb = valor * Math.pow(1 + taxaCdb / 100, anos) - valor
  const irCdb = brutoCdb * aliquotaIr

  // Tesouro Selic: rende perto da Selic; custódia B3 sobre o que passar de R$ 10 mil
  const brutoTesouro = valor * Math.pow(1 + selic / 100, anos) - valor
  const irTesouro = brutoTesouro * aliquotaIr
  const baseCustodia = Math.max(0, valor + brutoTesouro / 2 - TAXAS.custodiaIsentaAte)
  const custodia = baseCustodia * (TAXAS.custodiaB3 / 100) * anos

  const item = (nome, bruto, ir, custos) => {
    const liquido = bruto - ir - custos
    return {
      nome,
      rendimentoBruto: arred(bruto),
      ir: arred(ir),
      custos: arred(custos),
      rendimentoLiquido: arred(liquido),
      valorFinal: arred(valor + liquido),
      rentabilidadeLiquida: valor > 0 ? liquido / valor : 0,
    }
  }

  return {
    dias,
    aliquotaIr,
    poupanca: { ...item('Poupança', brutoPoup, 0, 0), taxaMensal: rPoup },
    cdb: { ...item(`CDB ${percentualCdb}% do CDI`, brutoCdb, irCdb, 0), taxaAnual: taxaCdb },
    tesouro: { ...item('Tesouro Selic', brutoTesouro, irTesouro, custodia), taxaAnual: selic },
  }
}
