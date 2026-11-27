/**
 * Extrai o texto de um PDF (provas e gabaritos oficiais), página por página.
 * Uso: node scripts/pdf-texto.mjs arquivo.pdf [saida.txt]
 *
 * As linhas são remontadas pela posição do texto na página, para manter a ordem de leitura
 * (inclusive em provas de duas colunas, que são lidas coluna por coluna).
 */
import { readFile, writeFile } from 'fs/promises'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

/**
 * Junta os pedaços de uma linha. Só põe espaço quando há distância entre eles: alguns PDFs (FGV)
 * quebram palavras em vários pedaços colados ("tribut" + "ação") e trazem os espaços como itens à parte.
 */
function juntarPedacos(ps) {
  let s = ''
  let fim = null
  for (const p of ps) {
    if (s && fim != null && p.x - fim > p.h * 0.1 && !/\s$/.test(s) && !/^\s/.test(p.t)) s += ' '
    s += p.t
    fim = p.x + p.w
  }
  return s
    .replace(/[-]/g, (c) => SIMBOLO[c.charCodeAt(0) - 0xf000] ?? c)
    .replace(/\s+/g, ' ')
    .trim()
}

// Fontes Symbol/Wingdings chegam como caracteres de uso privado (U+F0xx): letras gregas e marcadores
const SIMBOLO = {
  0x61: 'α', 0x62: 'β', 0x63: 'χ', 0x64: 'δ', 0x65: 'ε', 0x66: 'φ', 0x67: 'γ', 0x6c: 'λ', 0x6d: 'μ', 0x70: 'π', 0x71: 'θ', 0x72: 'ρ', 0x73: 'σ', 0x74: 'τ',
  0x44: 'Δ', 0x53: 'Σ', 0xa3: '≤', 0xb3: '≥', 0xb1: '±', 0xb4: '×', 0xb8: '÷', 0xb9: '≠', 0xbb: '≈', 0xd6: '√',
  0x20: ' ', 0x9f: '•', 0xa7: '•', 0xb7: '•', 0xfc: '✓',
}

export async function textoDoPdf(caminho) {
  const dados = new Uint8Array(await readFile(caminho))
  const pdf = await getDocument({ data: dados, useSystemFonts: true, verbosity: 0 }).promise
  const paginas = []
  for (let n = 1; n <= pdf.numPages; n++) {
    const pagina = await pdf.getPage(n)
    const { width } = pagina.getViewport({ scale: 1 })
    const { items } = await pagina.getTextContent()
    const pedacos = items.filter((i) => i.str.trim()).map((i) => ({ x: i.transform[4], y: i.transform[5], t: i.str, w: i.width, h: Math.abs(i.transform[0]) || i.height || 10 }))
    // Duas colunas: se quase nada cruza o meio da página, lê a esquerda e depois a direita
    const meio = width / 2
    const cruzam = pedacos.filter((p) => p.x < meio - 5 && p.x + p.w > meio + 5).length
    const duasColunas = pedacos.length > 40 && cruzam / pedacos.length < 0.05
    const colunas = duasColunas ? [pedacos.filter((p) => p.x < meio), pedacos.filter((p) => p.x >= meio)] : [pedacos]
    const linhas = []
    for (const col of colunas) {
      const porLinha = new Map()
      for (const p of col) {
        const chave = [...porLinha.keys()].find((y) => Math.abs(y - p.y) < 2.5) ?? p.y
        if (!porLinha.has(chave)) porLinha.set(chave, [])
        porLinha.get(chave).push(p)
      }
      ;[...porLinha.entries()]
        .sort((a, b) => b[0] - a[0])
        .forEach(([, ps]) => linhas.push(juntarPedacos(ps.sort((a, b) => a.x - b.x))))
    }
    paginas.push(linhas.join('\n'))
  }
  return paginas
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/').replace(/^([A-Za-z]):/, '/$1:')}` || process.argv[1]?.endsWith('pdf-texto.mjs')) {
  const [, , entrada, saida] = process.argv
  if (!entrada) {
    console.error('Uso: node scripts/pdf-texto.mjs arquivo.pdf [saida.txt]')
    process.exit(1)
  }
  const paginas = await textoDoPdf(entrada)
  const texto = paginas.map((p, i) => `=== página ${i + 1} ===\n${p}`).join('\n\n')
  if (saida) await writeFile(saida, texto)
  else console.log(texto)
}
