// Fórmulas puras das calculadoras escolares e universitárias (sem React).
// Testadas em tests/calculadoras.test.mjs.

const finito = (v) => Number.isFinite(v)

// Arredonda para evitar 0,1 + 0,2 = 0,30000000000000004 na tela.
export const arred = (v, casas = 10) => {
  if (!finito(v)) return v
  const f = 10 ** casas
  return Math.round((v + Number.EPSILON * Math.sign(v)) * f) / f
}

// ---------- Médias e notas ----------

// itens: [{ nota, peso }] (peso opcional; vazio ou 0 = ignora na ponderada)
export function calcularMedia(itens) {
  const validos = itens.filter((i) => finito(i.nota))
  const n = validos.length
  if (!n) return { n: 0, aritmetica: 0, ponderada: 0, somaPesos: 0 }
  const aritmetica = validos.reduce((s, i) => s + i.nota, 0) / n
  const comPeso = validos.map((i) => ({ nota: i.nota, peso: finito(i.peso) && i.peso > 0 ? i.peso : 0 }))
  const somaPesos = comPeso.reduce((s, i) => s + i.peso, 0)
  const ponderada = somaPesos > 0 ? comPeso.reduce((s, i) => s + i.nota * i.peso, 0) / somaPesos : aritmetica
  return { n, aritmetica: arred(aritmetica), ponderada: arred(ponderada), somaPesos: arred(somaPesos) }
}

// Quanto preciso tirar: notas já feitas (com peso), peso do que falta e média desejada.
// Média final = (Σ nota×peso + x × pesoRestante) / (Σ pesos + pesoRestante)
export function calcularNotaNecessaria({ feitas, pesoRestante, mediaDesejada, notaMaxima = 10 }) {
  const ok = feitas.filter((f) => finito(f.nota) && finito(f.peso) && f.peso > 0)
  const somaFeita = ok.reduce((s, f) => s + f.nota * f.peso, 0)
  const pesosFeitos = ok.reduce((s, f) => s + f.peso, 0)
  if (!(pesoRestante > 0)) return { erro: 'Informe o peso da prova que falta.' }
  const total = pesosFeitos + pesoRestante
  const necessaria = (mediaDesejada * total - somaFeita) / pesoRestante
  const mediaAtual = pesosFeitos > 0 ? somaFeita / pesosFeitos : 0
  const situacao = necessaria <= 0 ? 'garantido' : necessaria > notaMaxima ? 'impossivel' : 'possivel'
  return {
    necessaria: arred(necessaria),
    mediaAtual: arred(mediaAtual),
    situacao,
    mediaComZero: arred(somaFeita / total),
    mediaComMaxima: arred((somaFeita + notaMaxima * pesoRestante) / total),
  }
}

// Exame / prova final: média final = (média × pesoMedia + exame × pesoExame) / (pesoMedia + pesoExame)
export function calcularNotaExame({ media, mediaFinal = 5, pesoMedia = 1, pesoExame = 1 }) {
  const necessaria = (mediaFinal * (pesoMedia + pesoExame) - media * pesoMedia) / pesoExame
  return arred(necessaria)
}

// CR / CRA / IRA: média das notas ponderada pelos créditos (ou carga horária) de cada disciplina.
export function calcularCR(disciplinas) {
  const ok = disciplinas.filter((d) => finito(d.nota) && finito(d.creditos) && d.creditos > 0)
  const creditos = ok.reduce((s, d) => s + d.creditos, 0)
  if (!creditos) return { cr: 0, creditos: 0, disciplinas: 0 }
  const cr = ok.reduce((s, d) => s + d.nota * d.creditos, 0) / creditos
  return { cr: arred(cr), creditos: arred(creditos), disciplinas: ok.length }
}

// Faltas: frequência mínima (padrão 75%) sobre o total de aulas.
export function calcularFaltas({ totalAulas, faltas = 0, frequenciaMinima = 75 }) {
  if (!(totalAulas > 0)) return { erro: 'Informe o total de aulas.' }
  const limite = Math.floor(arred((totalAulas * (100 - frequenciaMinima)) / 100, 6))
  const restantes = limite - faltas
  const frequencia = ((totalAulas - faltas) / totalAulas) * 100
  return {
    limite,
    restantes,
    frequencia: arred(frequencia),
    presencasMinimas: totalAulas - limite,
    reprovado: faltas > limite,
  }
}

// Aulas a partir da carga horária: horas × 60 / minutos por aula (hora-aula de 50 min é comum).
export const aulasPorCarga = (horas, minutosAula = 60) => (minutosAula > 0 ? Math.round((horas * 60) / minutosAula) : 0)

