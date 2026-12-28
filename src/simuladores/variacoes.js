// Páginas de casos específicos ("variações") de alguns simuladores. Cada uma responde a uma busca
// diferente (ex.: "rescisão pedido de demissão"), abre a calculadora do simulador "pai" já preenchida
// para aquele caso e traz explicação e exemplo próprios. São poucas de propósito: o Google pune
// páginas em massa que só trocam palavras, então só entra aqui caso com regra ou resposta diferente.
// Usado no build (scripts/gerar-simuladores.mjs).
import { ANO, INSS, IRRF_MENSAL, SALARIO_MINIMO } from './tabelas.js'
import { reais } from './formato.js'
import { calcularInss } from './calc/impostos.js'
import {
  exemploRescisao,
  exemploFerias,
  exemploNoturno,
  exemploMultaFgts,
  tabelaInss,
  exemplosInssPorSalario,
  tabelaIrMensal,
  exemplosIsencao,
} from './exemplos.js'

const SEGURO =
  'O seguro-desemprego exige, na 1ª vez, 12 meses de trabalho nos últimos 18; na 2ª, 9 meses nos últimos 12; da 3ª em diante, 6 meses seguidos (Lei 7.998/1990, com a Lei 13.134/2015).'

export const VARIACOES = [
  {
    slug: 'rescisao-sem-justa-causa',
    pai: 'rescisao-trabalhista',
    nome: 'Rescisão sem justa causa',
    titulo: `Cálculo de rescisão sem justa causa ${ANO}`,
    tituloSeo: `Rescisão sem Justa Causa ${ANO}: calcule seus direitos`,
    descricao:
      'Quanto recebe quem é demitido sem justa causa: saldo de salário, aviso prévio proporcional, 13º e férias com 1/3, multa de 40% do FGTS, saque do FGTS e seguro-desemprego.',
    resumo: 'Todos os direitos de quem é mandado embora.',
    resposta:
      'Quem é demitido sem justa causa recebe saldo de salário, aviso prévio (30 dias mais 3 por ano de casa), 13º e férias proporcionais com 1/3, férias vencidas, multa de 40% sobre o FGTS, saca todo o FGTS e pode pedir o seguro-desemprego. A empresa tem 10 dias para pagar.',
    preset: { tipo: 'sem_justa_causa', aviso: 'indenizado' },
    exemplos: () => [exemploRescisao('sem_justa_causa')],
    secoes: [
      {
        titulo: 'Direitos na demissão sem justa causa',
        lista: [
          'Saldo de salário: os dias trabalhados no mês da saída.',
          'Aviso prévio: 30 dias mais 3 dias por ano completo, até 90 dias. Pode ser trabalhado (com 2 horas a menos por dia ou 7 dias corridos de folga, art. 488 da CLT) ou indenizado.',
          '13º proporcional e férias proporcionais com 1/3, contando também os dias do aviso indenizado.',
          'Férias vencidas com 1/3, se houver período completo não tirado.',
          'Multa de 40% sobre todos os depósitos do FGTS do contrato, paga pela empresa na conta do FGTS.',
          'Saque de todo o saldo do FGTS, a menos que você tenha optado pelo saque-aniversário.',
          'Seguro-desemprego, se cumprir o tempo mínimo de trabalho.',
        ],
      },
      {
        titulo: 'Seguro-desemprego',
        paragrafos: [SEGURO, 'O pedido é feito pelo app Carteira de Trabalho Digital ou pelo gov.br, de 7 a 120 dias depois da demissão.'],
      },
    ],
    faq: [
      {
        p: 'Aviso prévio indenizado conta para 13º e férias?',
        r: 'Sim. Os dias do aviso indenizado contam como tempo de serviço, então a data de saída é projetada para frente e pode render mais 1/12 de 13º e de férias.',
      },
      {
        p: 'A multa de 40% do FGTS vem junto com a rescisão?',
        r: 'A empresa deposita a multa na conta do FGTS, no mesmo prazo de 10 dias da rescisão. Você saca o saldo e a multa pelo app FGTS.',
      },
      {
        p: 'Quem está no saque-aniversário recebe o quê?',
        r: 'Recebe a multa de 40% normalmente, mas o saldo da conta fica bloqueado. Veja a calculadora do saque-aniversário.',
      },
    ],
    fontes: ['clt', 'avisoProporcional', 'fgts', 'seguro'],
    relacionados: ['multa-fgts-40', 'rescisao-acordo-484-a', 'saque-aniversario-fgts'],
  },
  {
    slug: 'rescisao-pedido-de-demissao',
    pai: 'rescisao-trabalhista',
    nome: 'Rescisão por pedido de demissão',
    titulo: `Cálculo de rescisão por pedido de demissão ${ANO}`,
    tituloSeo: `Pedido de Demissão ${ANO}: quanto vou receber (calculadora)`,
    descricao:
      'Calcule a rescisão de quem pede demissão: saldo de salário, 13º e férias proporcionais com 1/3. Veja o que acontece com o aviso prévio, o FGTS e o seguro-desemprego.',
    resumo: 'Quanto recebe quem pede para sair.',
    resposta:
      'Quem pede demissão recebe saldo de salário, 13º proporcional, férias vencidas e proporcionais com 1/3. Não recebe multa do FGTS, não saca o FGTS e não tem seguro-desemprego. Se não cumprir os 30 dias de aviso, a empresa pode descontar um salário.',
    preset: { tipo: 'pedido', aviso: 'trabalhado' },
    exemplos: () => [exemploRescisao('pedido', 'trabalhado')],
    secoes: [
      {
        titulo: 'O que você recebe e o que perde',
        lista: [
          'Recebe: saldo de salário, 13º proporcional, férias vencidas e proporcionais, todas com 1/3.',
          'Não recebe: multa de 40% do FGTS e seguro-desemprego.',
          'FGTS: o saldo continua seu, mas fica parado na conta até uma situação de saque (demissão futura sem justa causa, compra de imóvel, aposentadoria, saque-aniversário etc.).',
        ],
      },
      {
        titulo: 'Aviso prévio no pedido de demissão',
        paragrafos: [
          'O aviso de quem pede demissão é de 30 dias. O acréscimo de 3 dias por ano da Lei 12.506/2011 vale só a favor do empregado, segundo o entendimento do TST.',
          'Se você não cumprir o aviso, a empresa pode descontar o valor de um salário da rescisão (art. 487, § 2º, da CLT). Se a própria empresa dispensar o cumprimento, não há desconto. A redução de 2 horas por dia vale só quando é a empresa que demite.',
        ],
      },
    ],
    faq: [
      {
        p: 'Quem pede demissão com menos de 1 ano recebe férias?',
        r: 'Sim. Desde a Súmula 261 do TST, quem pede demissão recebe férias proporcionais com 1/3 mesmo com menos de 12 meses de empresa.',
      },
      {
        p: 'Posso negociar com a empresa para sair por acordo?',
        r: 'Pode, se as duas partes quiserem. No acordo do art. 484-A você recebe metade do aviso, 20% de multa e saca 80% do FGTS. Compare na página de rescisão por acordo.',
      },
      {
        p: 'Em quanto tempo a empresa paga?',
        r: 'Até 10 dias corridos depois do último dia de trabalho, como em qualquer rescisão.',
      },
    ],
    fontes: ['clt', 'avisoProporcional'],
    relacionados: ['rescisao-acordo-484-a', 'rescisao-sem-justa-causa', 'ferias'],
  },
  {
    slug: 'rescisao-acordo-484-a',
    pai: 'rescisao-trabalhista',
    nome: 'Rescisão por acordo',
    titulo: `Cálculo de rescisão por acordo (art. 484-A) ${ANO}`,
    tituloSeo: `Rescisão por Acordo ${ANO}: cálculo do art. 484-A da CLT`,
    descricao:
      'Calcule a demissão consensual do art. 484-A da CLT: metade do aviso prévio, multa de 20% do FGTS, saque de 80% do saldo e as demais verbas integrais. Sem seguro-desemprego.',
    resumo: 'Demissão de comum acordo: metade do aviso e 20% de multa.',
    resposta:
      'Na rescisão por acordo (art. 484-A da CLT, criado em 2017) você recebe metade do aviso prévio indenizado, multa de 20% do FGTS e pode sacar 80% do saldo. Saldo de salário, 13º e férias saem inteiros. Não há seguro-desemprego.',
    preset: { tipo: 'acordo', aviso: 'indenizado' },
    exemplos: () => [exemploRescisao('acordo')],
    secoes: [
      {
        titulo: 'Como funciona o acordo',
        lista: [
          'Aviso prévio: se indenizado, metade dos dias a que você teria direito. Se for trabalhado, é cumprido normalmente.',
          'Multa do FGTS: 20% sobre os depósitos do contrato, em vez de 40%.',
          'Saque do FGTS: até 80% do saldo. Os outros 20% ficam na conta.',
          'Saldo de salário, 13º proporcional e férias com 1/3: valores integrais, como na demissão sem justa causa.',
          'Seguro-desemprego: não tem direito.',
        ],
      },
      {
        titulo: 'Quando vale a pena',
        paragrafos: [
          'Para quem já quer sair, o acordo paga mais que o pedido de demissão, porque libera parte do FGTS e paga metade do aviso e da multa. Para quem seria demitido de qualquer forma, a demissão sem justa causa paga mais e dá seguro-desemprego.',
          'O acordo tem de ser vontade das duas partes. Se a empresa forçar o acordo no lugar de uma demissão, ele pode ser anulado na Justiça do Trabalho.',
        ],
      },
    ],
    faq: [
      {
        p: 'A empresa é obrigada a aceitar o acordo?',
        r: 'Não. Nem a empresa nem o empregado são obrigados. Se um dos dois não quiser, vale pedido de demissão ou demissão sem justa causa.',
      },
      {
        p: 'O aviso prévio proporcional entra no acordo?',
        r: 'Sim, pela metade. Quem teria 39 dias de aviso recebe 19 dias indenizados (a calculadora arredonda para baixo).',
      },
    ],
    fontes: ['clt', 'avisoProporcional', 'fgts'],
    relacionados: ['rescisao-sem-justa-causa', 'rescisao-pedido-de-demissao', 'multa-fgts-40'],
  },
  {
    slug: 'rescisao-justa-causa',
    pai: 'rescisao-trabalhista',
    nome: 'Rescisão por justa causa',
    titulo: `Cálculo de rescisão por justa causa ${ANO}`,
    tituloSeo: `Demissão por Justa Causa ${ANO}: o que recebe e como calcular`,
    descricao:
      'Quem é demitido por justa causa recebe só o saldo de salário e as férias vencidas com 1/3. Veja os motivos do art. 482 da CLT, o prazo de pagamento e como contestar.',
    resumo: 'O pouco que se recebe na justa causa.',
    resposta:
      'Na justa causa você recebe apenas o saldo de salário e as férias vencidas com 1/3, se houver. Perde o aviso prévio, o 13º e as férias proporcionais, a multa do FGTS, o saque do FGTS e o seguro-desemprego.',
    preset: { tipo: 'justa_causa', aviso: 'trabalhado' },
    exemplos: () => [exemploRescisao('justa_causa')],
    secoes: [
      {
        titulo: 'Motivos de justa causa (art. 482 da CLT)',
        lista: [
          'Ato de improbidade (desonestidade, como furto ou fraude).',
          'Mau procedimento ou incontinência de conduta.',
          'Desídia: faltas e atrasos repetidos sem justificativa, quase sempre depois de advertências e suspensões.',
          'Embriaguez habitual ou em serviço.',
          'Violação de segredo da empresa, indisciplina ou insubordinação.',
          'Abandono de emprego (a Justiça costuma considerar 30 dias de faltas seguidas).',
          'Agressão física ou ofensas a colegas e chefes.',
        ],
      },
      {
        titulo: 'Como contestar',
        paragrafos: [
          'Quem tem de provar a falta grave é a empresa. Se você discorda do motivo, pode entrar na Justiça do Trabalho em até 2 anos depois do fim do contrato. Se a justa causa for revertida, você passa a ter os direitos da demissão sem justa causa.',
        ],
      },
    ],
    faq: [
      {
        p: 'Quem é demitido por justa causa pode sacar o FGTS?',
        r: 'Não. O saldo fica na conta até uma outra situação de saque, como uma futura demissão sem justa causa, compra de imóvel ou aposentadoria.',
      },
      {
        p: 'A empresa precisa dar advertência antes?',
        r: 'A lei não exige, mas para faltas leves e repetidas a Justiça costuma pedir advertências e suspensões antes. Faltas graves, como furto, permitem a justa causa direta.',
      },
    ],
    fontes: ['clt'],
    relacionados: ['rescisao-sem-justa-causa', 'rescisao-pedido-de-demissao', 'ferias'],
  },
  {
    slug: 'multa-fgts-40',
    pai: 'rescisao-trabalhista',
    nome: 'Multa de 40% do FGTS',
    titulo: 'Calculadora da multa de 40% do FGTS',
    tituloSeo: `Multa de 40% do FGTS ${ANO}: como calcular o valor`,
    descricao:
      'Como calcular a multa rescisória do FGTS: 40% na demissão sem justa causa e 20% no acordo, sobre todos os depósitos do contrato. Simule com o seu saldo.',
    resumo: 'Quanto a empresa paga de multa sobre o FGTS.',
    resposta:
      'A multa é de 40% sobre a soma de todos os depósitos de FGTS do contrato, com correção, inclusive o que já foi sacado. No acordo do art. 484-A ela é de 20%. Pedido de demissão e justa causa não têm multa.',
    preset: { tipo: 'sem_justa_causa', aviso: 'indenizado' },
    exemplos: () => [exemploMultaFgts()],
    secoes: [
      {
        titulo: 'Como achar o valor certo',
        paragrafos: [
          'Abra o app FGTS e veja o extrato da conta da empresa que está demitindo. A base da multa é a soma dos depósitos do contrato corrigidos (Lei 8.036/1990, art. 18), e não só o saldo de hoje: saques feitos durante o contrato, como saque-aniversário ou para comprar imóvel, continuam contando.',
          'Na calculadora acima, digite esse valor no campo de saldo do FGTS. Sem ele, a calculadora estima 8% do salário por mês, sem correção.',
          'Os depósitos da própria rescisão (8% sobre saldo de salário, aviso indenizado e 13º) também entram na base.',
        ],
      },
    ],
    faq: [
      {
        p: 'A multa de 40% tem desconto de IR?',
        r: 'Não. A multa do FGTS não tem Imposto de Renda nem INSS.',
      },
      {
        p: 'A multa cai na minha conta bancária?',
        r: 'A empresa deposita a multa na conta do FGTS. Você saca pelo app FGTS, junto com o saldo, ou deixa lá se estiver no saque-aniversário.',
      },
    ],
    fontes: ['fgts', 'clt'],
    relacionados: ['rescisao-sem-justa-causa', 'saque-aniversario-fgts', 'rescisao-acordo-484-a'],
  },
  {
    slug: 'tabela-inss',
    pai: 'salario-liquido',
    nome: `Tabela do INSS ${ANO}`,
    titulo: `Tabela do INSS ${ANO} e calculadora do desconto`,
    tituloSeo: `Tabela INSS ${ANO}: faixas, alíquotas e cálculo do desconto`,
    descricao: `Tabela do INSS ${ANO} para CLT, doméstico e avulso: faixas de 7,5% a 14%, teto de ${reais(INSS.teto)} e desconto máximo de ${reais(
      calcularInss(INSS.teto).inss
    )}. Calcule o desconto do seu salário.`,
    resumo: 'Faixas, alíquotas e desconto por salário.',
    resposta: `Em ${ANO} o INSS do empregado vai de 7,5% (até ${reais(INSS.faixas[0].ate)}) a 14% (até ${reais(INSS.teto)}), cobrado faixa a faixa. O desconto máximo é ${reais(
      calcularInss(INSS.teto).inss
    )} por mês.`,
    preset: {},
    exemplos: () => [tabelaInss(), exemplosInssPorSalario()],
    secoes: [
      {
        titulo: 'Como fazer a conta faixa a faixa',
        paragrafos: [
          `Para um salário de ${reais(3000)}: 7,5% sobre os primeiros ${reais(INSS.faixas[0].ate)}, 9% sobre o que vai até ${reais(INSS.faixas[1].ate)} e 12% sobre o resto. Somando, o desconto é ${reais(
            calcularInss(3000).inss
          )}. A calculadora acima faz essa conta e já mostra também o IR e o salário líquido.`,
        ],
      },
      {
        titulo: 'Quem paga diferente',
        paragrafos: [
          `O MEI paga 5% do salário mínimo dentro do DAS (${reais(SALARIO_MINIMO * 0.05)} por mês em ${ANO}). O autônomo (contribuinte individual) paga 20% sobre o que declarar, ou 11% do salário mínimo no plano simplificado. Esta tabela vale para empregado com carteira, doméstico e avulso.`,
        ],
      },
    ],
    faq: [
      {
        p: 'O INSS do 13º usa a mesma tabela?',
        r: 'Sim, mas é calculado separado do salário de dezembro. Veja a calculadora do 13º.',
      },
      {
        p: 'Férias vendidas têm INSS?',
        r: 'Não. O abono pecuniário (os dias vendidos) e o seu 1/3 não entram na base do INSS.',
      },
    ],
    fontes: ['inss'],
    relacionados: ['salario-liquido', 'tabela-imposto-de-renda', 'decimo-terceiro'],
  },
  {
    slug: 'tabela-imposto-de-renda',
    pai: 'salario-liquido',
    nome: `Tabela do IR ${ANO} e isenção até R$ 5 mil`,
    titulo: `Tabela do Imposto de Renda ${ANO} e isenção até R$ 5 mil`,
    tituloSeo: `Tabela IR ${ANO}: isenção até R$ 5 mil e cálculo do desconto`,
    descricao: `Tabela progressiva mensal do IR ${ANO}, redução da Lei 15.270/2025 que zera o imposto até R$ 5.000 e diminui até R$ 7.350, e exemplos de desconto por salário.`,
    resumo: 'Faixas do IR e a nova isenção na fonte.',
    resposta: `Desde janeiro de ${ANO}, quem recebe até ${reais(IRRF_MENSAL.reducao.isencaoAte)} por mês não paga IR na fonte, e de ${reais(5000.01)} a ${reais(
      IRRF_MENSAL.reducao.parcialAte
    )} o imposto é reduzido. A tabela progressiva continua de isento a 27,5%; a redução é aplicada depois dela.`,
    preset: { campos: { bruto: '6.000,00' } },
    exemplos: () => [tabelaIrMensal(), exemplosIsencao()],
    secoes: [
      {
        titulo: 'Passo a passo do cálculo',
        lista: [
          `Base de cálculo: salário menos INSS, ${reais(IRRF_MENSAL.dependente)} por dependente e pensão alimentícia, ou salário menos o desconto simplificado de ${reais(
            IRRF_MENSAL.descontoSimplificado
          )}, o que for melhor.`,
          'Aplique a alíquota da faixa e tire a parcela a deduzir da tabela.',
          `Redução da Lei 15.270/2025: até ${reais(IRRF_MENSAL.reducao.isencaoAte)} de rendimento bruto, o imposto vira zero; de ${reais(5000.01)} a ${reais(
            IRRF_MENSAL.reducao.parcialAte
          )}, tire R$ 978,62 menos 0,133145 × rendimento.`,
        ],
      },
    ],
    faq: [
      {
        p: 'A isenção de R$ 5 mil vale para a declaração anual?',
        r: `Vale, na forma anual: até R$ 60 mil de rendimentos tributáveis no ano o imposto fica zero. Veja o simulador de IR ${ANO + 1}.`,
      },
      {
        p: 'Quem ganha R$ 5.001 paga muito mais?',
        r: 'Não. A redução diminui aos poucos entre R$ 5 mil e R$ 7.350, justamente para não haver salto. Veja a tabela de exemplos acima.',
      },
    ],
    fontes: ['ir', 'lei9250'],
    relacionados: ['salario-liquido', 'imposto-de-renda', 'tabela-inss'],
  },
  {
    slug: 'ferias-vendidas',
    pai: 'ferias',
    nome: 'Férias vendidas (abono pecuniário)',
    titulo: 'Calculadora de férias vendidas (abono pecuniário)',
    tituloSeo: `Vender 10 Dias de Férias ${ANO}: cálculo do abono pecuniário`,
    descricao:
      'Quanto recebe quem vende 10 dias de férias: abono pecuniário com 1/3, sem INSS e sem IR. Veja se compensa, o prazo para pedir e calcule com o seu salário.',
    resumo: 'Quanto rende vender 10 dias.',
    resposta:
      'Você pode vender até 1/3 das férias (10 de 30 dias). Esses dias são pagos com o adicional de 1/3, sem INSS e sem IR, e você trabalha esses 10 dias recebendo o salário normal. O pedido é feito até 15 dias antes do fim do período aquisitivo.',
    preset: { campos: { vender: '10' } },
    exemplos: () => [exemploFerias(10), exemploFerias(0)],
    secoes: [
      {
        titulo: 'Regras do abono pecuniário (arts. 143 e 144 da CLT)',
        lista: [
          'Limite: 1/3 dos dias de férias a que você tem direito (10 dias para quem tem 30).',
          'Quem decide é o empregado: a empresa não pode obrigar a venda nem recusar se o pedido for feito no prazo.',
          'Prazo do pedido: até 15 dias antes de completar o período aquisitivo.',
          'O abono e o seu 1/3 não entram na base do INSS nem do FGTS, e a Receita não cobra IR sobre eles.',
          'Pagamento junto com as férias, até 2 dias antes do início do descanso.',
        ],
      },
      {
        titulo: 'Compensa vender?',
        paragrafos: [
          'No mês das férias você recebe mais (compare os dois exemplos acima) e ainda tem o salário dos 10 dias trabalhados no mês seguinte. A troca é descanso por dinheiro: quem está cansado ou tem filhos de férias escolares costuma preferir os 30 dias.',
        ],
      },
    ],
    faq: [
      {
        p: 'Posso vender 15 dias?',
        r: 'Não. O limite da CLT é 1/3 das férias. Acordos fora disso não têm validade.',
      },
      {
        p: 'Dá para vender as férias inteiras?',
        r: 'Não. Pelo menos 2/3 dos dias têm de ser de descanso.',
      },
    ],
    fontes: ['clt', 'inss'],
    relacionados: ['ferias', 'salario-liquido', 'decimo-terceiro'],
  },
  {
    slug: 'adicional-noturno',
    pai: 'horas-extras',
    nome: 'Adicional noturno',
    titulo: 'Calculadora de adicional noturno',
    tituloSeo: `Adicional Noturno ${ANO}: calculadora com hora reduzida e DSR`,
    descricao:
      'Calcule o adicional noturno de 20% (22h às 5h) com a hora reduzida de 52min30s e o reflexo no DSR. Veja as regras do trabalhador rural (25%) e da prorrogação depois das 5h.',
    resumo: 'Os 20% da noite, com hora reduzida.',
    resposta:
      'O trabalhador urbano que trabalha entre 22h e 5h recebe 20% a mais sobre a hora normal, e cada hora noturna vale 52 minutos e 30 segundos. Assim, 7 horas de relógio contam como 8 horas noturnas. O valor também reflete no descanso semanal (DSR).',
    preset: { campos: { h50: '0', noturnas: '154', uteis: '26', dsr: '4' } },
    exemplos: () => [exemploNoturno()],
    secoes: [
      {
        titulo: 'Regras do adicional noturno',
        lista: [
          'Urbano (art. 73 da CLT): das 22h às 5h, adicional de no mínimo 20% e hora reduzida de 52min30s.',
          'Rural (Lei 5.889/1973): adicional de 25%, sem hora reduzida; na lavoura vale das 21h às 5h e na pecuária das 20h às 4h.',
          'Doméstico: mesmas regras do urbano (Lei Complementar 150/2015).',
          'Prorrogação: quem cumpre a jornada noturna inteira e continua depois das 5h recebe o adicional também nas horas seguintes (Súmula 60 do TST).',
          'Hora extra noturna: soma os dois adicionais, o da hora extra e o noturno.',
        ],
      },
    ],
    faq: [
      {
        p: 'Adicional noturno entra no 13º e nas férias?',
        r: 'Sim. A média do adicional noturno dos meses trabalhados entra na base do 13º, das férias e do FGTS.',
      },
      {
        p: 'Convenção coletiva pode pagar mais que 20%?',
        r: 'Pode, e o percentual maior vale. Troque o campo "Adicional noturno" na calculadora.',
      },
    ],
    fontes: ['clt', 'lei5889', 'dsr'],
    relacionados: ['horas-extras', 'salario-liquido', 'ferias'],
  },
]

export const variacoesDe = (paiSlug) => VARIACOES.filter((v) => v.pai === paiSlug)
