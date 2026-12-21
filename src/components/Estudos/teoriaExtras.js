/**
 * Extras do texto de teoria (data/teoria/*.md):
 *
 * 1. Perguntas rápidas: um bloco cercado com a linguagem "pergunta", em qualquer cartão (####):
 *
 *    ```pergunta
 *    ?: Enunciado da pergunta
 *    - alternativa errada
 *    + alternativa certa
 *    - alternativa errada
 *    !: Explicação mostrada depois da resposta
 *    ```
 *
 * 2. Links para a lei: citações como "CTN, art. 142", "art. 150, § 4º, do CTN", "art. 150 da CF" ou
 *    "Lei 8.137/1990" viram links para o texto no Planalto (no artigo, quando a página tem a marcação).
 */

const BLOCO = /```pergunta\s*\n([\s\S]*?)```/g

/** { md sem os blocos, perguntas: [{ enunciado, opcoes: [{ valor, texto }], correta, explicacao }] } */
export function separarPerguntas(md = '') {
  const perguntas = []
  const limpo = String(md).replace(BLOCO, (_, corpo) => {
    let enunciado = ''
    let explicacao = ''
    const opcoes = []
    let correta = null
    for (const linha of corpo.split('\n').map((l) => l.trim()).filter(Boolean)) {
      if (linha.startsWith('?:')) enunciado = linha.slice(2).trim()
      else if (linha.startsWith('!:')) explicacao = linha.slice(2).trim()
      else if (/^[-+] /.test(linha)) {
        const valor = opcoes.length
        opcoes.push({ valor, texto: linha.slice(2).trim() })
        if (linha[0] === '+') correta = valor
      }
    }
    if (enunciado && opcoes.length >= 2 && correta != null) perguntas.push({ enunciado, opcoes, correta, explicacao, autoral: true })
    return ''
  })
  return { md: limpo.replace(/\n{3,}/g, '\n\n').trim(), perguntas }
}

const P = 'https://www.planalto.gov.br/ccivil_03'
const num = (n) => n.replace('.', '\\.')
/** "Lei 8.137/1990", "Lei nº 8.137/90", "LC 118/2005"... */
const norma = (tipo, n, ano) => `${tipo} (?:n[º°.]? ?)?${num(n)}/(?:${ano.slice(0, 2)})?${ano.slice(2)}`