// SISU: média ponderada das cinco notas pelos pesos do curso.
export const AREAS_ENEM = [
  ['redacao', 'Redação'],
  ['linguagens', 'Linguagens e Códigos'],
  ['humanas', 'Ciências Humanas'],
  ['natureza', 'Ciências da Natureza'],
  ['matematica', 'Matemática'],
]
export function calcularSisu(notas, pesos) {
  let soma = 0
  let somaPesos = 0
  for (const [k] of AREAS_ENEM) {
    const p = finito(pesos[k]) && pesos[k] >= 0 ? pesos[k] : 0
    soma += (finito(notas[k]) ? notas[k] : 0) * p
    somaPesos += p
  }
  const simples = AREAS_ENEM.reduce((s, [k]) => s + (finito(notas[k]) ? notas[k] : 0), 0) / AREAS_ENEM.length
  return { media: somaPesos ? arred(soma / somaPesos, 2) : 0, simples: arred(simples, 2), somaPesos }
}

// ---------- Matemática ----------

export function regraDeTres({ a, b, c, inversa = false }) {
  // Direta: a está para b assim como c está para x -> x = b·c / a
  // Inversa: x = a·b / c
  if (inversa) return c ? arred((a * b) / c) : NaN
  return a ? arred((b * c) / a) : NaN
}

export function porcentagem(modo, x, y) {
  switch (modo) {
    case 'de': // x% de y
      return arred((x / 100) * y)
    case 'quanto': // x é quantos % de y
      return y ? arred((x / y) * 100) : NaN
    case 'aumento': // y + x%
      return arred(y * (1 + x / 100))
    case 'desconto': // y − x%
      return arred(y * (1 - x / 100))
    case 'variacao': // de x para y
      return x ? arred(((y - x) / Math.abs(x)) * 100) : NaN
    default:
      return NaN
  }
}

export function mdc2(a, b) {
  a = Math.abs(Math.trunc(a))
  b = Math.abs(Math.trunc(b))
  while (b) [a, b] = [b, a % b]
  return a
}
export const mmc2 = (a, b) => (a && b ? Math.abs(Math.trunc(a) * Math.trunc(b)) / mdc2(a, b) : 0)
export const mdc = (lista) => lista.reduce((g, v) => mdc2(g, v))
export const mmc = (lista) => lista.reduce((m, v) => mmc2(m, v))

export function fatorar(n) {
  n = Math.abs(Math.trunc(n))
  const fatores = []
  if (n < 2) return fatores
  for (let p = 2; p * p <= n; p++) {
    let e = 0
    while (n % p === 0) {
      n /= p
      e++
    }
    if (e) fatores.push([p, e])
  }
  if (n > 1) fatores.push([n, 1])
  return fatores
}
export const fatoracaoTexto = (n) =>
  fatorar(n)
    .map(([p, e]) => (e > 1 ? `${p}${sobrescrito(e)}` : `${p}`))
    .join(' × ') || String(Math.abs(Math.trunc(n)))
const SOBRE = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }
export const sobrescrito = (e) => String(e).split('').map((d) => SOBRE[d] ?? d).join('')

export function simplificar(num, den) {
  if (!den) return null
  const g = mdc2(num, den) || 1
  let n = num / g
  let d = den / g
  if (d < 0) {
    n = -n
    d = -d
  }
  return { num: n, den: d }
}

export function operarFracoes(f1, op, f2) {
  const { num: a, den: b } = f1
  const { num: c, den: d } = f2
  if (!b || !d) return { erro: 'O denominador não pode ser zero.' }
  let n
  let m
  if (op === '+') [n, m] = [a * d + c * b, b * d]
  else if (op === '-') [n, m] = [a * d - c * b, b * d]
  else if (op === '×') [n, m] = [a * c, b * d]
  else if (op === '÷') {
    if (!c) return { erro: 'Não dá para dividir por uma fração igual a zero.' }
    ;[n, m] = [a * d, b * c]
  } else return { erro: 'Operação inválida.' }
  const s = simplificar(n, m)
  const inteiro = Math.trunc(s.num / s.den)
  const resto = Math.abs(s.num % s.den)
  return {
    semSimplificar: { num: n, den: m },
    resultado: s,
    decimal: arred(s.num / s.den),
    misto: s.den !== 1 && inteiro !== 0 ? { inteiro, num: resto, den: s.den } : null,
  }
}

