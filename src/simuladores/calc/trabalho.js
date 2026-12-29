import { FGTS, JORNADA_MENSAL_PADRAO } from '../tabelas.js'
import { arred, calcularInss, calcularIrrfMensal } from './impostos.js'

// ---------- Salário líquido ----------
export function calcularSalarioLiquido({ bruto, dependentes = 0, pensao = 0, outrosDescontos = 0 }) {
  const { inss } = calcularInss(bruto)
  const ir = calcularIrrfMensal({ rendimento: bruto, inss, dependentes, pensao })
  const liquido = bruto - inss - ir.imposto - pensao - outrosDescontos
  return {
    bruto: arred(bruto),
    inss,
    ir,
    pensao: arred(pensao),
    outrosDescontos: arred(outrosDescontos),
    liquido: arred(liquido),
    fgtsDoMes: arred(bruto * FGTS.deposito),
  }
}

// ---------- 13º salário ----------
// 1ª parcela (até 30/11): metade do valor, sem descontos.
// 2ª parcela (até 20/12): total − INSS − IR (tributação exclusiva) − 1ª parcela.
export function calcularDecimoTerceiro({ salario, mediaVariaveis = 0, meses = 12, dependentes = 0 }) {
  const m = Math.max(0, Math.min(12, Math.floor(meses)))
  const bruto = ((salario + mediaVariaveis) * m) / 12
  const primeira = bruto / 2
  const { inss } = calcularInss(bruto)
  const ir = calcularIrrfMensal({ rendimento: bruto, inss, dependentes })
  const segunda = bruto - primeira - inss - ir.imposto
  return {
    bruto: arred(bruto),
    meses: m,
    primeiraParcela: arred(primeira),
    inss,
    ir,
    segundaParcela: arred(segunda),
    liquidoTotal: arred(bruto - inss - ir.imposto),
  }
}

// ---------- Férias ----------
// Férias gozadas + 1/3 têm INSS e IR. O abono pecuniário (venda de até 1/3 dos dias)
// e o seu 1/3 são isentos de INSS e de IR.
export function calcularFerias({ salario, mediaVariaveis = 0, diasDireito = 30, diasVendidos = 0, dependentes = 0 }) {
  const remuneracao = salario + mediaVariaveis
  const maxVenda = Math.floor(diasDireito / 3)
  const vendidos = Math.max(0, Math.min(maxVenda, Math.floor(diasVendidos)))
  const diasGozo = diasDireito - vendidos
  const valorFerias = (remuneracao / 30) * diasGozo
  const tercoFerias = valorFerias / 3
  const abono = (remuneracao / 30) * vendidos
  const tercoAbono = abono / 3
  const tributavel = valorFerias + tercoFerias
  const { inss } = calcularInss(tributavel)
  const ir = calcularIrrfMensal({ rendimento: tributavel, inss, dependentes })
  const bruto = tributavel + abono + tercoAbono
  return {
    diasGozo,
    diasVendidos: vendidos,
    valorFerias: arred(valorFerias),
    tercoFerias: arred(tercoFerias),
    abono: arred(abono),
    tercoAbono: arred(tercoAbono),
    bruto: arred(bruto),
    inss,
    ir,
    liquido: arred(bruto - inss - ir.imposto),
  }
}

// ---------- Horas extras e adicional noturno ----------
// Hora normal = salário ÷ jornada mensal (220 h para 44 h semanais).
// Hora noturna (22h às 5h) dura 52min30s: cada hora de relógio vale 60/52,5 = 8/7 de hora.
// DSR sobre as horas extras = (valor das extras ÷ dias úteis) × domingos e feriados.
export function calcularHorasExtras({
  salario,
  jornadaMensal = JORNADA_MENSAL_PADRAO,
  horas50 = 0,
  horas100 = 0,
  horasNoturnas = 0,
  adicionalNoturno = 0.2,
  diasUteis = 0,
  domingosFeriados = 0,
}) {
  const valorHora = salario / jornadaMensal
  const extras50 = valorHora * 1.5 * horas50
  const extras100 = valorHora * 2 * horas100
  const horasNoturnasComputadas = (horasNoturnas * 60) / 52.5
  const noturno = valorHora * adicionalNoturno * horasNoturnasComputadas
  const variaveis = extras50 + extras100 + noturno
  const dsr = diasUteis > 0 ? (variaveis / diasUteis) * domingosFeriados : 0
  return {
    valorHora: arred(valorHora),
    valorHora50: arred(valorHora * 1.5),
    valorHora100: arred(valorHora * 2),
    extras50: arred(extras50),
    extras100: arred(extras100),
    horasNoturnasComputadas: arred(horasNoturnasComputadas),
    noturno: arred(noturno),
    dsr: arred(dsr),
    total: arred(variaveis + dsr),
  }
}

