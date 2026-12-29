// Exemplos com números de verdade para cada página, calculados no build com as mesmas
// fórmulas da calculadora (assim o texto nunca fica diferente do resultado da ferramenta).
// Usado só por scripts/gerar-simuladores.mjs.
import { ANO, INSS, IRRF_MENSAL, SALARIO_MINIMO, TAXAS } from './tabelas.js'
import { reais, pct, pctNum } from './formato.js'
import { calcularInss, calcularIrrfMensal, calcularIrpfAnual } from './calc/impostos.js'
import {
  calcularSalarioLiquido,
  calcularDecimoTerceiro,
  calcularFerias,
  calcularHorasExtras,
  calcularRescisao,
} from './calc/trabalho.js'
import {
  calcularSaqueAniversario,
  calcularFinanciamento,
  calcularJurosCompostos,
  calcularInvestimentos,
} from './calc/financas.js'

// Um exemplo vira, no HTML: título, frase de contexto, tabela e uma frase de conclusão.
// colunas é opcional (padrão: duas colunas, "Item" e "Valor").

const CASO_RESCISAO = { salario: 3000, admissao: '2024-03-01', saida: '2026-12-15', dependentes: 0, recebeuPrimeiraParcela13: true }
const NOMES_TIPO = {
  sem_justa_causa: 'Sem justa causa',
  pedido: 'Pedido de demissão',
  acordo: 'Acordo (484-A)',
  justa_causa: 'Justa causa',
}
const NOMES_TIPO_FRASE = {
  sem_justa_causa: 'demissão sem justa causa',
  pedido: 'pedido de demissão',
  acordo: 'acordo entre empresa e empregado',
  justa_causa: 'demissão por justa causa',
}

export function exemploRescisao(tipo, aviso = 'indenizado') {
  const r = calcularRescisao({ ...CASO_RESCISAO, tipo, aviso })
  const linhas = [
    ...r.verbas.map((v) => [v.nome, reais(v.valor)]),
    r.multaFgts > 0 && [`Multa de ${pctNum(r.pctMulta * 100, 0)} do FGTS`, reais(r.multaFgts)],
    ...r.descontos.map((d) => [d.nome, `− ${reais(d.valor)}`]),
    ['Total líquido da rescisão', reais(r.liquido)],
    r.saqueFgts > 0 && ['FGTS liberado para saque (estimado)', reais(r.saqueFgts)],
  ].filter(Boolean)
  return {
    titulo: `Exemplo: ${NOMES_TIPO_FRASE[tipo]} com salário de ${reais(CASO_RESCISAO.salario)}`,
    intro: `Quem ganha ${reais(CASO_RESCISAO.salario)}, entrou em 01/03/2024, saiu em 15/12/2026, não tem dependentes e já recebeu a 1ª parcela do 13º${
      tipo === 'pedido' ? ' e cumpriu o aviso' : ''
    }:`,
    linhas,
    conclusao: `Resultado: ${reais(r.liquido)} líquidos${r.saqueFgts > 0 ? `, mais cerca de ${reais(r.saqueFgts)} de FGTS para sacar` : ''}${
      r.seguroDesemprego ? ' e direito a pedir o seguro-desemprego' : ''
    }.${r.saqueFgts > 0 ? ' O saldo do FGTS foi estimado em 8% ao mês; com o seu extrato o valor fica exato.' : ''}`,
    resultado: r,
  }
}

function comparativoRescisao() {
  const tipos = ['sem_justa_causa', 'acordo', 'pedido', 'justa_causa']
  const linhas = tipos.map((t) => {
    const r = calcularRescisao({ ...CASO_RESCISAO, tipo: t, aviso: t === 'pedido' ? 'trabalhado' : 'indenizado' })
    return [NOMES_TIPO[t], reais(r.liquido), r.saqueFgts > 0 ? reais(r.saqueFgts) : 'Não saca']
  })
  return {
    titulo: `Exemplo: quanto recebe quem ganha ${reais(CASO_RESCISAO.salario)} em cada tipo de saída`,
    intro: 'Mesma pessoa (entrada em 01/03/2024, saída em 15/12/2026, 1ª parcela do 13º já paga), mudando só o tipo de desligamento:',
    colunas: ['Tipo de desligamento', 'Líquido da rescisão', 'FGTS para sacar'],
    linhas,
    conclusao: 'A demissão sem justa causa paga mais porque soma o aviso prévio indenizado e a multa de 40% do FGTS. No acordo, o aviso e a multa caem pela metade.',
  }
}

