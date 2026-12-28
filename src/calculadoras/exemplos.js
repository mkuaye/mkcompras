// Exemplos resolvidos de cada calculadora, calculados no build com as mesmas fórmulas da
// ferramenta (calc.js). Usado por scripts/gerar-calculadoras.mjs e pelos testes.
import {
  calcularMedia,
  calcularNotaNecessaria,
  calcularNotaExame,
  calcularCR,
  calcularFaltas,
  aulasPorCarga,
  calcularSisu,
  AREAS_ENEM,
  regraDeTres,
  porcentagem,
  mmc,
  mdc,
  fatoracaoTexto,
  operarFracoes,
  bhaskara,
  estatistica,
  areaPerimetro,
  converter,
  jurosSimples,
} from './calc.js'
import { fmt, fracaoTexto } from './formato.js'
import { reais } from '../simuladores/formato.js'

export const EXEMPLOS = {
  'media-escolar': () => {
    const notas = [
      ['Prova 1', 6, 2],
      ['Trabalho', 8, 3],
      ['Prova final', 7, 5],
    ]
    const r = calcularMedia(notas.map(([, nota, peso]) => ({ nota, peso })))
    return [
      {
        titulo: 'Exemplo: média de um bimestre com pesos',
        intro: 'Duas provas e um trabalho, cada um com seu peso.',
        colunas: ['Avaliação', 'Nota', 'Peso', 'Nota × peso'],
        linhas: [...notas.map(([n, nota, peso]) => [n, fmt(nota), fmt(peso), fmt(nota * peso)]), ['Total', '', fmt(r.somaPesos), fmt(r.ponderada * r.somaPesos)]],
        conclusao: `A média ponderada é ${fmt(r.ponderada * r.somaPesos)} ÷ ${fmt(r.somaPesos)} = ${fmt(r.ponderada)}. A média simples das mesmas notas seria ${fmt(r.aritmetica)}.`,
      },
    ]
  },
  'quanto-preciso-tirar': () => {
    const r = calcularNotaNecessaria({ feitas: [{ nota: 5, peso: 1 }, { nota: 6, peso: 1 }], pesoRestante: 2, mediaDesejada: 6 })
    const exame = calcularNotaExame({ media: 4, mediaFinal: 5 })
    return [
      {
        titulo: 'Exemplo: nota que falta na 3ª prova',
        intro: 'Duas provas feitas com peso 1, a terceira tem peso 2 e a média para passar é 6.',
        colunas: ['Item', 'Valor'],
        linhas: [
          ['Notas já feitas', '5 e 6 (peso 1 cada)'],
          ['Peso da prova que falta', '2'],
          ['Pontos necessários', '6 × 4 = 24'],
          ['Pontos já feitos', '5 + 6 = 11'],
          ['Nota necessária', `(24 − 11) ÷ 2 = ${fmt(r.necessaria)}`],
        ],
        conclusao: `Com ${fmt(r.necessaria)} na terceira prova a média fecha em 6. No exame final do tipo (média + exame) ÷ 2 ≥ 5, quem tem média 4 precisa de ${fmt(exame)}.`,
      },
    ]
  },
  'coeficiente-de-rendimento': () => {
    const d = [
      ['Cálculo I', 8, 4],
      ['Química Geral', 6, 2],
      ['Física I', 9, 4],
    ]
    const r = calcularCR(d.map(([, nota, creditos]) => ({ nota, creditos })))
    return [
      {
        titulo: 'Exemplo: CR de um semestre',
        intro: 'Três disciplinas com créditos diferentes.',
        colunas: ['Disciplina', 'Nota', 'Créditos', 'Nota × créditos'],
        linhas: [...d.map(([n, nota, c]) => [n, fmt(nota), fmt(c), fmt(nota * c)]), ['Total', '', fmt(r.creditos), fmt(r.cr * r.creditos)]],
        conclusao: `CR = ${fmt(r.cr * r.creditos)} ÷ ${fmt(r.creditos)} = ${fmt(r.cr)}. A média simples das notas seria ${fmt((8 + 6 + 9) / 3)}, porque Química, com menos créditos, pesa menos no CR.`,
      },
    ]
  },
  'faltas-permitidas': () => {
    const casos = [
      ['Disciplina de 40 h (aulas de 50 min)', aulasPorCarga(40, 50)],
      ['Disciplina de 60 h (aulas de 50 min)', aulasPorCarga(60, 50)],
      ['Disciplina de 80 h (aulas de 60 min)', aulasPorCarga(80, 60)],
      ['Ano letivo de 800 h (aulas de 50 min)', aulasPorCarga(800, 50)],
    ]
    return [
      {
        titulo: 'Exemplo: limite de faltas com 75% de frequência',
        intro: 'Quantas aulas cada carga horária tem e quantas faltas cabem.',
        colunas: ['Carga horária', 'Aulas', 'Limite de faltas'],
        linhas: casos.map(([n, aulas]) => [n, fmt(aulas), fmt(calcularFaltas({ totalAulas: aulas }).limite)]),
        conclusao: 'Passou do limite, a reprovação por falta acontece mesmo com nota acima da média.',
      },
    ]
  },
  'nota-sisu': () => {
    const notas = { redacao: 800, linguagens: 600, humanas: 650, natureza: 550, matematica: 700 }
    const pesos = { redacao: 2, linguagens: 1, humanas: 1, natureza: 2, matematica: 4 }
    const r = calcularSisu(notas, pesos)
    return [
      {
        titulo: 'Exemplo: candidato a Engenharia com pesos fictícios',
        intro: 'Os pesos abaixo são só um exemplo. Use os do seu curso, publicados no SISU.',
        colunas: ['Área', 'Nota', 'Peso', 'Nota × peso'],
        linhas: AREAS_ENEM.map(([k, nome]) => [nome, fmt(notas[k]), fmt(pesos[k]), fmt(notas[k] * pesos[k])]),
        conclusao: `Nota no SISU: ${fmt(r.media * r.somaPesos)} ÷ ${fmt(r.somaPesos)} = ${fmt(r.media)}. Com pesos iguais, a média seria ${fmt(r.simples)}.`,
      },
    ]
  },
  'regra-de-tres': () => [
    {
      titulo: 'Exemplos resolvidos',
      intro: 'Uma direta e uma inversa.',
      colunas: ['Problema', 'Tipo', 'Conta', 'Resposta'],
      linhas: [
        ['3 cadernos custam R$ 12. Quanto custam 5?', 'Direta', '12 × 5 ÷ 3', reais(regraDeTres({ a: 3, b: 12, c: 5 }))],
        ['4 pedreiros fazem o muro em 6 dias. E 8 pedreiros?', 'Inversa', '4 × 6 ÷ 8', `${fmt(regraDeTres({ a: 4, b: 6, c: 8, inversa: true }))} dias`],
        ['Uma receita usa 2 ovos para 6 pessoas. E para 15?', 'Direta', '2 × 15 ÷ 6', `${fmt(regraDeTres({ a: 6, b: 2, c: 15 }))} ovos`],
        ['A 60 km/h a viagem leva 3 h. A 90 km/h?', 'Inversa', '60 × 3 ÷ 90', `${fmt(regraDeTres({ a: 60, b: 3, c: 90, inversa: true }))} h`],
      ],
      conclusao: 'Na direta multiplica-se cruzado; na inversa multiplica-se em linha.',
    },
  ],
  porcentagem: () => [
    {
      titulo: 'Exemplos com números',
      intro: 'As cinco contas que a calculadora faz.',
      colunas: ['Pergunta', 'Conta', 'Resposta'],
      linhas: [
        ['Quanto é 15% de 200?', '200 × 15 ÷ 100', fmt(porcentagem('de', 15, 200))],
        ['30 é quantos % de 120?', '30 ÷ 120 × 100', `${fmt(porcentagem('quanto', 30, 120))}%`],
        ['50 com aumento de 10%', '50 × 1,10', fmt(porcentagem('aumento', 10, 50))],
        ['80 com desconto de 20%', '80 × 0,80', fmt(porcentagem('desconto', 20, 80))],
        ['De 80 para 100, quanto variou?', '(100 − 80) ÷ 80 × 100', `${fmt(porcentagem('variacao', 80, 100))}%`],
      ],
      conclusao: 'Para desconto, multiplique por (1 − taxa); para aumento, por (1 + taxa).',
    },
  ],
  fracoes: () => {
    const casos = [
      [{ num: 1, den: 2 }, '+', { num: 1, den: 3 }],
      [{ num: 3, den: 4 }, '-', { num: 1, den: 6 }],
      [{ num: 2, den: 3 }, '×', { num: 3, den: 4 }],
      [{ num: 3, den: 4 }, '÷', { num: 1, den: 2 }],
    ]
    return [
      {
        titulo: 'Exemplos resolvidos',
        intro: 'Uma conta de cada operação.',
        colunas: ['Conta', 'Antes de simplificar', 'Simplificada', 'Decimal'],
        linhas: casos.map(([a, op, b]) => {
          const r = operarFracoes(a, op, b)
          return [`${fracaoTexto(a)} ${op} ${fracaoTexto(b)}`, fracaoTexto(r.semSimplificar), fracaoTexto(r.resultado), fmt(r.decimal, 4)]
        }),
        conclusao: '3/2 também pode ser escrito como o número misto 1 1/2 (um inteiro e meio).',
      },
    ]
  },
  'mmc-mdc': () => {
    const casos = [
      [12, 18],
      [4, 6, 10],
      [24, 36, 60],
      [8, 15],
    ]
    return [
      {
        titulo: 'Exemplos resolvidos',
        intro: 'Com a fatoração de cada número.',
        colunas: ['Números', 'Fatoração', 'MDC', 'MMC'],
        linhas: casos.map((c) => [c.join(', '), c.map((n) => `${n} = ${fatoracaoTexto(n)}`).join('; '), fmt(mdc(c)), fmt(mmc(c))]),
        conclusao: '8 e 15 são primos entre si: o MDC é 1 e o MMC é o produto, 120.',
      },
    ]
  },
  'equacao-do-segundo-grau': () => {
    const casos = [
      [1, -5, 6],
      [1, -4, 4],
      [2, 3, -2],
      [1, 2, 5],
    ]
    const eq = (a, b, c) => `${a === 1 ? '' : a}x² ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0`
    return [
      {
        titulo: 'Exemplos resolvidos',
        intro: 'Um caso de cada tipo de delta.',
        colunas: ['Equação', 'Δ', 'Raízes'],
        linhas: casos.map(([a, b, c]) => {
          const r = bhaskara(a, b, c)
          const raizes =
            r.tipo === 'complexas'
              ? `Sem raízes reais (${fmt(r.complexas.real)} ± ${fmt(r.complexas.imag)}i)`
              : r.raizes.map((x, i) => `x${r.raizes.length > 1 ? (i ? '₂' : '₁') : ''} = ${fmt(x)}`).join(' e ')
          return [eq(a, b, c), fmt(r.delta), raizes]
        }),
        conclusao: 'Com Δ = 0 a raiz é dupla: a parábola só encosta no eixo x.',
      },
    ]
  },
  'estatistica-media-mediana-moda': () => {
    const dados = [2, 4, 4, 4, 5, 5, 7, 9]
    const r = estatistica(dados)
    return [
      {
        titulo: `Exemplo com os dados ${dados.join(', ')}`,
        intro: 'Oito valores já em ordem.',
        colunas: ['Medida', 'Valor'],
        linhas: [
          ['Média', fmt(r.media)],
          ['Mediana', `(4 + 5) ÷ 2 = ${fmt(r.mediana)}`],
          ['Moda', r.moda.map((m) => fmt(m)).join(', ')],
          ['Amplitude', fmt(r.amplitude)],
          ['Variância populacional', fmt(r.variancia, 4)],
          ['Desvio padrão populacional (σ)', fmt(r.desvio, 4)],
          ['Desvio padrão amostral (s)', fmt(r.desvioAmostral, 4)],
        ],
        conclusao: 'O amostral é maior porque divide por n − 1 (7) em vez de n (8).',
      },
    ]
  },
  'area-e-perimetro': () => {
    const casos = [
      ['Quadrado de lado 4', 'quadrado', { lado: 4 }],
      ['Retângulo 5 × 3', 'retangulo', { base: 5, altura: 3 }],
      ['Triângulo de lados 3, 4 e 5', 'triangulo', { a: 3, b: 4, c: 5 }],
      ['Círculo de raio 2', 'circulo', { raio: 2 }],
      ['Trapézio de bases 8 e 4, altura 3', 'trapezio', { baseMaior: 8, baseMenor: 4, altura: 3 }],
      ['Losango de diagonais 8 e 6', 'losango', { diagonalMaior: 8, diagonalMenor: 6 }],
    ]
    return [
      {
        titulo: 'Exemplos com medidas em metros',
        intro: 'Área em m² e perímetro em m.',
        colunas: ['Figura', 'Área', 'Perímetro'],
        linhas: casos.map(([n, f, m]) => {
          const r = areaPerimetro(f, m)
          return [n, `${fmt(r.area, 2)} m²`, r.perimetro == null ? 'precisa dos lados' : `${fmt(r.perimetro, 2)} m`]
        }),
        conclusao: 'No trapézio, o perímetro precisa das medidas dos dois lados não paralelos.',
      },
    ]
  },
  'conversor-de-unidades': () => {
    const casos = [
      ['comprimento', 1.5, 'km', 'm'],
      ['comprimento', 1, 'pol', 'cm'],
      ['massa', 750, 'g', 'kg'],
      ['volume', 2, 'm3', 'L'],
      ['area', 3, 'ha', 'm2'],
      ['velocidade', 72, 'kmh', 'ms'],
      ['temperatura', 37, 'C', 'F'],
    ]
    const sigla = (cat, u) => {
      const t = UNIDADES_SIGLA[cat]?.[u]
      return t || u
    }
    return [
      {
        titulo: 'Conversões comuns',
        intro: 'Algumas das conversões mais pedidas em provas.',
        colunas: ['De', 'Para'],
        linhas: casos.map(([cat, v, de, para]) => [`${fmt(v)} ${sigla(cat, de)}`, `${fmt(converter(cat, v, de, para), 4)} ${sigla(cat, para)}`]),
        conclusao: 'Para km/h em m/s, divida por 3,6; para m/s em km/h, multiplique por 3,6.',
      },
    ]
  },
  'juros-simples': () => {
    const capital = 1000
    const taxa = 2
    const linhas = [1, 2, 3, 4, 5].map((t) => {
      const r = jurosSimples({ capital, taxa, tempo: t })
      const comp = capital * (1 + taxa / 100) ** t
      return [`Mês ${t}`, reais(r.juros), reais(r.montante), reais(comp)]
    })
    return [
      {
        titulo: 'Exemplo: R$ 1.000 a 2% ao mês',
        intro: 'Juros simples comparados com juros compostos à mesma taxa.',
        colunas: ['Período', 'Juros simples', 'Montante simples', 'Montante composto'],
        linhas,
        conclusao: 'Em 5 meses os juros simples dão R$ 100,00 e os compostos, R$ 104,08: a diferença cresce com o tempo.',
      },
    ]
  },
}

const UNIDADES_SIGLA = {
  comprimento: { km: 'km', m: 'm', cm: 'cm', pol: 'pol' },
  massa: { g: 'g', kg: 'kg' },
  volume: { m3: 'm³', L: 'L' },
  area: { ha: 'ha', m2: 'm²' },
  velocidade: { kmh: 'km/h', ms: 'm/s' },
  temperatura: { C: '°C', F: '°F' },
}