/** Leis citadas na teoria: como aparecem no texto → página do Planalto */
export const LEIS = [
  { nome: 'CTN', re: 'CTN', url: `${P}/leis/l5172compilado.htm` },
  { nome: 'CF', re: 'CF(?:/88)?', url: `${P}/constituicao/constituicaocompilado.htm` },
  { nome: 'CP', re: 'CP|Código Penal', url: `${P}/decreto-lei/del2848compilado.htm` },
  { nome: 'CLT', re: 'CLT', url: `${P}/decreto-lei/del5452.htm` },
  { nome: 'LINDB', re: 'LINDB', url: `${P}/decreto-lei/del4657compilado.htm` },
  { nome: 'Lei 8.742/1993', re: `${norma('Lei', '8.742', '1993')}|LOAS`, url: `${P}/leis/l8742.htm` },
  { nome: 'Lei 8.137/1990', re: norma('Lei', '8.137', '1990'), url: `${P}/leis/l8137.htm` },
  { nome: 'Lei 8.212/1991', re: norma('Lei', '8.212', '1991'), url: `${P}/leis/l8212cons.htm` },
  { nome: 'Lei 8.213/1991', re: norma('Lei', '8.213', '1991'), url: `${P}/leis/l8213cons.htm` },
  { nome: 'Decreto 3.048/1999', re: norma('Decreto', '3.048', '1999'), url: `${P}/decreto/d3048.htm` },
  { nome: 'Lei 4.320/1964', re: norma('Lei', '4.320', '1964'), url: `${P}/leis/l4320.htm` },
  { nome: 'Lei 9.784/1999', re: norma('Lei', '9.784', '1999'), url: `${P}/leis/l9784.htm` },
  { nome: 'Lei 8.112/1990', re: norma('Lei', '8.112', '1990'), url: `${P}/leis/l8112cons.htm` },
  { nome: 'Lei 8.429/1992', re: norma('Lei', '8.429', '1992'), url: `${P}/leis/l8429.htm` },
  { nome: 'Lei 14.133/2021', re: norma('Lei', '14.133', '2021'), url: `${P}/_ato2019-2022/2021/lei/l14133.htm` },
  { nome: 'Lei 13.709/2018', re: `${norma('Lei', '13.709', '2018')}|LGPD`, url: `${P}/_ato2015-2018/2018/lei/l13709.htm` },
  { nome: 'Lei 12.846/2013', re: norma('Lei', '12.846', '2013'), url: `${P}/_ato2011-2014/2013/lei/l12846.htm` },
  { nome: 'Lei 13.303/2016', re: norma('Lei', '13.303', '2016'), url: `${P}/_ato2015-2018/2016/lei/l13303.htm` },
  { nome: 'DL 200/1967', re: `${norma('Decreto-Lei', '200', '1967')}|${norma('DL', '200', '1967')}`, url: `${P}/decreto-lei/del0200.htm` },
  { nome: 'Lei 10.666/2003', re: norma('Lei', '10.666', '2003'), url: `${P}/leis/2003/l10.666.htm` },
  { nome: 'Lei 10.779/2003', re: norma('Lei', '10.779', '2003'), url: `${P}/leis/2003/l10.779.htm` },
  { nome: 'Lei 6.830/1980', re: `${norma('Lei', '6.830', '1980')}|LEF`, url: `${P}/leis/l6830.htm` },
  { nome: 'Lei 9.430/1996', re: norma('Lei', '9.430', '1996'), url: `${P}/leis/l9430.htm` },
  { nome: 'Lei 9.532/1997', re: norma('Lei', '9.532', '1997'), url: `${P}/leis/l9532.htm` },
  { nome: 'Lei 8.009/1990', re: norma('Lei', '8.009', '1990'), url: `${P}/leis/l8009.htm` },
  { nome: 'Lei 8.397/1992', re: norma('Lei', '8.397', '1992'), url: `${P}/leis/l8397.htm` },
  { nome: 'Lei 6.404/1976', re: norma('Lei', '6.404', '1976'), url: `${P}/leis/l6404consol.htm` },
  { nome: 'Lei 10.684/2003', re: norma('Lei', '10.684', '2003'), url: `${P}/leis/2003/l10.684.htm` },
  { nome: 'Lei 11.101/2005', re: norma('Lei', '11.101', '2005'), url: `${P}/_ato2004-2006/2005/lei/l11101.htm` },
  { nome: 'Lei 13.988/2020', re: norma('Lei', '13.988', '2020'), url: `${P}/_ato2019-2022/2020/lei/l13988.htm` },
  { nome: 'Lei 14.689/2023', re: norma('Lei', '14.689', '2023'), url: `${P}/_ato2023-2026/2023/lei/l14689.htm` },
  { nome: 'Decreto 70.235/1972', re: norma('Decreto', '70.235', '1972'), url: `${P}/decreto/d70235cons.htm` },
  { nome: 'Regulamento Aduaneiro', re: `${norma('Decreto', '6.759', '2009')}|RA`, url: `${P}/_ato2007-2010/2009/decreto/d6759.htm` },
  { nome: 'DL 37/1966', re: norma('(?:DL|Decreto-Lei)', '37', '1966'), url: `${P}/decreto-lei/del0037.htm` },
  { nome: 'DL 1.455/1976', re: norma('(?:DL|Decreto-Lei)', '1.455', '1976'), url: `${P}/decreto-lei/del1455.htm` },
  { nome: 'DL 1.578/1977', re: norma('(?:DL|Decreto-Lei)', '1.578', '1977'), url: `${P}/decreto-lei/del1578.htm` },
  { nome: 'DL 288/1967', re: norma('(?:DL|Decreto-Lei)', '288', '1967'), url: `${P}/decreto-lei/del0288.htm` },
  { nome: 'Lei 9.611/1998', re: norma('Lei', '9.611', '1998'), url: `${P}/leis/l9611.htm` },
  { nome: 'Lei 9.716/1998', re: norma('Lei', '9.716', '1998'), url: `${P}/leis/l9716.htm` },
  { nome: 'Lei 9.019/1995', re: norma('Lei', '9.019', '1995'), url: `${P}/leis/l9019.htm` },
  { nome: 'Lei 10.833/2003', re: norma('Lei', '10.833', '2003'), url: `${P}/leis/2003/l10.833.htm` },
  { nome: 'Lei 10.865/2004', re: norma('Lei', '10.865', '2004'), url: `${P}/_ato2004-2006/2004/lei/l10.865.htm` },
  { nome: 'Lei 11.033/2004', re: norma('Lei', '11.033', '2004'), url: `${P}/_ato2004-2006/2004/lei/l11033.htm` },
  { nome: 'Lei 11.488/2007', re: norma('Lei', '11.488', '2007'), url: `${P}/_ato2007-2010/2007/lei/l11488.htm` },
  { nome: 'Lei 11.508/2007', re: norma('Lei', '11.508', '2007'), url: `${P}/_ato2007-2010/2007/lei/l11508.htm` },
  { nome: 'MP 2.158-35/2001', re: norma('MP', '2.158-35', '2001'), url: `${P}/mpv/2158-35.htm` },
  { nome: 'Lei 7.713/1988', re: norma('Lei', '7.713', '1988'), url: `${P}/leis/l7713.htm` },
  { nome: 'Lei 7.689/1988', re: norma('Lei', '7.689', '1988'), url: `${P}/leis/l7689.htm` },
  { nome: 'Lei 8.894/1994', re: norma('Lei', '8.894', '1994'), url: `${P}/leis/l8894.htm` },
  { nome: 'Lei 9.249/1995', re: norma('Lei', '9.249', '1995'), url: `${P}/leis/l9249.htm` },
  { nome: 'Lei 9.250/1995', re: norma('Lei', '9.250', '1995'), url: `${P}/leis/l9250.htm` },
  { nome: 'Lei 9.316/1996', re: norma('Lei', '9.316', '1996'), url: `${P}/leis/l9316.htm` },
  { nome: 'Lei 9.393/1996', re: norma('Lei', '9.393', '1996'), url: `${P}/leis/l9393.htm` },
  { nome: 'Lei 9.718/1998', re: norma('Lei', '9.718', '1998'), url: `${P}/leis/l9718compilada.htm` },
  { nome: 'Lei 9.779/1999', re: norma('Lei', '9.779', '1999'), url: `${P}/leis/l9779.htm` },
  { nome: 'Lei 10.168/2000', re: norma('Lei', '10.168', '2000'), url: `${P}/leis/l10168.htm` },
  { nome: 'Lei 10.336/2001', re: norma('Lei', '10.336', '2001'), url: `${P}/leis/leis_2001/l10336.htm` },
  { nome: 'Lei 10.637/2002', re: norma('Lei', '10.637', '2002'), url: `${P}/leis/2002/l10637.htm` },
  { nome: 'Lei 11.196/2005', re: norma('Lei', '11.196', '2005'), url: `${P}/_ato2004-2006/2005/lei/l11196.htm` },
  { nome: 'Lei 11.250/2005', re: norma('Lei', '11.250', '2005'), url: `${P}/_ato2004-2006/2005/lei/l11250.htm` },
  { nome: 'Lei 11.457/2007', re: norma('Lei', '11.457', '2007'), url: `${P}/_ato2007-2010/2007/lei/l11457.htm` },
  { nome: 'Lei 12.546/2011', re: norma('Lei', '12.546', '2011'), url: `${P}/_ato2011-2014/2011/lei/l12546.htm` },
  { nome: 'Lei 12.973/2014', re: norma('Lei', '12.973', '2014'), url: `${P}/_ato2011-2014/2014/lei/l12973.htm` },
  { nome: 'Lei 13.259/2016', re: norma('Lei', '13.259', '2016'), url: `${P}/_ato2015-2018/2016/lei/l13259.htm` },
  { nome: 'DL 57/1966', re: norma('(?:DL|Decreto-Lei)', '57', '1966'), url: `${P}/decreto-lei/del0057.htm` },
  { nome: 'DL 1.598/1977', re: norma('(?:DL|Decreto-Lei)', '1.598', '1977'), url: `${P}/decreto-lei/del1598.htm` },
  { nome: 'LC 150/2015', re: norma('LC', '150', '2015'), url: `${P}/leis/lcp/lcp150.htm` },
  { nome: 'RIPI', re: `${norma('Decreto', '7.212', '2010')}|RIPI`, url: `${P}/_ato2007-2010/2010/decreto/d7212.htm` },
  { nome: 'RIOF', re: norma('Decreto', '6.306', '2007'), url: `${P}/_ato2007-2010/2007/decreto/d6306.htm` },
  { nome: 'RIR/2018', re: `${norma('Decreto', '9.580', '2018')}|RIR(?:/2018)?`, url: `${P}/_ato2015-2018/2018/decreto/d9580.htm` },
  { nome: 'EC 132/2023', re: norma('EC', '132', '2023'), url: `${P}/constituicao/emendas/emc/emc132.htm` },
  // leis complementares: o Planalto usa sempre o mesmo caminho
  ...[['101', '2000'], ['104', '2001'], ['105', '2001'], ['116', '2003'], ['118', '2005'], ['123', '2006'], ['187', '2021'], ['200', '2023'], ['214', '2025']].map(([n, ano]) => ({
    nome: `LC ${n}/${ano}`,
    re: n === '101' ? `${norma('LC', n, ano)}|LRF` : norma('LC', n, ano),
    url: `${P}/leis/lcp/lcp${n}.htm`,
  })),
]