function tabelaSalarioLiquido() {
  const brutos = [SALARIO_MINIMO, 2000, 2500, 3000, 4000, 5000, 6000, 7000, 8000, 10000]
  return {
    titulo: `Salário líquido em ${ANO}: tabela por faixa de salário`,
    intro: 'Sem dependentes e sem outros descontos, com a dedução mais vantajosa para o IR:',
    colunas: ['Salário bruto', 'INSS', 'IR', 'Salário líquido'],
    linhas: brutos.map((b) => {
      const r = calcularSalarioLiquido({ bruto: b })
      return [reais(b), reais(r.inss), reais(r.ir.imposto), reais(r.liquido)]
    }),
    conclusao: `Até ${reais(IRRF_MENSAL.reducao.isencaoAte)} por mês o IR é zero; o único desconto é o INSS.`,
  }
}

function exemploFerias(diasVendidos) {
  const r = calcularFerias({ salario: 3000, diasVendidos })
  const linhas = [
    [`Férias (${r.diasGozo} dias)`, reais(r.valorFerias)],
    ['1/3 constitucional', reais(r.tercoFerias)],
    r.abono > 0 && [`Abono pecuniário (${r.diasVendidos} dias vendidos)`, reais(r.abono)],
    r.abono > 0 && ['1/3 sobre o abono', reais(r.tercoAbono)],
    ['INSS', `− ${reais(r.inss)}`],
    ['Imposto de Renda', `− ${reais(r.ir.imposto)}`],
    ['Total líquido', reais(r.liquido)],
  ].filter(Boolean)
  return {
    titulo: `Exemplo: férias de quem ganha ${reais(3000)}${diasVendidos ? ' vendendo 10 dias' : ''}`,
    intro: `Salário de ${reais(3000)}, sem horas extras e sem dependentes, ${diasVendidos ? 'tirando 20 dias e vendendo 10' : 'tirando os 30 dias'}:`,
    linhas,
    conclusao: diasVendidos
      ? `Vendendo 10 dias a pessoa recebe ${reais(r.liquido)} líquidos e trabalha mais 10 dias com salário normal. O abono e o seu 1/3 não têm INSS nem IR.`
      : `Valor líquido: ${reais(r.liquido)}, pago até 2 dias antes do início das férias.`,
    resultado: r,
  }
}

function exemploDecimo() {
  const r = calcularDecimoTerceiro({ salario: 3000, meses: 12 })
  const r7 = calcularDecimoTerceiro({ salario: 3000, meses: 7 })
  return {
    titulo: `Exemplo: 13º de quem ganha ${reais(3000)}`,
    intro: 'Sem dependentes e sem médias de horas extras:',
    colunas: ['', 'Ano inteiro (12/12)', 'Entrou em junho (7/12)'],
    linhas: [
      ['13º bruto', reais(r.bruto), reais(r7.bruto)],
      ['1ª parcela (até 30/11)', reais(r.primeiraParcela), reais(r7.primeiraParcela)],
      ['INSS', `− ${reais(r.inss)}`, `− ${reais(r7.inss)}`],
      ['IR', `− ${reais(r.ir.imposto)}`, `− ${reais(r7.ir.imposto)}`],
      ['2ª parcela (até 20/12)', reais(r.segundaParcela), reais(r7.segundaParcela)],
      ['Total líquido', reais(r.liquidoTotal), reais(r7.liquidoTotal)],
    ],
    conclusao: 'A 1ª parcela é metade do 13º bruto, sem descontos. O INSS e o IR do 13º inteiro saem todos da 2ª parcela, por isso ela é menor.',
  }
}

function exemploHorasExtras() {
  const r = calcularHorasExtras({ salario: 2500, horas50: 10, diasUteis: 25, domingosFeriados: 5 })
  return {
    titulo: `Exemplo: 10 horas extras com salário de ${reais(2500)}`,
    intro: 'Jornada de 44 horas por semana (220 horas por mês), mês com 25 dias úteis e 5 domingos e feriados:',
    linhas: [
      ['Hora normal (salário ÷ 220)', reais(r.valorHora)],
      ['Hora extra a 50%', reais(r.valorHora50)],
      ['10 horas extras', reais(r.extras50)],
      ['Reflexo no DSR', reais(r.dsr)],
      ['Total a mais no mês', reais(r.total)],
    ],
    conclusao: `As 10 horas rendem ${reais(r.total)} a mais, já com o reflexo no descanso semanal. Esse valor soma ao salário e tem INSS e IR.`,
  }
}

