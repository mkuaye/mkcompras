// Textos das páginas de calculadoras escolares e universitárias (/calculadoras/<slug>).
// Usados no build (scripts/gerar-calculadoras.mjs) para gerar HTML estático que o Google
// e as ferramentas de IA conseguem ler. A ferramenta em si é montada por main.jsx.

export const ATUALIZADO_EM = '28/12/2026'
export const ANO = 2026

export const HUB = {
  titulo: 'Calculadoras para escola e faculdade',
  tituloSeo: 'Calculadoras Escolares Grátis: média, nota, faltas, Bhaskara e mais',
  descricao:
    'Calculadoras grátis para estudantes: média de notas, quanto preciso tirar, faltas permitidas, CR, nota do SISU, porcentagem, frações, MMC, Bhaskara e estatística.',
  intro:
    'Ferramentas grátis, em português, para quem estuda no ensino fundamental, no médio, no cursinho ou na faculdade. Cada calculadora mostra a conta passo a passo, traz um exemplo resolvido e explica a fórmula.',
}

export const FONTES = {
  ldb: { nome: 'Lei de Diretrizes e Bases da Educação (Lei 9.394/1996), art. 24', url: 'https://www.planalto.gov.br/ccivil_03/leis/l9394.htm' },
  sisu: { nome: 'Sisu — Ministério da Educação', url: 'https://acessounico.mec.gov.br/sisu' },
}

export const AVISO =
  'As calculadoras ajudam a conferir contas e a se planejar. Regras de média, recuperação, faltas e pesos mudam de escola para escola e de curso para curso: confira sempre o regimento da sua instituição ou o edital.'