export function bhaskara(a, b, c) {
  if (!a) {
    // Vira equação do 1º grau: bx + c = 0
    if (!b) return { grau: 0, raizes: [] }
    return { grau: 1, raizes: [arred(-c / b)] }
  }
  const delta = b * b - 4 * a * c
  const xv = -b / (2 * a)
  const yv = -delta / (4 * a)
  const base = { grau: 2, delta: arred(delta), vertice: { x: arred(xv), y: arred(yv) }, concavidade: a > 0 ? 'cima' : 'baixo' }
  if (delta > 0) {
    const r = Math.sqrt(delta)
    const x1 = (-b + r) / (2 * a)
    const x2 = (-b - r) / (2 * a)
    return { ...base, tipo: 'duas', raizes: [arred(x1), arred(x2)].sort((p, q) => q - p), raizDelta: arred(r) }
  }
  if (delta === 0) return { ...base, tipo: 'uma', raizes: [arred(xv)], raizDelta: 0 }
  const im = Math.sqrt(-delta) / (2 * a)
  return { ...base, tipo: 'complexas', raizes: [], complexas: { real: arred(xv), imag: arred(Math.abs(im)) } }
}

// Lê "7; 8,5; 10" ou "7 8,5 10" ou um por linha. Vírgula é decimal (padrão brasileiro).
export function lerLista(texto, lerNumero) {
  return String(texto || '')
    .split(/[;\s\n]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (/^-?[\d.,]+$/.test(t) ? lerNumero(t) : NaN))
    .filter(finito)
}

export function estatistica(valores) {
  const n = valores.length
  if (!n) return { n: 0 }
  const ord = [...valores].sort((a, b) => a - b)
  const soma = ord.reduce((s, v) => s + v, 0)
  const media = soma / n
  const mediana = n % 2 ? ord[(n - 1) / 2] : (ord[n / 2 - 1] + ord[n / 2]) / 2
  const cont = new Map()
  for (const v of ord) cont.set(v, (cont.get(v) || 0) + 1)
  const maxFreq = Math.max(...cont.values())
  const moda = maxFreq > 1 ? [...cont.entries()].filter(([, f]) => f === maxFreq).map(([v]) => v) : []
  const sq = ord.reduce((s, v) => s + (v - media) ** 2, 0)
  const varPop = sq / n
  const varAmostra = n > 1 ? sq / (n - 1) : 0
  return {
    n,
    soma: arred(soma),
    media: arred(media),
    mediana: arred(mediana),
    moda,
    minimo: ord[0],
    maximo: ord[n - 1],
    amplitude: arred(ord[n - 1] - ord[0]),
    variancia: arred(varPop),
    varianciaAmostral: arred(varAmostra),
    desvio: arred(Math.sqrt(varPop)),
    desvioAmostral: arred(Math.sqrt(varAmostra)),
    ordenados: ord,
  }
}

// ---------- Geometria ----------

export function areaPerimetro(forma, m) {
  const pos = (v) => finito(v) && v > 0
  switch (forma) {
    case 'quadrado':
      if (!pos(m.lado)) return null
      return { area: arred(m.lado ** 2), perimetro: arred(4 * m.lado), extra: { Diagonal: arred(m.lado * Math.SQRT2) } }
    case 'retangulo':
      if (!pos(m.base) || !pos(m.altura)) return null
      return {
        area: arred(m.base * m.altura),
        perimetro: arred(2 * (m.base + m.altura)),
        extra: { Diagonal: arred(Math.hypot(m.base, m.altura)) },
      }
    case 'triangulo': {
      const { a, b, c } = m
      if (!pos(a) || !pos(b) || !pos(c)) return null
      if (a + b <= c || a + c <= b || b + c <= a) return { erro: 'Esses lados não formam um triângulo: cada lado precisa ser menor que a soma dos outros dois.' }
      const s = (a + b + c) / 2
      return { area: arred(Math.sqrt(s * (s - a) * (s - b) * (s - c))), perimetro: arred(a + b + c), extra: { Semiperímetro: arred(s) } }
    }
    case 'circulo':
      if (!pos(m.raio)) return null
      return { area: arred(Math.PI * m.raio ** 2), perimetro: arred(2 * Math.PI * m.raio), extra: { Diâmetro: arred(2 * m.raio) } }
    case 'trapezio': {
      if (!pos(m.baseMaior) || !pos(m.baseMenor) || !pos(m.altura)) return null
      const area = ((m.baseMaior + m.baseMenor) * m.altura) / 2
      const temLados = pos(m.lado1) && pos(m.lado2)
      return {
        area: arred(area),
        perimetro: temLados ? arred(m.baseMaior + m.baseMenor + m.lado1 + m.lado2) : null,
        extra: {},
      }
    }
    case 'losango': {
      if (!pos(m.diagonalMaior) || !pos(m.diagonalMenor)) return null
      const lado = Math.hypot(m.diagonalMaior / 2, m.diagonalMenor / 2)
      return { area: arred((m.diagonalMaior * m.diagonalMenor) / 2), perimetro: arred(4 * lado), extra: { Lado: arred(lado) } }
    }
    default:
      return null
  }
}