const NOMES = `(?<![\\wÀ-ú])(?:${LEIS.map((l) => l.re).join('|')})(?![\\wÀ-ú])`
const ART = String.raw`arts?\. (\d+)[º°]?(?:-[A-Z](?![\wÀ-ú]))?`
// citação completa: "CTN, art. 142" | "art. 150, § 4º, do CTN" | "Lei 8.137/1990" (sozinha)
const CITACAO = new RegExp(
  `(?<lei1>${NOMES}),? ${ART.replace('(\\d+)', '(?<art1>\\d+)')}` +
    `|${ART.replace('(\\d+)', '(?<art2>\\d+)')}(?:[^\\n()\\[\\]]{0,40}?),? d[oa] (?<lei2>${NOMES})` +
    // os códigos sozinhos ("o CTN", "a CF") não viram link: só quando citam artigo
    `|(?<lei3>(?<![\\wÀ-ú])(?:${LEIS.filter((l) => !['CTN', 'CF', 'CP', 'CLT', 'LINDB', 'Lei 8.742/1993'].includes(l.nome)).map((l) => l.re).join('|')})(?![\\wÀ-ú]))` +
    `|(?<art3>${ART.replace('(\\d+)', '\\d+')})`,
  'g'
)
const ARTIGO = /arts?\. (\d+)[º°]?(?:-([A-Z]))?/
/** âncora do artigo no Planalto: art. 185-A → #art185a */
const ancora = (texto) => {
  const m = ARTIGO.exec(texto)
  return m ? `${m[1]}${(m[2] || '').toLowerCase()}` : null
}
// "Lei 8.009/1990, art. 3º" de uma lei fora da lista: o artigo não é da lei do contexto
const OUTRA_NORMA = /(?:Lei|LC|Decreto|Decreto-Lei|DL|MP|EC|ADCT|Código|CPC|CC|Resolução|Portaria|IN|Súmula|Tema)[^()[\]\n]{0,25},? $/