function exemploNoturno() {
  const r = calcularHorasExtras({ salario: 2500, horasNoturnas: 7 * 22, diasUteis: 26, domingosFeriados: 4 })
  return {
    titulo: `Exemplo: adicional noturno de quem trabalha das 22h às 5h ganhando ${reais(2500)}`,
    intro: '7 horas de relógio por noite, 22 noites no mês, adicional de 20% da CLT:',
    linhas: [
      ['Hora normal (salário ÷ 220)', reais(r.valorHora)],
      ['Horas de relógio no mês', '154 h'],
      ['Horas noturnas computadas (× 60/52,5)', `${r.horasNoturnasComputadas.toLocaleString('pt-BR')} h`],
      ['Adicional noturno (20%)', reais(r.noturno)],
      ['Reflexo no DSR', reais(r.dsr)],
      ['Total a mais no mês', reais(r.total)],
    ],
    conclusao: 'Cada hora noturna dura 52 minutos e 30 segundos. Por isso 7 horas de relógio contam como 8 horas, e o adicional incide sobre as 8.',
  }
}

function tabelaSaqueAniversario() {
  const saldos = [400, 1000, 3000, 5000, 8000, 12000, 18000, 30000]
  return {
    titulo: 'Exemplo: quanto se saca no saque-aniversário por saldo',
    intro: 'Valor que sai por ano, pela tabela da Lei 13.932/2019 (alíquota sobre o saldo mais a parcela adicional):',
    colunas: ['Saldo no FGTS', 'Saque no aniversário'],
    linhas: saldos.map((s) => [reais(s), reais(calcularSaqueAniversario(s).valor)]),
    conclusao: 'Quanto maior o saldo, menor a fatia que sai. Quem opta pelo saque-aniversário e é demitido recebe a multa de 40%, mas não saca o saldo.',
  }
}

function exemploMultaFgts() {
  const r = calcularRescisao({ ...CASO_RESCISAO, tipo: 'sem_justa_causa' })
  const ra = calcularRescisao({ ...CASO_RESCISAO, tipo: 'acordo' })
  return {
    titulo: `Exemplo: multa do FGTS de quem ganha ${reais(CASO_RESCISAO.salario)}`,
    intro: 'Entrada em 01/03/2024, saída em 15/12/2026, saldo estimado com depósitos de 8% ao mês mais os depósitos da rescisão:',
    colunas: ['', 'Sem justa causa', 'Acordo'],
    linhas: [
      ['Saldo estimado do FGTS', reais(r.saldoFgtsTotal), reais(ra.saldoFgtsTotal)],
      ['Multa', `${reais(r.multaFgts)} (40%)`, `${reais(ra.multaFgts)} (20%)`],
      ['Saque do saldo', `${reais(r.saqueFgts)} (100%)`, `${reais(ra.saqueFgts)} (80%)`],
    ],
    conclusao: 'A multa é paga pela empresa e cai na conta do FGTS. Ela é calculada sobre todos os depósitos do contrato, inclusive os já sacados.',
  }
}

function exemploFinanciamento() {
  const r = calcularFinanciamento({ valorImovel: 400000, entrada: 80000, prazoMeses: 360, jurosAnual: 11.5 })
  return {
    titulo: `Exemplo: financiar ${reais(320000)} em 30 anos a 11,5% ao ano`,
    intro: `Imóvel de ${reais(400000)} com ${reais(80000)} de entrada, sem seguros e taxas:`,
    colunas: ['', 'SAC', 'Price'],
    linhas: [
      ['1ª parcela', reais(r.sac.primeira), reais(r.price.primeira)],
      ['Última parcela', reais(r.sac.ultima), reais(r.price.ultima)],
      ['Total de juros', reais(r.sac.totalJuros), reais(r.price.totalJuros)],
      ['Total pago', reais(r.sac.totalPago), reais(r.price.totalPago)],
    ],
    conclusao: `A Price começa com parcela menor, mas cobra ${reais(r.diferencaJuros)} a mais de juros no total.`,
  }
}