// ---------- Conversor de unidades ----------
// fator = quanto 1 unidade vale na unidade base da categoria.
export const UNIDADES = {
  comprimento: {
    nome: 'Comprimento',
    base: 'm',
    itens: {
      km: ['Quilômetro (km)', 1000],
      hm: ['Hectômetro (hm)', 100],
      dam: ['Decâmetro (dam)', 10],
      m: ['Metro (m)', 1],
      dm: ['Decímetro (dm)', 0.1],
      cm: ['Centímetro (cm)', 0.01],
      mm: ['Milímetro (mm)', 0.001],
      mi: ['Milha (mi)', 1609.344],
      pe: ['Pé (ft)', 0.3048],
      pol: ['Polegada (in)', 0.0254],
    },
  },
  massa: {
    nome: 'Massa',
    base: 'kg',
    itens: {
      t: ['Tonelada (t)', 1000],
      kg: ['Quilograma (kg)', 1],
      hg: ['Hectograma (hg)', 0.1],
      dag: ['Decagrama (dag)', 0.01],
      g: ['Grama (g)', 0.001],
      dg: ['Decigrama (dg)', 0.0001],
      cg: ['Centigrama (cg)', 0.00001],
      mg: ['Miligrama (mg)', 0.000001],
      lb: ['Libra (lb)', 0.45359237],
      oz: ['Onça (oz)', 0.028349523125],
    },
  },
  volume: {
    nome: 'Volume e capacidade',
    base: 'L',
    itens: {
      m3: ['Metro cúbico (m³)', 1000],
      L: ['Litro (L)', 1],
      dL: ['Decilitro (dL)', 0.1],
      cL: ['Centilitro (cL)', 0.01],
      mL: ['Mililitro (mL)', 0.001],
      cm3: ['Centímetro cúbico (cm³)', 0.001],
      dm3: ['Decímetro cúbico (dm³)', 1],
    },
  },
  area: {
    nome: 'Área',
    base: 'm2',
    itens: {
      km2: ['Quilômetro quadrado (km²)', 1e6],
      ha: ['Hectare (ha)', 1e4],
      m2: ['Metro quadrado (m²)', 1],
      dm2: ['Decímetro quadrado (dm²)', 0.01],
      cm2: ['Centímetro quadrado (cm²)', 1e-4],
      mm2: ['Milímetro quadrado (mm²)', 1e-6],
    },
  },
  tempo: {
    nome: 'Tempo',
    base: 's',
    itens: {
      ano: ['Ano (365 dias)', 31536000],
      semana: ['Semana', 604800],
      dia: ['Dia', 86400],
      h: ['Hora (h)', 3600],
      min: ['Minuto (min)', 60],
      s: ['Segundo (s)', 1],
      ms: ['Milissegundo (ms)', 0.001],
    },
  },
  velocidade: {
    nome: 'Velocidade',
    base: 'ms',
    itens: {
      kmh: ['Quilômetro por hora (km/h)', 1000 / 3600],
      ms: ['Metro por segundo (m/s)', 1],
      mph: ['Milha por hora (mph)', 1609.344 / 3600],
    },
  },
  temperatura: {
    nome: 'Temperatura',
    base: 'C',
    itens: { C: ['Celsius (°C)'], F: ['Fahrenheit (°F)'], K: ['Kelvin (K)'] },
  },
}

export function converter(categoria, valor, de, para) {
  const cat = UNIDADES[categoria]
  if (!cat || !cat.itens[de] || !cat.itens[para]) return NaN
  if (categoria === 'temperatura') {
    const c = de === 'C' ? valor : de === 'F' ? ((valor - 32) * 5) / 9 : valor - 273.15
    const r = para === 'C' ? c : para === 'F' ? (c * 9) / 5 + 32 : c + 273.15
    return arred(r)
  }
  return arred((valor * cat.itens[de][1]) / cat.itens[para][1])
}

// Juros simples: M = C × (1 + i × t)
export function jurosSimples({ capital, taxa, tempo }) {
  const juros = capital * (taxa / 100) * tempo
  return { juros: arred(juros, 2), montante: arred(capital + juros, 2) }
}
