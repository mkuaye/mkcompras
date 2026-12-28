// Textos de cada página de simulador (título, descrição para o Google, explicação e perguntas).
// Este arquivo é lido no navegador e também no build (scripts/gerar-simuladores.mjs),
// que gera um HTML estático por página para o Google ler sem precisar rodar JavaScript.
import { ANO, ATUALIZADO_EM, INSS, IRRF_MENSAL, IRPF_ANUAL, SALARIO_MINIMO, TAXAS } from './tabelas.js'
import { reais, pctNum } from './formato.js'

const faixasInss = INSS.faixas
  .map((f, i) => `${i === 0 ? 'até' : `de ${reais(INSS.faixas[i - 1].ate + 0.01)} até`} ${reais(f.ate)}: ${pctNum(f.aliquota * 100, 1)}`)
  .join('; ')

export const SITE = {
  nome: 'MKcompras Simuladores',
  url: 'https://mkcompras.com.br',
  aviso:
    'Os resultados são estimativas para orientação e não substituem o cálculo oficial da empresa, do banco, do contador ou da Receita Federal. Convenções coletivas, faltas, médias e outras verbas podem mudar os valores.',
}

export const SIMULADORES = [
  {
    slug: 'rescisao-trabalhista',
    nome: 'Rescisão trabalhista',
    titulo: `Calculadora de rescisão trabalhista ${ANO}`,
    tituloSeo: `Calculadora de Rescisão Trabalhista ${ANO}: quanto vou receber`,
    descricao:
      'Calcule quanto recebe ao sair do emprego: saldo de salário, aviso prévio, 13º e férias proporcionais, multa de 40% do FGTS e descontos. Demissão sem justa causa, pedido de demissão, acordo e justa causa.',
    resumo: 'Quanto você recebe ao sair, por tipo de demissão.',
    grupo: 'trabalho',
    intro:
      'Informe o salário, as datas de entrada e saída e o tipo de desligamento. A calculadora soma as verbas que a CLT manda pagar em cada caso, tira o INSS e o IR e mostra quanto do FGTS pode ser sacado.',
    secoes: [
      {
        titulo: 'O que entra na rescisão em cada tipo de desligamento',
        lista: [
          'Demissão sem justa causa: saldo de salário, aviso prévio (trabalhado ou indenizado), 13º proporcional, férias vencidas e proporcionais com 1/3, multa de 40% do FGTS, saque do FGTS e seguro-desemprego.',
          'Pedido de demissão: saldo de salário, 13º proporcional e férias vencidas e proporcionais com 1/3. Não há multa nem saque do FGTS. Se o aviso não for cumprido, a empresa pode descontar um salário.',
          'Acordo entre empresa e empregado (art. 484-A da CLT): metade do aviso indenizado, multa de 20% do FGTS e saque de 80% do saldo, sem seguro-desemprego.',
          'Justa causa: só saldo de salário e férias vencidas com 1/3.',
        ],
      },
      {
        titulo: 'Como o aviso prévio é contado',
        paragrafos: [
          'O aviso prévio é de 30 dias, mais 3 dias por ano completo de trabalho na mesma empresa, até o máximo de 90 dias (Lei 12.506/2011). Quando é indenizado, esses dias contam como tempo de serviço: por isso a calculadora projeta a data de saída e pode somar mais um avo de 13º e de férias.',
          'Cada mês com 15 dias ou mais de trabalho vale 1/12 (um avo) de 13º e de férias.',
        ],
      },
      {
        titulo: 'Descontos e FGTS',
        paragrafos: [
          'Há INSS e IR sobre o saldo de salário e, separadamente, sobre o 13º. Aviso prévio indenizado e férias indenizadas com 1/3 não têm esses descontos.',
          'A multa do FGTS é calculada sobre todos os depósitos do contrato. Se você não informar o saldo, a calculadora estima 8% do salário por mês trabalhado, sem a correção da conta; o valor exato aparece no extrato do FGTS no app do FGTS.',
        ],
      },
    ],
    faq: [
      {
        p: 'Quanto tempo a empresa tem para pagar a rescisão?',
        r: 'Até 10 dias corridos depois do fim do contrato, em qualquer tipo de desligamento (art. 477, § 6º, da CLT). O atraso gera multa de um salário a favor do empregado.',
      },
      {
        p: 'Quem pede demissão recebe férias proporcionais?',
        r: 'Sim. Mesmo com menos de um ano de empresa, quem pede demissão recebe as férias proporcionais com 1/3 e o 13º proporcional.',
      },
      {
        p: 'Quem optou pelo saque-aniversário pode sacar o FGTS na demissão?',
        r: 'Recebe a multa de 40%, mas não saca o saldo da conta: ele fica bloqueado enquanto durar a opção. Veja a calculadora do saque-aniversário.',
      },
      {
        p: 'Férias vencidas são pagas em dobro?',
        r: 'Quando a empresa deixa passar o prazo de concessão (12 meses depois do período aquisitivo), as férias são devidas em dobro. A calculadora mostra o valor simples; se for o seu caso, o valor dessas férias dobra.',
      },
    ],
    fontes: ['clt', 'avisoProporcional', 'fgts', 'inss', 'ir'],
    relacionados: ['saque-aniversario-fgts', 'ferias', 'decimo-terceiro'],
  },
  {
    slug: 'salario-liquido',
    nome: 'Salário líquido',
    titulo: `Calculadora de salário líquido ${ANO}`,
    tituloSeo: `Salário Líquido ${ANO}: calcule o desconto de INSS e IR`,
    descricao: `Do salário bruto ao líquido com as tabelas de ${ANO}: INSS progressivo, IR com a nova isenção até R$ 5 mil (Lei 15.270), dependentes e outros descontos.`,
    resumo: 'Do bruto ao líquido, com INSS e IR.',
    grupo: 'trabalho',
    intro: `Digite o salário bruto e veja quanto sai de INSS e de Imposto de Renda pelas tabelas de ${ANO}, já com a redução que zera o IR de quem ganha até R$ 5.000 por mês.`,
    secoes: [
      {
        titulo: `Tabela do INSS ${ANO}`,
        paragrafos: [
          `O INSS é progressivo: cada alíquota vale só para a parte do salário dentro da faixa. Faixas de ${ANO}: ${faixasInss}. Acima de ${reais(INSS.teto)} o desconto para no teto.`,
        ],
      },
      {
        titulo: `Imposto de Renda em ${ANO}: isenção até R$ 5 mil`,
        paragrafos: [
          `A tabela progressiva mensal continua a mesma (isento até ${reais(IRRF_MENSAL.faixas[0].ate)} de base), mas a Lei 15.270/2025 criou uma redução: quem recebe até ${reais(IRRF_MENSAL.reducao.isencaoAte)} por mês fica com IR zero, e de ${reais(5000.01)} a ${reais(IRRF_MENSAL.reducao.parcialAte)} o imposto cai de forma gradual.`,
          `Antes da tabela, a base de cálculo desconta o INSS, ${reais(IRRF_MENSAL.dependente)} por dependente e a pensão alimentícia, ou o desconto simplificado de ${reais(IRRF_MENSAL.descontoSimplificado)}, o que for melhor para você. A calculadora escolhe sozinha.`,
        ],
      },
    ],
    faq: [
      {
        p: 'Quem ganha R$ 5 mil ainda paga Imposto de Renda?',
        r: `Não na fonte. Desde janeiro de ${ANO}, a redução da Lei 15.270/2025 zera o IR de quem tem rendimento tributável de até R$ 5.000 por mês. Quem ganha até R$ 7.350 paga menos que antes.`,
      },
      {
        p: 'O FGTS é descontado do salário?',
        r: 'Não. Os 8% do FGTS são pagos pela empresa, além do salário. A calculadora mostra esse depósito só como informação.',
      },
      {
        p: 'Vale-transporte e plano de saúde entram no cálculo?',
        r: 'Use o campo "Outros descontos". O vale-transporte pode ser descontado em até 6% do salário básico.',
      },
    ],
    fontes: ['inss', 'ir', 'lei9250'],
    relacionados: ['imposto-de-renda', 'decimo-terceiro', 'horas-extras'],
  },
  {
    slug: 'ferias',
    nome: 'Férias',
    titulo: `Calculadora de férias ${ANO}`,
    tituloSeo: `Calculadora de Férias ${ANO}: valor com 1/3 e venda de 10 dias`,
    descricao:
      'Calcule o valor das férias com o terço constitucional, a opção de vender 10 dias (abono pecuniário) e os descontos de INSS e IR.',
    resumo: 'Valor com o terço e a opção de vender 10 dias.',
    grupo: 'trabalho',
    intro:
      'Informe o salário e quantos dias vai vender, se for o caso. A calculadora soma o terço constitucional, separa o abono (que não tem desconto) e tira INSS e IR das férias tiradas.',
    secoes: [
      {
        titulo: 'Como as férias são calculadas',
        paragrafos: [
          'Cada dia de férias vale o salário dividido por 30. Sobre esse valor entra o adicional de 1/3 garantido pela Constituição. Médias de horas extras, adicional noturno e comissões dos últimos meses também entram na base.',
          'Você pode vender até 1/3 dos dias (10 de 30). Esse abono pecuniário recebe também o seu 1/3 e não tem desconto de INSS nem de IR.',
        ],
      },
      {
        titulo: 'Quando a empresa paga',
        paragrafos: [
          'O pagamento das férias e do 1/3 deve ser feito até 2 dias antes do início do descanso (art. 145 da CLT). O pedido de abono tem de ser feito até 15 dias antes do fim do período aquisitivo.',
        ],
      },
    ],
    faq: [
      {
        p: 'Vale a pena vender 10 dias de férias?',
        r: 'Em dinheiro, quase sempre rende mais no mês, porque o abono e o seu terço não têm INSS nem IR. A troca é ter 20 dias de descanso em vez de 30.',
      },
      {
        p: 'Tem IR sobre as férias?',
        r: `Sobre as férias tiradas e o 1/3, sim, calculado à parte do salário do mês. Com a redução de ${ANO}, quem recebe até R$ 5 mil de férias + 1/3 fica isento.`,
      },
      {
        p: 'Posso dividir as férias?',
        r: 'Sim, em até 3 períodos, desde que um tenha pelo menos 14 dias e os outros pelo menos 5 dias cada (art. 134 da CLT).',
      },
    ],
    fontes: ['clt', 'inss', 'ir'],
    relacionados: ['salario-liquido', 'rescisao-trabalhista', 'decimo-terceiro'],
  },
  {
    slug: 'decimo-terceiro',
    nome: '13º salário',
    titulo: `Calculadora de 13º salário ${ANO}`,
    tituloSeo: `Calculadora do 13º Salário ${ANO}: 1ª e 2ª parcela`,
    descricao:
      'Calcule a primeira e a segunda parcela do 13º salário, proporcional aos meses trabalhados, com desconto de INSS e IR pelas tabelas de 2026.',
    resumo: 'Primeira e segunda parcela.',
    grupo: 'trabalho',
    intro:
      'Informe o salário e quantos meses trabalhou no ano. Você vê a primeira parcela, que vem sem descontos, e a segunda, que traz o INSS e o IR do 13º inteiro.',
    secoes: [
      {
        titulo: 'Como funciona o 13º',
        paragrafos: [
          'O 13º vale 1/12 do salário por mês trabalhado no ano; mês com 15 dias ou mais de trabalho conta inteiro. Médias de horas extras e comissões entram na conta.',
          'A primeira parcela é paga até 30 de novembro e corresponde à metade do valor, sem descontos. A segunda é paga até 20 de dezembro e desconta o INSS e o IR calculados sobre o 13º inteiro, além da primeira parcela já paga.',
        ],
      },
      {
        titulo: 'IR do 13º',
        paragrafos: [
          `O IR do 13º é calculado separado do salário (tributação exclusiva na fonte). A redução da Lei 15.270/2025 também vale para ele: 13º de até R$ 5.000 fica sem IR em ${ANO}.`,
        ],
      },
    ],
    faq: [
      {
        p: 'Quem foi demitido recebe 13º?',
        r: 'Recebe o proporcional na rescisão, exceto na demissão por justa causa.',
      },
      {
        p: 'Posso receber a primeira parcela nas férias?',
        r: 'Sim, se pedir em janeiro. A primeira parcela é paga junto com as férias.',
      },
    ],
    fontes: ['decimo', 'inss', 'ir'],
    relacionados: ['salario-liquido', 'ferias', 'rescisao-trabalhista'],
  },
  {
    slug: 'horas-extras',
    nome: 'Horas extras e adicional noturno',
    titulo: 'Calculadora de horas extras e adicional noturno',
    tituloSeo: 'Calculadora de Horas Extras e Adicional Noturno (50%, 100% e DSR)',
    descricao:
      'Calcule o valor da hora extra de 50% e de 100%, o adicional noturno com a hora reduzida de 52min30s e o reflexo no DSR.',
    resumo: 'Valor por hora com os percentuais.',
    grupo: 'trabalho',
    intro:
      'Informe o salário, a jornada e as horas feitas no mês. A calculadora mostra o valor da hora normal, das horas extras, do adicional noturno e do reflexo no descanso semanal remunerado (DSR).',
    secoes: [
      {
        titulo: 'Valor da hora e percentuais',
        paragrafos: [
          'A hora normal é o salário dividido pela jornada mensal: 220 horas para quem trabalha 44 horas por semana, 200 para 40 horas, 180 para 36 horas.',
          'A hora extra vale no mínimo 50% a mais (Constituição, art. 7º, XVI). Em domingos e feriados não compensados, o costume e muitas convenções pagam 100%. Confira a convenção da sua categoria, que pode ter percentuais maiores.',
        ],
      },
      {
        titulo: 'Adicional noturno',
        paragrafos: [
          'Para o trabalhador urbano, o trabalho entre 22h e 5h tem adicional de pelo menos 20%, e a hora noturna dura 52 minutos e 30 segundos (art. 73 da CLT). Por isso 7 horas de relógio à noite contam como 8 horas.',
        ],
      },
      {
        titulo: 'Reflexo no DSR',
        paragrafos: [
          'Horas extras e adicional noturno habituais aumentam o valor do descanso semanal: divide-se o total pelos dias úteis do mês e multiplica-se pelos domingos e feriados.',
        ],
      },
    ],
    faq: [
      {
        p: 'Qual o limite de horas extras por dia?',
        r: 'Até 2 horas extras por dia, como regra geral (art. 59 da CLT).',
      },
      {
        p: 'Hora extra tem desconto de INSS e IR?',
        r: 'Sim. Ela soma ao salário do mês e entra na base dos dois descontos. Use a calculadora de salário líquido com o total.',
      },
    ],
    fontes: ['clt', 'dsr'],
    relacionados: ['salario-liquido', 'ferias', 'decimo-terceiro'],
  },
  {
    slug: 'saque-aniversario-fgts',
    nome: 'Saque-aniversário do FGTS',
    titulo: 'Calculadora do saque-aniversário do FGTS',
    tituloSeo: 'Saque-Aniversário FGTS: quanto posso sacar pela tabela',
    descricao:
      'Veja quanto pode sacar no saque-aniversário do FGTS pela faixa de saldo: alíquota e parcela adicional da tabela oficial, e o que muda se for demitido.',
    resumo: 'Quanto pode sacar pela faixa de saldo.',
    grupo: 'trabalho',
    intro:
      'Digite o saldo total das suas contas do FGTS. A calculadora aplica a faixa da tabela da lei e mostra quanto você pode sacar no mês do seu aniversário.',
    secoes: [
      {
        titulo: 'Tabela do saque-aniversário',
        lista: [
          'Até R$ 500: 50% do saldo',
          'De R$ 500,01 a R$ 1.000: 40% + R$ 50',
          'De R$ 1.000,01 a R$ 5.000: 30% + R$ 150',
          'De R$ 5.000,01 a R$ 10.000: 20% + R$ 650',
          'De R$ 10.000,01 a R$ 15.000: 15% + R$ 1.150',
          'De R$ 15.000,01 a R$ 20.000: 10% + R$ 1.900',
          'Acima de R$ 20.000: 5% + R$ 2.900',
        ],
      },
      {
        titulo: 'O que você perde ao aderir',
        paragrafos: [
          'Quem escolhe o saque-aniversário e é demitido sem justa causa recebe a multa de 40%, mas não saca o saldo da conta. Para voltar ao saque-rescisão, é preciso pedir a troca no app do FGTS e esperar 2 anos.',
        ],
      },
    ],
    faq: [
      {
        p: 'Quando posso sacar?',
        r: 'A partir do primeiro dia do mês do seu aniversário, por até 90 dias.',
      },
      {
        p: 'O saldo considerado é de uma conta ou de todas?',
        r: 'A faixa vale para cada conta do FGTS; se você tem várias, o valor é calculado conta a conta. Com uma conta só, basta o saldo dela.',
      },
    ],
    fontes: ['fgtsSaque', 'fgts'],
    relacionados: ['rescisao-trabalhista', 'salario-liquido', 'juros-compostos'],
  },
  {
    slug: 'financiamento-sac-price',
    nome: 'Financiamento SAC x Price',
    titulo: 'Simulador de financiamento imobiliário: SAC x Price',
    tituloSeo: 'Simulador de Financiamento Imobiliário: SAC x Price lado a lado',
    descricao:
      'Compare as parcelas do financiamento imobiliário pela tabela SAC e pela Price: primeira e última parcela, total de juros e evolução do saldo devedor.',
    resumo: 'Parcelas pela SAC e pela Price lado a lado.',
    grupo: 'financas',
    intro:
      'Informe o valor do imóvel, a entrada, o prazo e a taxa de juros ao ano. Veja quanto paga em cada sistema e quanto de juros sobra no fim.',
    secoes: [
      {
        titulo: 'Diferença entre SAC e Price',
        paragrafos: [
          'Na SAC (Sistema de Amortização Constante), você amortiza o mesmo valor todo mês; como os juros incidem sobre um saldo que cai, a parcela começa mais alta e diminui. No total, paga menos juros.',
          'Na Price, a parcela é fixa do começo ao fim. No início ela é quase toda juros, por isso o saldo cai devagar e o total de juros é maior.',
        ],
      },
      {
        titulo: 'O que a simulação não inclui',
        paragrafos: [
          'Bancos somam seguros obrigatórios (morte e invalidez, danos ao imóvel), taxa de administração e, em muitos contratos, a correção do saldo pela TR. Esses itens aumentam a parcela real; peça o Custo Efetivo Total (CET) ao banco.',
        ],
      },
    ],
    faq: [
      {
        p: 'Qual sistema é melhor?',
        r: 'A SAC custa menos no total e reduz a parcela com o tempo. A Price tem parcela inicial menor, o que ajuda quando a renda está no limite da aprovação.',
      },
      {
        p: 'Qual a parcela máxima que o banco aprova?',
        r: 'A maioria dos bancos limita a primeira parcela a cerca de 30% da renda bruta familiar.',
      },
    ],
    fontes: [],
    relacionados: ['juros-compostos', 'rendimento-poupanca-cdb-tesouro', 'salario-liquido'],
  },
  {
    slug: 'juros-compostos',
    nome: 'Juros compostos',
    titulo: 'Calculadora de juros compostos com aporte mensal',
    tituloSeo: 'Calculadora de Juros Compostos com Aporte Mensal',
    descricao:
      'Veja quanto um valor inicial e um aporte mensal viram em X anos com juros compostos, com a evolução ano a ano do total investido e dos juros.',
    resumo: 'Quanto um aporte mensal vira em X anos.',
    grupo: 'financas',
    intro:
      'Informe o valor inicial, quanto vai guardar por mês, a taxa de juros e o prazo. A calculadora mostra o montante final e quanto dele é juros.',
    secoes: [
      {
        titulo: 'A fórmula',
        paragrafos: [
          'Montante = inicial × (1 + i)ⁿ + aporte × [(1 + i)ⁿ − 1] ÷ i, em que i é a taxa ao mês e n o número de meses. A calculadora considera o aporte no fim de cada mês.',
          'Para converter uma taxa anual em mensal, usa-se (1 + taxa anual)^(1/12) − 1. Por isso 12% ao ano equivalem a cerca de 0,95% ao mês, e não 1%.',
        ],
      },
      {
        titulo: 'Juros reais e impostos',
        paragrafos: [
          'O resultado é bruto: não desconta IR nem inflação. Para comparar investimentos reais com IR, use o simulador de poupança, CDB e Tesouro Selic.',
        ],
      },
    ],
    faq: [
      {
        p: 'Quanto preciso guardar para juntar R$ 100 mil?',
        r: 'Depende da taxa e do prazo. Teste valores de aporte na calculadora até o montante chegar ao objetivo.',
      },
    ],
    fontes: [],
    relacionados: ['rendimento-poupanca-cdb-tesouro', 'financiamento-sac-price', 'imposto-de-renda'],
  },
  {
    slug: 'rendimento-poupanca-cdb-tesouro',
    nome: 'Poupança x CDB x Tesouro Selic',
    titulo: 'Simulador de rendimento: poupança x CDB x Tesouro Selic',
    tituloSeo: 'Quanto Rende: Poupança x CDB x Tesouro Selic com IR',
    descricao: `Compare o rendimento líquido da poupança, do CDB e do Tesouro Selic com a Selic de ${pctNum(TAXAS.selic)}, já com o Imposto de Renda e a taxa de custódia.`,
    resumo: 'Poupança, CDB e Tesouro Selic comparados, com IR.',
    grupo: 'financas',
    intro: `Informe quanto quer investir e por quanto tempo. A comparação usa a Selic de ${pctNum(TAXAS.selic)} ao ano (Copom, ${TAXAS.selicData}), o CDI e a TR, e você pode mudar as taxas.`,
    secoes: [
      {
        titulo: 'Como cada um rende',
        lista: [
          `Poupança: com a Selic acima de ${pctNum(TAXAS.poupancaSelicCorte)} ao ano, rende 0,5% ao mês + TR. Abaixo disso, 70% da Selic + TR. É isenta de IR e rende por mês completo.`,
          'CDB pós-fixado: rende um percentual do CDI, que fica perto da Selic. Tem IR pela tabela regressiva.',
          'Tesouro Selic: acompanha a Selic. Tem IR pela tabela regressiva e taxa de custódia da B3 de 0,20% ao ano sobre o que passar de R$ 10 mil.',
        ],
      },
      {
        titulo: 'Tabela regressiva do IR',
        lista: ['Até 180 dias: 22,5%', 'De 181 a 360 dias: 20%', 'De 361 a 720 dias: 17,5%', 'Acima de 720 dias: 15%'],
      },
    ],
    faq: [
      {
        p: 'CDB tem garantia?',
        r: 'Sim, o FGC garante até R$ 250 mil por CPF por instituição. O Tesouro Selic é garantido pelo Tesouro Nacional.',
      },
      {
        p: 'E o IOF?',
        r: 'Só existe em resgates antes de 30 dias. A simulação começa em 1 mês, então não há IOF.',
      },
    ],
    fontes: ['selic', 'tr', 'poupanca', 'irRendaFixa'],
    relacionados: ['juros-compostos', 'imposto-de-renda', 'financiamento-sac-price'],
  },
  {
    slug: 'imposto-de-renda',
    nome: 'Imposto de Renda',
    titulo: `Simulador de Imposto de Renda ${ANO + 1} (ano-base ${ANO})`,
    tituloSeo: `Simulador IR ${ANO + 1}: quanto vou pagar ou restituir`,
    descricao: `Estime se vai pagar ou receber restituição na declaração de ${ANO + 1}, com a nova isenção até R$ 60 mil por ano, e compare o modelo completo com o simplificado.`,
    resumo: 'Quanto paga ou restitui pela tabela do ano.',
    grupo: 'financas',
    intro: `Informe os rendimentos tributáveis de ${ANO}, o IR que já foi retido e as suas deduções. A calculadora compara a declaração completa com a simplificada e mostra o saldo a pagar ou a restituir.`,
    secoes: [
      {
        titulo: `O que muda na declaração de ${ANO + 1}`,
        paragrafos: [
          `A Lei 15.270/2025 vale também na declaração anual: quem teve até ${reais(IRPF_ANUAL.reducao.isencaoAte)} de rendimentos tributáveis em ${ANO} fica sem imposto, e de R$ 60 mil a ${reais(IRPF_ANUAL.reducao.parcialAte)} o imposto cai de forma gradual.`,
          `A tabela anual usada é a tabela mensal × 12: isento até ${reais(IRPF_ANUAL.faixas[0].ate)} de base, com alíquotas de 7,5% a 27,5%.`,
        ],
      },
      {
        titulo: 'Completa ou simplificada',
        paragrafos: [
          `A simplificada troca todas as deduções por 20% dos rendimentos, até ${reais(IRPF_ANUAL.descontoSimplificadoLimite)}. A completa soma INSS, ${reais(IRPF_ANUAL.dependente)} por dependente, saúde sem limite, educação até ${reais(IRPF_ANUAL.limiteEducacaoPorPessoa)} por pessoa, pensão e PGBL até 12% da renda. Vale a que der menos imposto.`,
        ],
      },
    ],
    faq: [
      {
        p: 'Quem é obrigado a declarar?',
        r: `As regras de obrigatoriedade da declaração de ${ANO + 1} saem no início do ano. Mesmo quem não é obrigado pode declarar para receber restituição de IR retido.`,
      },
      {
        p: 'E quem ganha mais de R$ 600 mil por ano?',
        r: 'A mesma lei criou um imposto mínimo para rendas altas, que esta calculadora não inclui.',
      },
    ],
    fontes: ['ir', 'lei9250'],
    relacionados: ['salario-liquido', 'rendimento-poupanca-cdb-tesouro', 'decimo-terceiro'],
  },
]

export const porSlug = Object.fromEntries(SIMULADORES.map((s) => [s.slug, s]))

export const HUB = {
  titulo: 'Simuladores de dinheiro e trabalho',
  tituloSeo: `Simuladores e Calculadoras Trabalhistas e Financeiras ${ANO}`,
  descricao: `Calculadoras grátis de rescisão, salário líquido, férias, 13º, horas extras, FGTS, financiamento, juros compostos, investimentos e Imposto de Renda, com as tabelas de ${ANO}.`,
  intro: `Calculadoras grátis com as regras de ${ANO}: salário mínimo de ${reais(SALARIO_MINIMO)}, INSS com teto de ${reais(INSS.teto)}, IR com isenção até R$ 5 mil e Selic de ${pctNum(TAXAS.selic)}. Tabelas atualizadas em ${ATUALIZADO_EM}.`,
}