function exemploJuros() {
  const prazos = [12, 60, 120, 240]
  return {
    titulo: `Exemplo: ${reais(500)} por mês a 10% ao ano`,
    intro: `Começando com ${reais(1000)} e aportando ${reais(500)} todo mês, sem descontar IR:`,
    colunas: ['Prazo', 'Total investido', 'Juros ganhos', 'Saldo final'],
    linhas: prazos.map((m) => {
      const r = calcularJurosCompostos({ inicial: 1000, aporteMensal: 500, taxa: 10, meses: m })
      return [`${m / 12} ${m === 12 ? 'ano' : 'anos'}`, reais(r.investido), reais(r.juros), reais(r.montante)]
    }),
    conclusao: 'Com o tempo os juros passam a render mais que os próprios aportes. Esse é o efeito dos juros compostos.',
  }
}

function exemploInvestimentos() {
  const r = calcularInvestimentos({ valor: 10000, meses: 12 })
  return {
    titulo: `Exemplo: ${reais(10000)} por 1 ano com a Selic a ${pctNum(TAXAS.selic)}`,
    intro: `CDI de ${pctNum(TAXAS.cdi)} ao ano e TR de ${pctNum(TAXAS.tr, 4)} ao mês (${TAXAS.trData}):`,
    colunas: ['Aplicação', 'Rendimento líquido', 'Valor final'],
    linhas: [r.poupanca, r.cdb, r.tesouro].map((i) => [i.nome, reais(i.rendimentoLiquido), reais(i.valorFinal)]),
    conclusao: 'Com a Selic acima de 8,5%, a poupança fica presa em 0,5% ao mês mais TR. CDB de 100% do CDI e Tesouro Selic rendem mais mesmo pagando IR.',
  }
}

function exemploIrpf() {
  const casos = [
    { rend: 48000, retido: 0 },
    { rend: 72000, retido: 2400 },
    { rend: 120000, retido: 14000 },
  ]
  return {
    titulo: `Exemplo: IR devido na declaração de ${ANO + 1} por renda anual`,
    intro: 'Só rendimentos de salário, sem dependentes nem despesas dedutíveis (o simulador escolhe o modelo que paga menos):',
    colunas: ['Renda tributável no ano', 'IR devido', 'Alíquota efetiva'],
    linhas: casos.map((c) => {
      const r = calcularIrpfAnual({ rendimentosTributaveis: c.rend, previdenciaOficial: calcularInss(c.rend / 12).inss * 12 })
      const m = r[r.melhor]
      return [reais(c.rend), reais(r.devido), pct(m.aliquotaEfetiva)]
    }),
    conclusao: 'Para saber se paga ou restitui, compare o IR devido com o que já foi retido na fonte durante o ano (está no informe de rendimentos).',
  }
}

export function tabelaInss() {
  const linhas = INSS.faixas.map((f, i) => [
    i === 0 ? `Até ${reais(f.ate)}` : `De ${reais(INSS.faixas[i - 1].ate + 0.01)} a ${reais(f.ate)}`,
    pctNum(f.aliquota * 100, 1),
  ])
  return {
    titulo: `Tabela do INSS ${ANO} (empregado CLT, doméstico e avulso)`,
    intro: 'Cada alíquota vale só para a parte do salário que está dentro da faixa:',
    colunas: ['Salário de contribuição', 'Alíquota'],
    linhas,
    conclusao: `O desconto máximo é ${reais(calcularInss(INSS.teto).inss)}, para salários a partir de ${reais(INSS.teto)}.`,
  }
}

export function exemplosInssPorSalario() {
  const salarios = [SALARIO_MINIMO, 2500, 3000, 4000, 5000, 6000, INSS.teto]
  return {
    titulo: `Exemplo: desconto do INSS ${ANO} por salário`,
    intro: 'Desconto calculado faixa a faixa e a alíquota efetiva (o peso real sobre o salário):',
    colunas: ['Salário', 'Desconto do INSS', 'Alíquota efetiva'],
    linhas: salarios.map((s) => {
      const { inss } = calcularInss(s)
      return [reais(s), reais(inss), pct(inss / s)]
    }),
    conclusao: 'A alíquota efetiva é sempre menor que a da faixa, porque as primeiras faixas pagam menos.',
  }
}

