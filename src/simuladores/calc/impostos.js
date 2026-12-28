import { INSS, IRRF_MENSAL, IRPF_ANUAL } from '../tabelas.js'

export const arred = (v) => Math.round((v + Number.EPSILON) * 100) / 100

// INSS progressivo do empregado (com teto)
export function calcularInss(salarioContribuicao, tabela = INSS) {
  const base = Math.max(0, Math.min(salarioContribuicao || 0, tabela.teto))
  let anterior = 0
  let total = 0
  const detalhe = []
  for (const faixa of tabela.faixas) {
    if (base <= anterior) break
    const parte = Math.min(base, faixa.ate) - anterior
    const valor = parte * faixa.aliquota
    detalhe.push({ de: anterior, ate: faixa.ate, aliquota: faixa.aliquota, base: arred(parte), valor: arred(valor) })
    total += valor
    anterior = faixa.ate
  }
  const inss = arred(total)
  return { inss, aliquotaEfetiva: base > 0 ? inss / base : 0, detalhe, noTeto: (salarioContribuicao || 0) >= tabela.teto }
}

function impostoPelaTabela(base, faixas) {
  if (base <= 0) return { imposto: 0, faixa: faixas[0] }
  const faixa = faixas.find((f) => base <= f.ate)
  return { imposto: Math.max(0, base * faixa.aliquota - faixa.deduzir), faixa }
}

function reducaoLei15270(rendimento, impostoTabela, r) {
  let reducao = 0
  if (rendimento <= r.isencaoAte) reducao = r.maximoIsencao
  else if (rendimento <= r.parcialAte) reducao = Math.max(0, r.a - r.b * rendimento)
  return Math.min(reducao, impostoTabela)
}

// IRRF mensal (salário, 13º, férias): usa o que for maior entre as deduções legais
// (INSS + dependentes + pensão) e o desconto simplificado; depois aplica a redução
// da Lei 15.270/2025, calculada sobre o rendimento bruto tributável.
export function calcularIrrfMensal({ rendimento, inss = 0, dependentes = 0, pensao = 0 }, tabela = IRRF_MENSAL) {
  const bruto = Math.max(0, rendimento || 0)
  const deducoesLegais = inss + (dependentes || 0) * tabela.dependente + (pensao || 0)
  const usaSimplificado = tabela.descontoSimplificado > deducoesLegais
  const deducao = usaSimplificado ? tabela.descontoSimplificado : deducoesLegais
  const base = Math.max(0, bruto - deducao)
  const { imposto: impostoTabela, faixa } = impostoPelaTabela(base, tabela.faixas)
  const reducao = reducaoLei15270(bruto, impostoTabela, tabela.reducao)
  return {
    base: arred(base),
    deducao: arred(deducao),
    usaSimplificado,
    aliquota: faixa.aliquota,
    impostoTabela: arred(impostoTabela),
    reducao: arred(reducao),
    imposto: arred(Math.max(0, impostoTabela - reducao)),
  }
}

// Declaração anual (ano-calendário 2026): compara o modelo completo com o simplificado.
export function calcularIrpfAnual(
  {
    rendimentosTributaveis = 0,
    previdenciaOficial = 0,
    impostoRetido = 0,
    dependentes = 0,
    saude = 0,
    educacao = 0,
    pensao = 0,
    pgbl = 0,
  },
  tabela = IRPF_ANUAL
) {
  const rend = Math.max(0, rendimentosTributaveis)
  const educacaoDedutivel = Math.min(educacao, tabela.limiteEducacaoPorPessoa * (1 + dependentes))
  const pgblDedutivel = Math.min(pgbl, rend * tabela.limitePgblPct)
  const deducoesCompleto =
    previdenciaOficial + dependentes * tabela.dependente + saude + educacaoDedutivel + pensao + pgblDedutivel
  const deducoesSimplificado = Math.min(rend * tabela.descontoSimplificadoPct, tabela.descontoSimplificadoLimite)

  const modelo = (deducoes) => {
    const base = Math.max(0, rend - deducoes)
    const { imposto: impostoTabela, faixa } = impostoPelaTabela(base, tabela.faixas)
    const reducao = reducaoLei15270(rend, impostoTabela, tabela.reducao)
    const devido = Math.max(0, impostoTabela - reducao)
    return {
      deducoes: arred(deducoes),
      base: arred(base),
      aliquota: faixa.aliquota,
      impostoTabela: arred(impostoTabela),
      reducao: arred(reducao),
      devido: arred(devido),
      aliquotaEfetiva: rend > 0 ? devido / rend : 0,
    }
  }

  const completo = modelo(deducoesCompleto)
  const simplificado = modelo(deducoesSimplificado)
  const melhor = completo.devido < simplificado.devido ? 'completo' : 'simplificado'
  const devido = melhor === 'completo' ? completo.devido : simplificado.devido
  const saldo = arred(devido - impostoRetido)
  return {
    completo,
    simplificado,
    melhor,
    devido,
    impostoRetido: arred(impostoRetido),
    aPagar: saldo > 0 ? saldo : 0,
    aRestituir: saldo < 0 ? -saldo : 0,
    detalhesDeducao: { educacaoDedutivel: arred(educacaoDedutivel), pgblDedutivel: arred(pgblDedutivel) },
  }
}