// ---------- Datas (sempre em UTC para não sofrer com fuso) ----------
const DIA = 86400000
export function lerData(iso) {
  if (!iso) return null
  const [a, m, d] = String(iso).split('-').map(Number)
  if (!a || !m || !d) return null
  return new Date(Date.UTC(a, m - 1, d))
}
const somarDias = (data, dias) => new Date(data.getTime() + dias * DIA)
const ultimoDiaDoMes = (a, m) => new Date(Date.UTC(a, m + 1, 0)).getUTCDate()
function somarMeses(data, n) {
  const a = data.getUTCFullYear()
  const m = data.getUTCMonth() + n
  const alvo = new Date(Date.UTC(a, m, 1))
  const dia = Math.min(data.getUTCDate(), ultimoDiaDoMes(alvo.getUTCFullYear(), alvo.getUTCMonth()))
  return new Date(Date.UTC(alvo.getUTCFullYear(), alvo.getUTCMonth(), dia))
}
export function anosCompletos(inicio, fim) {
  let anos = fim.getUTCFullYear() - inicio.getUTCFullYear()
  const aniversario = somarMeses(inicio, anos * 12)
  if (aniversario > fim) anos -= 1
  return Math.max(0, anos)
}
const diasEntre = (a, b) => Math.round((b.getTime() - a.getTime()) / DIA) + 1 // inclusivo

// Avos de 13º no ano de `fim`: cada mês do calendário com 15 dias ou mais de trabalho conta 1/12.
export function avosDecimo(admissao, fim) {
  const ano = fim.getUTCFullYear()
  let avos = 0
  for (let m = 0; m <= fim.getUTCMonth(); m++) {
    const iniMes = new Date(Date.UTC(ano, m, 1))
    const fimMes = new Date(Date.UTC(ano, m, ultimoDiaDoMes(ano, m)))
    const de = admissao > iniMes ? admissao : iniMes
    const ate = fim < fimMes ? fim : fimMes
    if (ate >= de && diasEntre(de, ate) >= 15) avos++
  }
  return avos
}

// Avos de férias proporcionais: meses do período aquisitivo em curso; fração de 15 dias ou mais conta 1/12.
export function avosFerias(admissao, fim) {
  const anos = anosCompletos(admissao, fim)
  const inicioPeriodo = somarMeses(admissao, anos * 12)
  let avos = 0
  let cursor = inicioPeriodo
  while (avos < 12) {
    const proximo = somarMeses(inicioPeriodo, avos + 1)
    if (somarDias(proximo, -1) <= fim) {
      avos++
      cursor = proximo
    } else break
  }
  if (avos < 12 && fim >= cursor && diasEntre(cursor, fim) >= 15) avos++
  return { avos: Math.min(12, avos), inicioPeriodo }
}