export function tabelaIrMensal() {
  const f = IRRF_MENSAL.faixas
  return {
    titulo: `Tabela do Imposto de Renda ${ANO} (mensal)`,
    intro: 'Tabela progressiva aplicada sobre a base de cálculo (salário menos INSS, dependentes e pensão, ou menos o desconto simplificado):',
    colunas: ['Base de cálculo', 'Alíquota', 'Parcela a deduzir'],
    linhas: f.map((x, i) => [
      i === 0 ? `Até ${reais(x.ate)}` : x.ate === Infinity ? `Acima de ${reais(f[i - 1].ate)}` : `De ${reais(f[i - 1].ate + 0.01)} a ${reais(x.ate)}`,
      x.aliquota === 0 ? 'Isento' : pctNum(x.aliquota * 100, 1),
      reais(x.deduzir),
    ]),
    conclusao: `Depois da tabela entra a redução da Lei 15.270/2025: até ${reais(IRRF_MENSAL.reducao.isencaoAte)} de rendimento o imposto vira zero, e até ${reais(
      IRRF_MENSAL.reducao.parcialAte
    )} ele diminui.`,
  }
}

export function exemplosIsencao() {
  const rendas = [3000, 4500, 5000, 5500, 6000, 7000, 7350, 8000]
  return {
    titulo: 'Exemplo: IR na fonte com a isenção até R$ 5 mil',
    intro: 'Salário sem dependentes; IR pela tabela, redução da Lei 15.270 e quanto sobra a pagar:',
    colunas: ['Salário', 'IR pela tabela', 'Redução', 'IR a pagar'],
    linhas: rendas.map((v) => {
      const { inss } = calcularInss(v)
      const ir = calcularIrrfMensal({ rendimento: v, inss })
      return [reais(v), reais(ir.impostoTabela), reais(ir.reducao), reais(ir.imposto)]
    }),
    conclusao: `Acima de ${reais(IRRF_MENSAL.reducao.parcialAte)} não há mais redução e vale só a tabela.`,
  }
}

export function exemploParcelas13() {
  const salarios = [SALARIO_MINIMO, 3000, 5000, 8000]
  return {
    titulo: 'Exemplo: valor da 1ª e da 2ª parcela do 13º por salário',
    intro: 'Ano inteiro trabalhado, sem dependentes e sem médias:',
    colunas: ['Salário', '1ª parcela', '2ª parcela', 'Total líquido'],
    linhas: salarios.map((s) => {
      const r = calcularDecimoTerceiro({ salario: s })
      return [reais(s), reais(r.primeiraParcela), reais(r.segundaParcela), reais(r.liquidoTotal)]
    }),
    conclusao: 'Quem ganha mais vê a 2ª parcela encolher mais, porque o INSS e o IR do 13º inteiro saem dela.',
  }
}

export const EXEMPLOS = {
  'rescisao-trabalhista': () => [comparativoRescisao()],
  'salario-liquido': () => [tabelaSalarioLiquido()],
  ferias: () => [exemploFerias(0)],
  'decimo-terceiro': () => [exemploDecimo()],
  'horas-extras': () => [exemploHorasExtras()],
  'saque-aniversario-fgts': () => [tabelaSaqueAniversario()],
  'financiamento-sac-price': () => [exemploFinanciamento()],
  'juros-compostos': () => [exemploJuros()],
  'rendimento-poupanca-cdb-tesouro': () => [exemploInvestimentos()],
  'imposto-de-renda': () => [exemploIrpf()],
}

export { exemploFerias, exemploNoturno, exemploMultaFgts }