export const CALCULADORAS = [
  {
    slug: 'media-escolar',
    nome: 'Média de notas',
    grupo: 'notas',
    titulo: 'Calculadora de média escolar (simples e ponderada)',
    tituloSeo: 'Calculadora de Média de Notas: média simples e ponderada',
    descricao:
      'Calcule a média das suas notas na hora: média aritmética simples e média ponderada com pesos, para bimestre, trimestre, semestre ou faculdade.',
    resumo: 'Média simples e ponderada das suas notas.',
    intro:
      'Digite as notas e, se a escola usar, o peso de cada uma. A calculadora mostra a média simples e a ponderada e diz se você chegou à média que precisa.',
    resposta:
      'A média simples é a soma das notas dividida pela quantidade de notas. A ponderada multiplica cada nota pelo peso, soma tudo e divide pela soma dos pesos.',
    secoes: [
      {
        titulo: 'Como calcular a média simples',
        paragrafos: [
          'Some todas as notas e divida pela quantidade de notas. Com 6, 8 e 7, a soma é 21 e a média é 21 ÷ 3 = 7.',
          'É a média usada quando todas as provas e trabalhos valem o mesmo.',
        ],
      },
      {
        titulo: 'Como calcular a média ponderada',
        paragrafos: [
          'Quando uma avaliação vale mais que outra, cada nota tem um peso. Multiplique cada nota pelo peso, some os resultados e divida pela soma dos pesos.',
          'Exemplo: prova com nota 6 e peso 2, trabalho com nota 8 e peso 3 e prova final com nota 7 e peso 5. A conta é (6×2 + 8×3 + 7×5) ÷ (2 + 3 + 5) = 71 ÷ 10 = 7,1.',
          'Se os pesos somarem 10 ou 100, dá para pensar neles como porcentagens: peso 2 de 10 é 20% da nota.',
        ],
      },
      {
        titulo: 'Média bimestral, trimestral e anual',
        lista: [
          'Média bimestral: média das notas do bimestre (provas, trabalhos e participação).',
          'Média anual com quatro bimestres: some as quatro médias e divida por 4, ou use pesos se a escola der mais valor ao fim do ano.',
          'Média de três trimestres: some e divida por 3. Algumas escolas usam pesos 3, 3 e 4.',
        ],
      },
    ],
    faq: [
      { p: 'Qual a diferença entre média simples e ponderada?', r: 'Na simples todas as notas valem o mesmo. Na ponderada cada nota é multiplicada pelo seu peso antes de dividir, então as avaliações com peso maior pesam mais no resultado.' },
      { p: 'Qual a média para passar de ano?', r: 'Depende da escola. As mais comuns são 5, 6 e 7 em escala de 0 a 10. A regra fica no regimento escolar ou no plano de ensino da disciplina.' },
      { p: 'Como faço média com nota de 0 a 100?', r: 'A conta é a mesma. Digite as notas na escala que a escola usa; a média sai na mesma escala.' },
      { p: 'A média arredonda?', r: 'Cada escola tem sua regra: algumas arredondam para a meia unidade mais próxima (6,3 vira 6,5), outras não arredondam. A calculadora mostra o valor exato com duas casas.' },
    ],
    fontes: [],
    relacionados: ['quanto-preciso-tirar', 'coeficiente-de-rendimento', 'faltas-permitidas'],
  },
  {
    slug: 'quanto-preciso-tirar',
    nome: 'Quanto preciso tirar',
    grupo: 'notas',
    titulo: 'Quanto preciso tirar para passar? Calculadora de nota',
    tituloSeo: 'Quanto Preciso Tirar para Passar: calculadora de nota e exame final',
    descricao:
      'Descubra a nota que falta para fechar a média: informe as notas que já tem, o peso da próxima prova e a média para passar. Também calcula a nota do exame final.',
    resumo: 'A nota que falta na próxima prova ou no exame.',
    intro:
      'Informe as notas que você já tirou, o peso de cada uma, o peso da prova que falta e a média que precisa. A calculadora mostra a nota mínima para passar.',
    resposta:
      'Nota necessária = (média desejada × soma de todos os pesos − soma de cada nota já feita multiplicada pelo seu peso) ÷ peso da prova que falta.',
    secoes: [
      {
        titulo: 'Como a conta funciona',
        paragrafos: [
          'A média final é a soma de cada nota multiplicada pelo peso, dividida pela soma dos pesos. Como só uma nota é desconhecida, dá para isolar ela na fórmula.',
          'Exemplo: você tirou 5 e 6 nas duas primeiras provas (peso 1 cada), a terceira tem peso 2 e a média é 6. A soma dos pesos é 4, então você precisa de 6 × 4 = 24 pontos ponderados. Já tem 5 + 6 = 11. Faltam 13, e 13 ÷ 2 = 6,5.',
        ],
      },
      {
        titulo: 'Exame final e recuperação',
        paragrafos: [
          'Muitas escolas e faculdades fazem a média final assim: (média do período + nota do exame) ÷ 2, e pedem 5 para passar. Com média 4, você precisa de 6 no exame.',
          'Outras usam pesos, como 60% para a média e 40% para o exame. Escolha "Exame final" na calculadora e ajuste os pesos e a média final da sua instituição.',
        ],
      },
    ],
    faq: [
      { p: 'E se a nota necessária passar de 10?', r: 'Então não dá para chegar à média só com essa prova. Vale conversar com o professor sobre recuperação, trabalhos extras ou exame final.' },
      { p: 'E se der zero ou negativo?', r: 'Você já está aprovado na média, mesmo que tire zero na prova que falta. Ainda assim, confira se a escola exige nota mínima por prova.' },
      { p: 'Serve para faculdade?', r: 'Sim. É a mesma conta para N1, N2, AV1, AV2, P1 e P2: informe as notas com seus pesos e a média de aprovação do seu curso.' },
      { p: 'Como saber os pesos das provas?', r: 'Eles ficam no plano de ensino da disciplina, no regimento da escola ou no ambiente virtual da faculdade. Se não houver pesos, use 1 para todas.' },
    ],
    fontes: [],
    relacionados: ['media-escolar', 'faltas-permitidas', 'coeficiente-de-rendimento'],
  },
  {
    slug: 'coeficiente-de-rendimento',
    nome: 'CR / coeficiente de rendimento',
    grupo: 'notas',
    titulo: 'Calculadora de CR (coeficiente de rendimento)',
    tituloSeo: 'Calculadora de CR, CRA e IRA da Faculdade: média ponderada por créditos',
    descricao:
      'Calcule seu CR, CRA ou IRA da faculdade: média das notas ponderada pelos créditos ou pela carga horária de cada disciplina. Simule o efeito do próximo semestre.',
    resumo: 'Média da faculdade ponderada por créditos.',
    intro:
      'Liste as disciplinas com a nota final e os créditos (ou a carga horária). O CR é a média ponderada: disciplinas com mais créditos pesam mais.',
    resposta:
      'CR = soma de (nota × créditos de cada disciplina) ÷ soma de todos os créditos. Com carga horária no lugar dos créditos, o resultado é o mesmo.',
    secoes: [
      {
        titulo: 'O que é CR, CRA, IRA e MGP',
        paragrafos: [
          'Coeficiente de rendimento (CR), coeficiente de rendimento acumulado (CRA), índice de rendimento acadêmico (IRA) e média geral ponderada (MGP) são nomes diferentes para a média das notas no curso. Universidades e programas de intercâmbio, estágio e bolsa usam esse número para classificar alunos.',
          'O CR do semestre usa só as disciplinas daquele semestre. O acumulado usa todas as disciplinas do curso até agora.',
        ],
      },
      {
        titulo: 'Como calcular',
        paragrafos: [
          'Multiplique a nota final de cada disciplina pelos créditos dela, some tudo e divida pelo total de créditos. Exemplo: Cálculo nota 8 com 4 créditos, Química nota 6 com 2 créditos e Física nota 9 com 4 créditos dá (32 + 12 + 36) ÷ 10 = 8,0.',
          'Algumas universidades contam reprovações (com a nota que você tirou), outras usam só as aprovadas, e algumas têm fórmulas próprias, como o IRA da UnB. Confira o regulamento do seu curso.',
        ],
      },
    ],
    faq: [
      { p: 'Reprovação entra no CR?', r: 'Na maioria das universidades, sim: a disciplina reprovada entra com a nota tirada e puxa o CR para baixo. Quando você refaz, algumas trocam a nota antiga pela nova e outras mantêm as duas.' },
      { p: 'Posso usar carga horária no lugar dos créditos?', r: 'Pode. Como um crédito costuma valer 15 ou 18 horas, a proporção entre as disciplinas é a mesma e o CR não muda.' },
      { p: 'Qual CR é considerado bom?', r: 'Depende do curso e da escala, mas acima de 7 (em 0 a 10) costuma ser bem aceito em estágios. Programas de intercâmbio e bolsas geralmente pedem 7 ou 8.' },
      { p: 'Como simular o CR do próximo semestre?', r: 'Adicione as disciplinas do semestre que vem com as notas que você espera tirar. A calculadora mostra o CR acumulado com elas.' },
    ],
    fontes: [],
    relacionados: ['media-escolar', 'quanto-preciso-tirar', 'faltas-permitidas'],
  },
  {
    slug: 'faltas-permitidas',
    nome: 'Faltas permitidas',
    grupo: 'notas',
    titulo: 'Calculadora de faltas: quantas faltas posso ter?',
    tituloSeo: 'Calculadora de Faltas: quantas faltas posso ter com 75% de frequência',
    descricao:
      'Saiba quantas faltas você ainda pode ter sem reprovar: informe o total de aulas ou a carga horária e quantas faltas já tem. Usa a frequência mínima de 75%.',
    resumo: 'Quantas faltas ainda cabem sem reprovar.',
    intro:
      'Informe a carga horária ou o total de aulas da disciplina e quantas faltas você já tem. A calculadora mostra o limite de faltas, quantas ainda restam e a sua frequência.',
    resposta:
      'Com frequência mínima de 75%, você pode faltar a até 25% das aulas. Em uma disciplina de 80 aulas, o limite é 20 faltas.',
    secoes: [
      {
        titulo: 'A regra dos 75%',
        paragrafos: [
          'Na educação básica (fundamental e médio), a Lei de Diretrizes e Bases exige frequência mínima de 75% do total de horas letivas para aprovação (art. 24, inciso VI).',
          'Nas faculdades a frequência também é obrigatória, e quase todas exigem 75% por disciplina no regimento. Quem passa do limite reprova por falta, mesmo com nota boa.',
        ],
      },
      {
        titulo: 'Como contar faltas pela carga horária',
        paragrafos: [
          'Cada aula que você perde é uma falta. Se a disciplina tem 60 horas e cada aula tem 50 minutos (hora-aula), são 60 × 60 ÷ 50 = 72 aulas, e o limite é 18 faltas.',
          'Em noites com duas aulas seguidas, faltar ao dia todo conta como duas faltas.',
          'A calculadora arredonda o limite para baixo: com 30 aulas, 25% são 7,5, então o limite é 7 faltas.',
        ],
      },
    ],
    faq: [
      { p: 'Atestado médico abona falta?', r: 'Em geral, não: o atestado justifica a falta, mas ela continua contando. Há exceções previstas em lei, como o regime de exercícios domiciliares para doenças graves e para gestantes, e o serviço militar. Veja as regras da sua escola ou faculdade.' },
      { p: 'Posso reprovar por falta tendo nota boa?', r: 'Sim. A frequência mínima é uma exigência separada da nota. Passou do limite, reprova.' },
      { p: 'A frequência é por disciplina ou geral?', r: 'Na faculdade, quase sempre por disciplina. Na escola, a LDB fala do total de horas letivas do ano, mas muitas escolas controlam também por matéria.' },
      { p: 'EAD tem limite de faltas?', r: 'Cursos a distância costumam medir a participação por atividades e encontros presenciais obrigatórios, conforme o regulamento do curso.' },
    ],
    fontes: ['ldb'],
    relacionados: ['quanto-preciso-tirar', 'media-escolar', 'coeficiente-de-rendimento'],
  },
  {
    slug: 'nota-sisu',
    nome: 'Nota do SISU com pesos',
    grupo: 'notas',
    titulo: 'Calculadora de nota do SISU com pesos do ENEM',
    tituloSeo: 'Calculadora de Nota do SISU: média do ENEM com os pesos do curso',
    descricao:
      'Calcule sua nota no SISU com os pesos do curso: informe as notas do ENEM nas quatro áreas e na redação e os pesos da universidade. Mostra também a média simples.',
    resumo: 'Média do ENEM com os pesos de cada curso.',
    intro:
      'Digite suas notas do ENEM e os pesos que a universidade dá a cada área no curso que você quer. A calculadora mostra a nota que o SISU usa para classificar.',
    resposta:
      'Nota do SISU = (redação × peso + linguagens × peso + humanas × peso + natureza × peso + matemática × peso) ÷ soma dos pesos.',
    secoes: [
      {
        titulo: 'Os pesos mudam de curso para curso',
        paragrafos: [
          'Cada universidade escolhe os pesos de cada área em cada curso. Engenharia costuma dar mais peso a matemática e natureza; Direito, a humanas, linguagens e redação; Medicina, a natureza.',
          'Os pesos oficiais ficam na página do curso no sistema do SISU e no termo de adesão da universidade. Copie de lá para a calculadora. Algumas instituições também exigem nota mínima por área ou dão bônus regional, que a calculadora não aplica.',
        ],
      },
      {
        titulo: 'Por que a nota do ENEM não é uma média simples',
        paragrafos: [
          'As notas de cada área do ENEM saem pela Teoria de Resposta ao Item (TRI), que leva em conta a dificuldade de cada questão acertada. Por isso não dá para calcular a nota da prova só pelo número de acertos.',
          'A calculadora parte das notas já divulgadas pelo Inep e faz a média que o SISU usa.',
        ],
      },
    ],
    faq: [
      { p: 'Onde encontro os pesos do meu curso?', r: 'No site do SISU, ao consultar o curso e a universidade, e no termo de adesão da instituição, publicado antes das inscrições.' },
      { p: 'Pesos iguais dão a média simples?', r: 'Sim. Com peso 1 em todas as áreas, a nota do SISU é a média simples das cinco notas.' },
      { p: 'A calculadora considera bônus e cotas?', r: 'Não. Bônus regional, ações afirmativas e notas mínimas variam por universidade e não entram na conta.' },
      { p: 'A nota de corte é a nota que preciso?', r: 'A nota de corte é a nota do último classificado no momento da consulta e muda durante as inscrições. Ela serve de referência, não de garantia.' },
    ],
    fontes: ['sisu'],
    relacionados: ['media-escolar', 'porcentagem', 'estatistica-media-mediana-moda'],
  },
  {
    slug: 'regra-de-tres',
    nome: 'Regra de três',
    grupo: 'matematica',
    titulo: 'Calculadora de regra de três simples (direta e inversa)',
    tituloSeo: 'Calculadora de Regra de Três Simples: direta e inversa com explicação',
    descricao:
      'Resolva regra de três simples direta ou inversamente proporcional na hora, com a conta passo a passo. Exemplos de receita, velocidade, preço e obra.',
    resumo: 'Grandezas direta e inversamente proporcionais.',
    intro:
      'Preencha os três valores conhecidos e escolha se as grandezas são diretas ou inversas. A calculadora encontra o valor de x e mostra a conta.',
    resposta:
      'Direta: x = (B × C) ÷ A. Inversa: x = (A × B) ÷ C, onde A está para B assim como C está para x.',
    secoes: [
      {
        titulo: 'Regra de três direta',
        paragrafos: [
          'As grandezas são diretamente proporcionais quando uma aumenta e a outra aumenta na mesma proporção. Exemplo: se 3 cadernos custam R$ 12, quanto custam 5? Monte 3 está para 12 assim como 5 está para x. Multiplique cruzado: 3x = 12 × 5, então x = 60 ÷ 3 = 20.',
        ],
      },
      {
        titulo: 'Regra de três inversa',
        paragrafos: [
          'As grandezas são inversamente proporcionais quando uma aumenta e a outra diminui. Exemplo: 4 pedreiros fazem um muro em 6 dias; 8 pedreiros fazem em quantos dias? Mais gente, menos dias. A conta é x = 4 × 6 ÷ 8 = 3 dias.',
          'Para saber se é direta ou inversa, pergunte: se eu dobrar a primeira grandeza, a segunda dobra (direta) ou cai pela metade (inversa)?',
        ],
      },
    ],
    faq: [
      { p: 'Como saber se a regra de três é direta ou inversa?', r: 'Se as duas grandezas crescem juntas (mais produtos, mais preço), é direta. Se uma cresce e a outra diminui (mais velocidade, menos tempo), é inversa.' },
      { p: 'O que é regra de três composta?', r: 'É quando há três ou mais grandezas, como operários, dias e horas por dia. Ela se resolve fazendo várias regras de três simples em sequência.' },
      { p: 'Regra de três serve para porcentagem?', r: 'Serve. Se 200 é 100%, 30 é quantos %? 200 está para 100 assim como 30 está para x, e x = 15%. Há uma calculadora de porcentagem própria no site.' },
    ],
    fontes: [],
    relacionados: ['porcentagem', 'fracoes', 'conversor-de-unidades'],
  },
  {
    slug: 'porcentagem',
    nome: 'Porcentagem',
    grupo: 'matematica',
    titulo: 'Calculadora de porcentagem',
    tituloSeo: 'Calculadora de Porcentagem: quanto é x% de y, aumento, desconto e variação',
    descricao:
      'Calcule porcentagem de cinco jeitos: quanto é x% de um valor, x é quantos % de y, aumento, desconto e variação percentual entre dois valores.',
    resumo: 'X% de um valor, desconto, aumento e variação.',
    intro:
      'Escolha o tipo de conta e preencha os dois valores. A calculadora mostra o resultado e a fórmula usada.',
    resposta:
      'x% de y = y × x ÷ 100. Para saber quantos % x é de y: x ÷ y × 100. Variação de A para B: (B − A) ÷ A × 100.',
    secoes: [
      {
        titulo: 'As cinco contas mais comuns',
        lista: [
          'Quanto é 15% de 200: 200 × 15 ÷ 100 = 30.',
          '30 é quantos % de 120: 30 ÷ 120 × 100 = 25%.',
          'Aumento de 10% em 50: 50 × 1,10 = 55.',
          'Desconto de 20% em 80: 80 × 0,80 = 64.',
          'Variação de 80 para 100: (100 − 80) ÷ 80 × 100 = 25% de aumento.',
        ],
      },
      {
        titulo: 'Cuidado com aumentos e descontos seguidos',
        paragrafos: [
          'Um aumento de 10% seguido de um desconto de 10% não volta ao preço inicial: 100 vira 110 e depois 99. Cada porcentagem incide sobre o valor que já mudou.',
          'Por isso, dois descontos de 10% somam 19%, e não 20%: 100 × 0,9 × 0,9 = 81.',
        ],
      },
    ],
    faq: [
      { p: 'Como calcular porcentagem de cabeça?', r: '10% é dividir por 10; 5% é metade de 10%; 1% é dividir por 100. Para 15% de 80: 10% é 8, 5% é 4, total 12.' },
      { p: 'Qual a diferença entre ponto percentual e porcentagem?', r: 'Se uma taxa sobe de 10% para 12%, ela subiu 2 pontos percentuais, mas aumentou 20% em relação ao valor anterior.' },
      { p: 'Como descobrir o valor original antes do desconto?', r: 'Divida o preço com desconto por (1 − desconto). Um produto que custa 64 depois de 20% de desconto custava 64 ÷ 0,8 = 80.' },
    ],
    fontes: [],
    relacionados: ['regra-de-tres', 'juros-simples', 'fracoes'],
  },
  {
    slug: 'fracoes',
    nome: 'Frações',
    grupo: 'matematica',
    titulo: 'Calculadora de frações',
    tituloSeo: 'Calculadora de Frações: somar, subtrair, multiplicar, dividir e simplificar',
    descricao:
      'Some, subtraia, multiplique e divida frações com o passo a passo. O resultado sai simplificado, em número misto e em decimal.',
    resumo: 'Operações com frações, simplificadas.',
    intro:
      'Escreva as duas frações e escolha a operação. A calculadora mostra a conta, o resultado simplificado, o número misto e o valor decimal.',
    resposta:
      'Para somar ou subtrair, iguale os denominadores. Para multiplicar, multiplique numerador com numerador e denominador com denominador. Para dividir, multiplique pela inversa da segunda.',
    secoes: [
      {
        titulo: 'Como somar e subtrair frações',
        paragrafos: [
          'Com denominadores iguais, some ou subtraia só os numeradores: 1/5 + 2/5 = 3/5.',
          'Com denominadores diferentes, multiplique em cruz: a/b + c/d = (a×d + c×b) / (b×d). Exemplo: 1/2 + 1/3 = (3 + 2)/6 = 5/6. Também dá para usar o MMC dos denominadores.',
        ],
      },
      {
        titulo: 'Como multiplicar, dividir e simplificar',
        paragrafos: [
          'Multiplicação: 2/3 × 3/4 = 6/12 = 1/2. Divisão: inverta a segunda fração e multiplique: 3/4 ÷ 1/2 = 3/4 × 2/1 = 6/4 = 3/2.',
          'Para simplificar, divida o numerador e o denominador pelo MDC dos dois. 6/12 dividido por 6 dá 1/2.',
          'Uma fração imprópria (numerador maior que o denominador) vira número misto: 3/2 = 1 inteiro e 1/2.',
        ],
      },
    ],
    faq: [
      { p: 'O que é fração equivalente?', r: 'São frações que valem o mesmo, como 1/2, 2/4 e 3/6. Multiplicar ou dividir o numerador e o denominador pelo mesmo número gera uma equivalente.' },
      { p: 'Como transformar fração em decimal?', r: 'Divida o numerador pelo denominador. 3/4 = 3 ÷ 4 = 0,75.' },
      { p: 'Posso usar números negativos?', r: 'Pode. Digite o sinal de menos no numerador, como -1/4. A calculadora deixa o sinal sempre no numerador do resultado.' },
    ],
    fontes: [],
    relacionados: ['mmc-mdc', 'porcentagem', 'regra-de-tres'],
  },
  {
    slug: 'mmc-mdc',
    nome: 'MMC e MDC',
    grupo: 'matematica',
    titulo: 'Calculadora de MMC e MDC',
    tituloSeo: 'Calculadora de MMC e MDC com fatoração em números primos',
    descricao:
      'Calcule o MMC (mínimo múltiplo comum) e o MDC (máximo divisor comum) de dois ou mais números, com a fatoração em primos de cada um.',
    resumo: 'Mínimo múltiplo e máximo divisor comum.',
    intro:
      'Digite dois ou mais números inteiros separados por espaço ou ponto e vírgula. A calculadora mostra o MMC, o MDC e a fatoração de cada número.',
    resposta:
      'O MDC é o maior número que divide todos ao mesmo tempo; o MMC é o menor número que é múltiplo de todos. Para dois números, MMC × MDC = produto dos dois.',
    secoes: [
      {
        titulo: 'Como calcular pela fatoração',
        paragrafos: [
          'Decomponha cada número em fatores primos. 12 = 2² × 3 e 18 = 2 × 3².',
          'MDC: multiplique os fatores comuns com o menor expoente: 2 × 3 = 6. MMC: multiplique todos os fatores com o maior expoente: 2² × 3² = 36.',
        ],
      },
      {
        titulo: 'Para que serve',
        lista: [
          'MMC: somar frações com denominadores diferentes e resolver problemas de "quando dois eventos vão coincidir de novo", como ônibus que passam de 12 em 12 e de 18 em 18 minutos (voltam a coincidir em 36 minutos).',
          'MDC: simplificar frações e dividir coisas em partes iguais do maior tamanho possível, como cortar fitas de 24 m e 36 m em pedaços iguais (o maior pedaço tem 12 m).',
        ],
      },
    ],
    faq: [
      { p: 'Qual a relação entre MMC e MDC?', r: 'Para dois números positivos, MMC(a, b) × MDC(a, b) = a × b. Com 12 e 18: 36 × 6 = 216 = 12 × 18.' },
      { p: 'O que são números primos entre si?', r: 'São números cujo MDC é 1, como 8 e 15. O MMC deles é o próprio produto.' },
      { p: 'Dá para calcular com três ou mais números?', r: 'Dá. A calculadora aceita uma lista de números e calcula o MMC e o MDC de todos juntos.' },
    ],
    fontes: [],
    relacionados: ['fracoes', 'regra-de-tres', 'equacao-do-segundo-grau'],
  },
  {
    slug: 'equacao-do-segundo-grau',
    nome: 'Equação do 2º grau (Bhaskara)',
    grupo: 'matematica',
    titulo: 'Calculadora de equação do 2º grau (fórmula de Bhaskara)',
    tituloSeo: 'Calculadora de Bhaskara: equação do 2º grau com delta e passo a passo',
    descricao:
      'Resolva equações do 2º grau ax² + bx + c = 0 com a fórmula de Bhaskara: delta, raízes, vértice da parábola e a conta passo a passo.',
    resumo: 'Delta, raízes e vértice de ax² + bx + c = 0.',
    intro:
      'Digite os coeficientes a, b e c da equação ax² + bx + c = 0. A calculadora mostra o delta, as raízes, o vértice da parábola e cada passo da conta.',
    resposta:
      'Δ = b² − 4ac e x = (−b ± √Δ) ÷ 2a. Se Δ > 0 há duas raízes reais, se Δ = 0 há uma, e se Δ < 0 não há raízes reais.',
    secoes: [
      {
        titulo: 'Como usar a fórmula de Bhaskara',
        paragrafos: [
          'Identifique a, b e c. Em x² − 5x + 6 = 0, a = 1, b = −5 e c = 6.',
          'Calcule o delta: Δ = (−5)² − 4 × 1 × 6 = 25 − 24 = 1. Depois as raízes: x = (5 ± 1) ÷ 2, ou seja, x₁ = 3 e x₂ = 2.',
        ],
      },
      {
        titulo: 'O que o delta diz',
        lista: [
          'Δ > 0: duas raízes reais diferentes; a parábola corta o eixo x em dois pontos.',
          'Δ = 0: uma raiz real (dupla); a parábola toca o eixo x no vértice.',
          'Δ < 0: nenhuma raiz real; as raízes são números complexos e a parábola não toca o eixo x.',
        ],
      },
      {
        titulo: 'Soma, produto e vértice',
        paragrafos: [
          'A soma das raízes é −b/a e o produto é c/a. Em x² − 5x + 6, a soma é 5 e o produto é 6, o que confirma 2 e 3.',
          'O vértice da parábola fica em xv = −b/2a e yv = −Δ/4a. Se a > 0, a parábola tem a boca para cima e o vértice é o ponto mínimo.',
        ],
      },
    ],
    faq: [
      { p: 'E se a for zero?', r: 'Então não é uma equação do 2º grau, e sim do 1º grau: bx + c = 0, com x = −c/b. A calculadora resolve esse caso também.' },
      { p: 'Como resolver equação incompleta?', r: 'Se b = 0 (ax² + c = 0), isole x²: x = ±√(−c/a). Se c = 0 (ax² + bx = 0), coloque x em evidência: x = 0 ou x = −b/a. A fórmula de Bhaskara também funciona nesses casos.' },
      { p: 'Por que se chama Bhaskara?', r: 'O nome homenageia o matemático indiano Bhaskara II, do século XII, mas o nome é usado praticamente só no Brasil. Em outros países se fala em fórmula quadrática.' },
    ],
    fontes: [],
    relacionados: ['mmc-mdc', 'fracoes', 'area-e-perimetro'],
  },
  {
    slug: 'estatistica-media-mediana-moda',
    nome: 'Média, mediana, moda e desvio padrão',
    grupo: 'matematica',
    titulo: 'Calculadora de média, mediana, moda e desvio padrão',
    tituloSeo: 'Calculadora de Média, Mediana, Moda e Desvio Padrão (amostral e populacional)',
    descricao:
      'Cole uma lista de números e veja média, mediana, moda, amplitude, variância e desvio padrão populacional e amostral, com os dados em ordem.',
    resumo: 'Estatística básica de uma lista de números.',
    intro:
      'Cole ou digite os números separados por espaço, ponto e vírgula ou um por linha (a vírgula é o separador decimal). A calculadora mostra as medidas de estatística descritiva.',
    resposta:
      'Média é a soma dividida pela quantidade; mediana é o valor do meio com os dados em ordem; moda é o valor que mais se repete; desvio padrão mede o quanto os valores se afastam da média.',
    secoes: [
      {
        titulo: 'Medidas de tendência central',
        lista: [
          'Média: some todos os valores e divida pela quantidade.',
          'Mediana: coloque os valores em ordem e pegue o do meio. Com quantidade par, faça a média dos dois do meio.',
          'Moda: o valor que aparece mais vezes. Pode haver mais de uma moda, ou nenhuma, se nada se repetir.',
        ],
      },
      {
        titulo: 'Variância e desvio padrão',
        paragrafos: [
          'A variância é a média dos quadrados das distâncias de cada valor até a média. O desvio padrão é a raiz quadrada da variância e fica na mesma unidade dos dados.',
          'Use o desvio populacional (divide por n) quando você tem todos os dados do grupo. Use o amostral (divide por n − 1) quando os dados são uma amostra de um grupo maior, como em pesquisas e experimentos. Calculadoras científicas mostram os dois como σ e s.',
        ],
      },
    ],
    faq: [
      { p: 'Quando usar a mediana em vez da média?', r: 'Quando há valores muito fora do padrão. Em salários de 2, 2, 3 e 30 mil, a média é 9,25 mil, mas a mediana, 2,5 mil, representa melhor o grupo.' },
      { p: 'Desvio padrão alto é ruim?', r: 'Não é bom nem ruim: indica que os dados estão espalhados. Um desvio pequeno indica valores próximos da média.' },
      { p: 'Como digitar números com casas decimais?', r: 'Use vírgula para a casa decimal (7,5) e separe os números com espaço, ponto e vírgula ou quebra de linha.' },
    ],
    fontes: [],
    relacionados: ['media-escolar', 'porcentagem', 'nota-sisu'],
  },
  {
    slug: 'area-e-perimetro',
    nome: 'Área e perímetro',
    grupo: 'matematica',
    titulo: 'Calculadora de área e perímetro',
    tituloSeo: 'Calculadora de Área e Perímetro: quadrado, retângulo, triângulo, círculo e mais',
    descricao:
      'Calcule área e perímetro de quadrado, retângulo, triângulo (pelos três lados), círculo, trapézio e losango, com as fórmulas de cada figura.',
    resumo: 'Fórmulas de área e perímetro das figuras planas.',
    intro:
      'Escolha a figura e informe as medidas, todas na mesma unidade. A calculadora mostra a área, o perímetro e a fórmula usada.',
    resposta:
      'Retângulo: área = base × altura. Triângulo: área = base × altura ÷ 2. Círculo: área = π × r² e comprimento = 2 × π × r.',
    secoes: [
      {
        titulo: 'Fórmulas de área',
        lista: [
          'Quadrado: lado².',
          'Retângulo: base × altura.',
          'Triângulo: base × altura ÷ 2, ou pela fórmula de Heron com os três lados: √[s(s−a)(s−b)(s−c)], onde s é o semiperímetro.',
          'Círculo: π × raio².',
          'Trapézio: (base maior + base menor) × altura ÷ 2.',
          'Losango: diagonal maior × diagonal menor ÷ 2.',
        ],
      },
      {
        titulo: 'Perímetro e unidades',
        paragrafos: [
          'O perímetro é a soma de todos os lados; no círculo, é o comprimento da circunferência, 2πr.',
          'Use a mesma unidade em todas as medidas. A área sai na unidade ao quadrado: medidas em metros dão área em m². Para trocar de unidade, use o conversor de unidades.',
        ],
      },
    ],
    faq: [
      { p: 'Como calcular a área de um terreno irregular?', r: 'Divida o terreno em retângulos e triângulos, calcule cada parte e some. Para terrenos grandes, o ideal é a medição de um topógrafo.' },
      { p: 'Quantos m² tem um cômodo de 3 por 4 metros?', r: '3 × 4 = 12 m². O perímetro é 2 × (3 + 4) = 14 m, útil para calcular rodapé.' },
      { p: 'Qual valor de π a calculadora usa?', r: 'O valor com precisão total do computador (3,14159…). Em provas, use o valor que o enunciado pedir, como 3,14 ou 3.' },
    ],
    fontes: [],
    relacionados: ['conversor-de-unidades', 'equacao-do-segundo-grau', 'regra-de-tres'],
  },
  {
    slug: 'conversor-de-unidades',
    nome: 'Conversor de unidades',
    grupo: 'matematica',
    titulo: 'Conversor de unidades de medida',
    tituloSeo: 'Conversor de Unidades: comprimento, massa, volume, área, tempo e temperatura',
    descricao:
      'Converta unidades de medida: km, m, cm e mm; kg, g e mg; litros e m³; m² e hectare; horas e minutos; km/h e m/s; Celsius, Fahrenheit e Kelvin.',
    resumo: 'Comprimento, massa, volume, tempo e temperatura.',
    intro:
      'Escolha o tipo de medida, a unidade de origem e a de destino. A conversão aparece na hora, com a tabela das outras unidades.',
    resposta:
      'No sistema métrico, cada degrau vale 10 vezes o seguinte: km, hm, dam, m, dm, cm, mm. Para área os degraus valem 100 e para volume, 1.000.',
    secoes: [
      {
        titulo: 'A escada do sistema métrico',
        paragrafos: [
          'Para descer um degrau (de m para dm, por exemplo), multiplique por 10; para subir, divida por 10. 1,5 km = 15 hm = 150 dam = 1.500 m.',
          'Com unidades de área (m², cm²), cada degrau vale 100. Com unidades de volume (m³, cm³), cada degrau vale 1.000. Lembre também que 1 L = 1 dm³ e 1 mL = 1 cm³.',
        ],
      },
      {
        titulo: 'Conversões que caem em prova',
        lista: [
          'km/h para m/s: divida por 3,6 (36 km/h = 10 m/s).',
          'Celsius para Fahrenheit: °F = °C × 1,8 + 32. Celsius para Kelvin: K = °C + 273,15.',
          '1 hectare = 10.000 m². 1 tonelada = 1.000 kg.',
          '1 polegada = 2,54 cm. 1 milha = 1,609 km.',
        ],
      },
    ],
    faq: [
      { p: 'Quantos cm tem um metro?', r: '100 cm. E 1 metro tem 1.000 mm.' },
      { p: 'Como converter horas decimais em minutos?', r: 'Multiplique a parte decimal por 60. 1,5 h = 1 h e 30 min; 2,25 h = 2 h e 15 min.' },
      { p: 'Litro e quilo são a mesma coisa?', r: 'Só para a água (aproximadamente). Outros líquidos têm outra densidade: 1 L de óleo pesa cerca de 0,9 kg.' },
    ],
    fontes: [],
    relacionados: ['area-e-perimetro', 'regra-de-tres', 'porcentagem'],
  },
  {
    slug: 'juros-simples',
    nome: 'Juros simples',
    grupo: 'matematica',
    titulo: 'Calculadora de juros simples',
    tituloSeo: 'Calculadora de Juros Simples: fórmula J = C × i × t e montante',
    descricao:
      'Calcule juros simples e montante com a fórmula J = C × i × t. Informe capital, taxa e prazo e compare com os juros compostos.',
    resumo: 'J = C × i × t, juros e montante.',
    intro:
      'Informe o capital, a taxa e o tempo na mesma unidade (taxa ao mês com tempo em meses, por exemplo). A calculadora mostra os juros, o montante e a evolução período a período.',
    resposta: 'Juros simples: J = C × i × t, e o montante é M = C + J = C × (1 + i × t), com a taxa i em decimal.',
    secoes: [
      {
        titulo: 'Como usar a fórmula',
        paragrafos: [
          'C é o capital, i é a taxa (em decimal: 2% = 0,02) e t é o tempo. Taxa e tempo precisam estar na mesma unidade: se a taxa é ao mês, o tempo vai em meses.',
          'Exemplo: R$ 1.000 a 2% ao mês por 5 meses rendem J = 1.000 × 0,02 × 5 = R$ 100, e o montante é R$ 1.100.',
        ],
      },
      {
        titulo: 'Juros simples e juros compostos',
        paragrafos: [
          'Nos juros simples, os juros de cada período são calculados sempre sobre o capital inicial, então crescem em linha reta. Nos compostos, os juros entram no saldo e passam a render juros também.',
          'Bancos e financiamentos usam juros compostos quase sempre. Os simples aparecem em provas, em alguns atrasos de contas e em acordos. Para investimentos, veja o simulador de juros compostos.',
        ],
      },
    ],
    faq: [
      { p: 'Como converter taxa anual em mensal nos juros simples?', r: 'Divida por 12. Nos juros simples, 24% ao ano equivalem a 2% ao mês. Nos compostos a conversão é diferente.' },
      { p: 'Como achar a taxa ou o tempo?', r: 'Isole na fórmula: i = J ÷ (C × t) e t = J ÷ (C × i).' },
      { p: 'Juros simples rendem menos que compostos?', r: 'Para mais de um período, sim. No primeiro período os dois dão o mesmo valor.' },
    ],
    fontes: [],
    relacionados: ['porcentagem', 'regra-de-tres', 'fracoes'],
    externos: [{ nome: 'Simulador de juros compostos', url: '/simuladores/juros-compostos', resumo: 'Aplicação com aportes mensais.' }],
  },
]

export const porSlug = Object.fromEntries(CALCULADORAS.map((c) => [c.slug, c]))
export const GRUPOS = [
  ['notas', 'Notas, médias e frequência'],
  ['matematica', 'Matemática'],
]