const leiDe = (texto) => LEIS.find((l) => new RegExp(`^(?:${l.re})$`).test(texto))
const urlDe = (lei, texto) => {
  const a = texto && ancora(texto)
  return a ? `${lei.url}#art${a}` : lei.url
}

/**
 * Põe link nas citações de lei, sem mexer em links que já existem nem em blocos de código.
 * "art. 150" sem a lei vai para a última lei citada antes no mesmo texto (CTN, art. 113 ... art. 114)
 * ou, antes de qualquer citação, para a lei padrão (o nome em LEIS da lei principal do tópico).
 */
export function linkarLeis(md = '', padrao = null) {
  let contexto = (padrao && LEIS.find((l) => l.nome === padrao)) || null
  return String(md)
    .split(/(```[\s\S]*?```|\[[^\]]*\]\([^)]*\))/g)
    .map((parte, i) => {
      if (i % 2 === 1) return parte
      return parte.replace(CITACAO, (texto, ...args) => {
        const g = args.at(-1)
        const pos = args.at(-3)
        if (g.art3) {
          if (OUTRA_NORMA.test(parte.slice(Math.max(0, pos - 40), pos))) {
            contexto = null
            return texto
          }
          if (!contexto) return texto
          return `[${texto}](${urlDe(contexto, texto)})`
        }
        const lei = leiDe(g.lei1 || g.lei2 || g.lei3 || '')
        if (!lei) return texto
        // só a citação com artigo muda o contexto: "a LC 118/2005 mudou..." não faz o próximo "art." ser dela
        if (!g.lei3) contexto = lei
        return `[${texto}](${urlDe(lei, g.art1 || g.art2 ? texto.slice(texto.search(/arts?\. /)) : null)})`
      })
    })
    .join('')
}

/** Nome (em LEIS) da primeira lei citada com artigo: a lei principal de um tópico */
export function leiPrincipal(md = '') {
  for (const m of String(md).matchAll(CITACAO)) {
    const lei = leiDe(m.groups.lei1 || m.groups.lei2 || '')
    if (lei) return lei.nome
  }
  return null
}

/** Links de lei de um texto já linkado: [{ rotulo, url }], sem repetir */
export function leisCitadas(md = '') {
  const vistos = new Map()
  for (const m of String(md).matchAll(/\[([^\]]+)\]\((https:\/\/www\.planalto\.gov\.br\/[^)]+)\)/g)) if (!vistos.has(m[2])) vistos.set(m[2], m[1])
  return [...vistos].map(([url, rotulo]) => ({ url, rotulo }))
}