// Resposta curta, no topo de cada página, para quem só quer a resposta (e para o Google e as
// ferramentas de IA, que costumam citar o trecho que responde direto à pergunta).
export function respostaDe(slug) {
  const liq = (b) => reais(calcularSalarioLiquido({ bruto: b }).liquido)
  switch (slug) {
    case 'rescisao-trabalhista': {
      const r = calcularRescisao({ ...CASO_RESCISAO, tipo: 'sem_justa_causa' })
      return `Na demissão sem justa causa você recebe saldo de salário, aviso prévio, 13º e férias proporcionais com 1/3, multa de 40% do FGTS e saca todo o FGTS. No pedido de demissão não há multa nem saque; no acordo, metade do aviso e multa de 20%; na justa causa, só o saldo de salário e as férias vencidas. Exemplo: com salário de ${reais(3000)} e quase 3 anos de casa, a demissão sem justa causa rende ${reais(r.liquido)} líquidos, mais o FGTS.`
    }
    case 'salario-liquido':
      return `Em ${ANO}, um salário bruto de ${reais(3000)} fica em ${liq(3000)} líquidos, ${reais(5000)} fica em ${liq(5000)} e ${reais(8000)} fica em ${liq(8000)} (sem dependentes). Até ${reais(IRRF_MENSAL.reducao.isencaoAte)} por mês não há Imposto de Renda: só o INSS, de 7,5% a 14% por faixa.`
    case 'ferias': {
      const r = calcularFerias({ salario: 3000 })
      return `Férias de 30 dias pagam o salário mais 1/3. Quem ganha ${reais(3000)} recebe ${reais(r.bruto)} brutos e ${reais(r.liquido)} líquidos. Vendendo 10 dias, o abono vem com o próprio 1/3 e sem INSS nem IR. O pagamento sai até 2 dias antes do início das férias.`
    }
    case 'decimo-terceiro': {
      const r = calcularDecimoTerceiro({ salario: 3000 })
      return `O 13º é 1/12 do salário por mês trabalhado no ano. A 1ª parcela, até 30 de novembro, é metade do valor sem descontos; a 2ª, até 20 de dezembro, já vem com INSS e IR. Com salário de ${reais(3000)} e o ano inteiro: ${reais(r.primeiraParcela)} na 1ª e ${reais(r.segundaParcela)} na 2ª parcela.`
    }
    case 'horas-extras': {
      const r = calcularHorasExtras({ salario: 2500, horas50: 1 })
      return `A hora extra vale no mínimo 50% a mais que a hora normal (100% em domingos e feriados, quando não compensados). A hora normal é o salário dividido por 220 para quem faz 44 horas por semana. Com salário de ${reais(2500)}, cada hora extra a 50% vale ${reais(r.valorHora50)}, mais o reflexo no DSR.`
    }
    case 'saque-aniversario-fgts':
      return `No saque-aniversário você retira, todo ano no mês do seu aniversário, uma parte do saldo do FGTS: de 50% (saldo até ${reais(500)}) a 5% mais parcela adicional (saldo acima de ${reais(20000)}). Com ${reais(5000)} na conta o saque é de ${reais(calcularSaqueAniversario(5000).valor)}. Quem opta e é demitido não saca o saldo, só a multa de 40%.`
    case 'financiamento-sac-price': {
      const r = calcularFinanciamento({ valorImovel: 400000, entrada: 80000, prazoMeses: 360, jurosAnual: 11.5 })
      return `No SAC a parcela começa maior e cai todo mês; na Price ela é fixa. A Price custa mais juros no total. Financiando ${reais(320000)} em 30 anos a 11,5% ao ano, a 1ª parcela é ${reais(r.sac.primeira)} no SAC e ${reais(r.price.primeira)} na Price, mas a Price paga ${reais(r.diferencaJuros)} a mais de juros.`
    }
    case 'juros-compostos': {
      const r = calcularJurosCompostos({ inicial: 1000, aporteMensal: 500, taxa: 10, meses: 120 })
      return `Nos juros compostos os juros de cada mês passam a render juros também. Começando com ${reais(1000)} e guardando ${reais(500)} por mês a 10% ao ano, em 10 anos você investe ${reais(r.investido)} e chega a ${reais(r.montante)} (antes de impostos).`
    }
    case 'rendimento-poupanca-cdb-tesouro': {
      const r = calcularInvestimentos({ valor: 10000, meses: 12 })
      return `Com a Selic a ${pctNum(TAXAS.selic)} ao ano, ${reais(10000)} por 12 meses rendem cerca de ${reais(r.poupanca.rendimentoLiquido)} na poupança, ${reais(
        r.cdb.rendimentoLiquido
      )} num CDB de 100% do CDI e ${reais(r.tesouro.rendimentoLiquido)} no Tesouro Selic, já descontado o IR. A poupança é isenta de IR, mas rende menos.`
    }
    case 'imposto-de-renda':
      return `Na declaração de ${ANO + 1} (ano-base ${ANO}), quem teve até R$ 60 mil de rendimentos tributáveis no ano fica sem imposto, pela Lei 15.270/2025, e entre R$ 60 mil e R$ 88,2 mil o imposto é reduzido. Você restitui quando o IR retido na fonte durante o ano passou do imposto devido.`
    default:
      return ''
  }
}