// ---------- Rescisão ----------
// tipo: 'sem_justa_causa' | 'pedido' | 'acordo' | 'justa_causa'
// aviso: 'indenizado' | 'trabalhado' | 'nao_cumprido' (só no pedido de demissão)
export function calcularRescisao({
  salario,
  admissao,
  saida,
  tipo = 'sem_justa_causa',
  aviso = 'indenizado',
  periodosFeriasVencidas = 0,
  saldoFgts = null,
  dependentes = 0,
  recebeuPrimeiraParcela13 = false,
}) {
  const ini = lerData(admissao)
  const fim = lerData(saida)
  if (!ini || !fim || fim < ini) return { erro: 'Confira as datas de admissão e de saída.' }

  const anos = anosCompletos(ini, fim)
  const diasAvisoDireito = Math.min(90, 30 + 3 * anos)
  const diaria = salario / 30

  // Saldo de salário: dias trabalhados no mês da saída (máximo 30)
  const diasSaldo = Math.min(30, fim.getUTCDate())
  const saldoSalario = diaria * diasSaldo

  // Aviso prévio indenizado (pago em dinheiro) e projeção do contrato
  let diasAvisoIndenizado = 0
  if (aviso === 'indenizado') {
    if (tipo === 'sem_justa_causa') diasAvisoIndenizado = diasAvisoDireito
    else if (tipo === 'acordo') diasAvisoIndenizado = Math.floor(diasAvisoDireito / 2)
  }
  const avisoIndenizado = diaria * diasAvisoIndenizado
  const fimProjetado = somarDias(fim, diasAvisoIndenizado)

  const temProporcionais = tipo !== 'justa_causa'
  const avos13 = temProporcionais ? avosDecimo(ini, fimProjetado) : 0
  const decimo = (salario * avos13) / 12
  // Se a projeção do aviso passar para o ano seguinte, os avos do ano da saída também contam
  let decimoAnoAnterior = 0
  let avos13Anterior = 0
  if (temProporcionais && fimProjetado.getUTCFullYear() > fim.getUTCFullYear()) {
    const fimAno = new Date(Date.UTC(fim.getUTCFullYear(), 11, 31))
    avos13Anterior = avosDecimo(ini, fimAno)
    decimoAnoAnterior = (salario * avos13Anterior) / 12
  }
  const decimoTotal = decimo + decimoAnoAnterior

  const { avos: avosFer } = avosFerias(ini, fimProjetado)
  // Se o período aquisitivo fechar durante a projeção do aviso, ele entra inteiro (12/12)
  const periodoFechadoNoAviso = anosCompletos(ini, fimProjetado) - anos
  const avosFeriasTotal = avosFer + 12 * Math.max(0, periodoFechadoNoAviso)
  const feriasProp = temProporcionais ? (salario * avosFeriasTotal) / 12 : 0
  const tercoProp = feriasProp / 3
  const feriasVenc = salario * Math.max(0, periodosFeriasVencidas)
  const tercoVenc = feriasVenc / 3

  // Descontos: INSS e IR sobre o saldo de salário e, separadamente, sobre o 13º.
  // Aviso indenizado e férias indenizadas (+1/3) não têm INSS nem IR.
  const inssSaldo = calcularInss(saldoSalario).inss
  const irSaldo = calcularIrrfMensal({ rendimento: saldoSalario, inss: inssSaldo, dependentes }).imposto
  const inss13 = calcularInss(decimoTotal).inss
  const ir13 = calcularIrrfMensal({ rendimento: decimoTotal, inss: inss13, dependentes }).imposto
  const descontoAviso = tipo === 'pedido' && aviso === 'nao_cumprido' ? salario : 0
  const adiantamento13 = recebeuPrimeiraParcela13 && temProporcionais ? salario / 2 : 0

  const verbas = [
    { nome: `Saldo de salário (${diasSaldo} dias)`, valor: arred(saldoSalario) },
    avisoIndenizado > 0 && { nome: `Aviso prévio indenizado (${diasAvisoIndenizado} dias)`, valor: arred(avisoIndenizado) },
    decimoAnoAnterior > 0 && {
      nome: `13º proporcional (${avos13Anterior}/12 de ${fim.getUTCFullYear()})`,
      valor: arred(decimoAnoAnterior),
    },
    decimo > 0 && {
      nome: `13º proporcional (${avos13}/12 de ${fimProjetado.getUTCFullYear()})`,
      valor: arred(decimo),
    },
    feriasVenc > 0 && { nome: `Férias vencidas (${periodosFeriasVencidas} período${periodosFeriasVencidas > 1 ? 's' : ''})`, valor: arred(feriasVenc) },
    feriasVenc > 0 && { nome: '1/3 das férias vencidas', valor: arred(tercoVenc) },
    feriasProp > 0 && { nome: `Férias proporcionais (${avosFer}/12${periodoFechadoNoAviso > 0 ? ' + período completo' : ''})`, valor: arred(feriasProp) },
    feriasProp > 0 && { nome: '1/3 das férias proporcionais', valor: arred(tercoProp) },
  ].filter(Boolean)

  const descontos = [
    inssSaldo > 0 && { nome: 'INSS sobre o saldo de salário', valor: inssSaldo },
    irSaldo > 0 && { nome: 'IR sobre o saldo de salário', valor: irSaldo },
    inss13 > 0 && { nome: 'INSS sobre o 13º', valor: inss13 },
    ir13 > 0 && { nome: 'IR sobre o 13º', valor: ir13 },
    adiantamento13 > 0 && { nome: '1ª parcela do 13º já recebida', valor: arred(adiantamento13) },
    descontoAviso > 0 && { nome: 'Aviso prévio não cumprido', valor: arred(descontoAviso) },
  ].filter(Boolean)

  // FGTS: depósito sobre as verbas da rescisão + multa (40% ou 20%)
  const depositoRescisao = FGTS.deposito * (saldoSalario + avisoIndenizado + decimoTotal)
  const mesesContrato = Math.max(1, Math.round(((fim - ini) / DIA) / 30.4375))
  const saldoInformado = saldoFgts == null || saldoFgts === '' ? null : Number(saldoFgts)
  const saldoBase = saldoInformado ?? salario * FGTS.deposito * mesesContrato
  const saldoFgtsTotal = saldoBase + depositoRescisao
  const pctMulta = tipo === 'sem_justa_causa' ? FGTS.multaSemJustaCausa : tipo === 'acordo' ? FGTS.multaAcordo : 0
  const multaFgts = saldoFgtsTotal * pctMulta
  const pctSaque = tipo === 'sem_justa_causa' ? 1 : tipo === 'acordo' ? FGTS.saqueAcordo : 0

  const totalVerbas = verbas.reduce((s, v) => s + v.valor, 0) + multaFgts
  const totalDescontos = descontos.reduce((s, v) => s + v.valor, 0)

  return {
    anosCompletos: anos,
    diasAvisoDireito,
    fimProjetado: fimProjetado.toISOString().slice(0, 10),
    verbas,
    descontos,
    multaFgts: arred(multaFgts),
    pctMulta,
    saldoFgtsEstimado: saldoInformado == null,
    saldoFgtsTotal: arred(saldoFgtsTotal),
    saqueFgts: arred(saldoFgtsTotal * pctSaque),
    pctSaque,
    seguroDesemprego: tipo === 'sem_justa_causa',
    totalBruto: arred(totalVerbas),
    totalDescontos: arred(totalDescontos),
    liquido: arred(totalVerbas - totalDescontos),
  }
}
