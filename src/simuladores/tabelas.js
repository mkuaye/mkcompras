// Tabelas e regras usadas pelos simuladores.
// Atualize este arquivo uma vez por ano (e quando a Selic ou a TR mudarem).
// Cada bloco traz a fonte de onde os números saíram.

export const ATUALIZADO_EM = '28/12/2026'
export const ANO = 2026

export const SALARIO_MINIMO = 1621.0

// INSS do empregado, doméstico e avulso — Portaria Interministerial MPS/MF nº 13, de 9/1/2026.
// Cálculo progressivo: cada alíquota incide só sobre a parte do salário dentro da faixa.
export const INSS = {
  faixas: [
    { ate: 1621.0, aliquota: 0.075 },
    { ate: 2902.84, aliquota: 0.09 },
    { ate: 4354.27, aliquota: 0.12 },
    { ate: 8475.55, aliquota: 0.14 },
  ],
  teto: 8475.55,
}

// IRRF mensal 2026 — tabela progressiva (inalterada desde maio/2025) e redução da Lei 15.270/2025.
export const IRRF_MENSAL = {
  faixas: [
    { ate: 2428.8, aliquota: 0, deduzir: 0 },
    { ate: 2826.65, aliquota: 0.075, deduzir: 182.16 },
    { ate: 3751.05, aliquota: 0.15, deduzir: 394.16 },
    { ate: 4664.68, aliquota: 0.225, deduzir: 675.49 },
    { ate: Infinity, aliquota: 0.275, deduzir: 908.73 },
  ],
  dependente: 189.59,
  descontoSimplificado: 607.2,
  // Redução: até R$ 5.000 zera o imposto (até R$ 312,89); de R$ 5.000,01 a R$ 7.350
  // a redução é R$ 978,62 − 0,133145 × rendimento bruto; acima disso não há redução.
  reducao: { isencaoAte: 5000, maximoIsencao: 312.89, parcialAte: 7350, a: 978.62, b: 0.133145 },
}

// IRPF anual — ano-calendário 2026 (declaração de 2027).
// Tabela anual = tabela mensal × 12; redução anual da Lei 15.270/2025.
export const IRPF_ANUAL = {
  faixas: [
    { ate: 29145.6, aliquota: 0, deduzir: 0 },
    { ate: 33919.8, aliquota: 0.075, deduzir: 2185.92 },
    { ate: 45012.6, aliquota: 0.15, deduzir: 4729.91 },
    { ate: 55976.16, aliquota: 0.225, deduzir: 8105.85 },
    { ate: Infinity, aliquota: 0.275, deduzir: 10904.66 },
  ],
  dependente: 2275.08, // R$ 189,59 × 12
  limiteEducacaoPorPessoa: 3561.5,
  descontoSimplificadoPct: 0.2,
  descontoSimplificadoLimite: 17640,
  limitePgblPct: 0.12,
  reducao: { isencaoAte: 60000, maximoIsencao: 2694.15, parcialAte: 88200, a: 8429.73, b: 0.095575 },
}

// FGTS — saque-aniversário: anexo da Lei 8.036/1990 (incluído pela Lei 13.932/2019).
export const FGTS_SAQUE_ANIVERSARIO = [
  { ate: 500, aliquota: 0.5, adicional: 0 },
  { ate: 1000, aliquota: 0.4, adicional: 50 },
  { ate: 5000, aliquota: 0.3, adicional: 150 },
  { ate: 10000, aliquota: 0.2, adicional: 650 },
  { ate: 15000, aliquota: 0.15, adicional: 1150 },
  { ate: 20000, aliquota: 0.1, adicional: 1900 },
  { ate: Infinity, aliquota: 0.05, adicional: 2900 },
]

export const FGTS = {
  deposito: 0.08,
  multaSemJustaCausa: 0.4,
  multaAcordo: 0.2,
  saqueAcordo: 0.8,
}

// IR sobre renda fixa (CDB, Tesouro Direto): tabela regressiva da Lei 11.033/2004, art. 1º.
export const IR_RENDA_FIXA = [
  { ateDias: 180, aliquota: 0.225 },
  { ateDias: 360, aliquota: 0.2 },
  { ateDias: 720, aliquota: 0.175 },
  { ateDias: Infinity, aliquota: 0.15 },
]

// Taxas de mercado (o visitante pode editar na página).
export const TAXAS = {
  selic: 13.75, // % ao ano — Copom, reunião de 8 e 9/12/2026
  selicData: '09/12/2026',
  cdi: 13.65, // % ao ano — CDI costuma ficar 0,10 ponto abaixo da Selic
  tr: 0.1687, // % ao mês — dezembro/2026
  trData: 'dezembro/2026',
  // Poupança (Lei 8.177/1991 com a Lei 12.703/2012): se a Selic passar de 8,5% ao ano,
  // rende 0,5% ao mês + TR; senão, 70% da Selic + TR.
  poupancaSelicCorte: 8.5,
  // Tesouro Selic: taxa de custódia da B3 de 0,20% ao ano sobre o que passar de R$ 10 mil.
  custodiaB3: 0.2,
  custodiaIsentaAte: 10000,
}

export const JORNADA_MENSAL_PADRAO = 220 // 44 horas por semana

export const FONTES = {
  inss: {
    nome: 'Portaria Interministerial MPS/MF nº 13, de 9/1/2026 (tabela do INSS 2026)',
    url: 'https://documentacao.senior.com.br/exigenciaslegais/noticias/trabalhista-previdenciaria/2026/2026-01-12-trabalhista-portaria-interministerial-mps-mf-n-13-nova-tabela-de-contribuicao-do-inss-para-2026/',
  },
  ir: {
    nome: 'Agência Gov: tabelas do IR 2026 e redução da Lei 15.270/2025 (dados da Receita Federal)',
    url: 'https://agenciagov.ebc.com.br/noticias/202601/nova-tabela-do-ir-veja-faixas-e-aliquotas-e-saiba-mais-sobre-medida-que-isenta-o-pagamento-para-quem-ganha-ate-r-5-mil',
  },
  lei9250: {
    nome: 'Lei 9.250/1995 (deduções do IRPF)',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l9250.htm',
  },
  clt: {
    nome: 'CLT — Decreto-Lei 5.452/1943',
    url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm',
  },
  avisoProporcional: {
    nome: 'Lei 12.506/2011 (aviso prévio proporcional)',
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12506.htm',
  },
  decimo: {
    nome: 'Lei 4.090/1962 (13º salário)',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l4090.htm',
  },
  fgts: {
    nome: 'Lei 8.036/1990 (FGTS)',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm',
  },
  fgtsSaque: {
    nome: 'Lei 13.932/2019 — tabela do saque-aniversário (Câmara dos Deputados)',
    url: 'https://www2.camara.leg.br/legin/fed/lei/2019/lei-13932-11-dezembro-2019-789556-normaatualizada-pl.html',
  },
  seguro: {
    nome: 'Lei 7.998/1990 (seguro-desemprego)',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l7998.htm',
  },
  lei5889: {
    nome: 'Lei 5.889/1973 (trabalho rural)',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l5889.htm',
  },
  dsr: {
    nome: 'Lei 605/1949 (descanso semanal remunerado)',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l0605.htm',
  },
  irRendaFixa: {
    nome: 'Lei 11.033/2004, art. 1º (IR regressivo da renda fixa)',
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11.033.htm',
  },
  poupanca: {
    nome: 'Lei 12.703/2012 (regra de rendimento da poupança)',
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12703.htm',
  },
  selic: {
    nome: 'Banco Central: comunicado do Copom de 9/12/2026 (Selic 13,75%)',
    url: 'https://www.bcb.gov.br/content/copom/atascopom/Copom283-not20261209283.pdf',
  },
  tr: {
    nome: 'TR mensal de 2026 (Portal de Finanças, dados do Banco Central)',
    url: 'https://www.portaldefinancas.com/juros/tr/periodos/2026',
  },
}
