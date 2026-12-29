// Roda depois de `vite build` e de scripts/gerar-simuladores.mjs: usa dist/calculadoras.html como
// molde e gera uma página estática por calculadora escolar (dist/calculadoras/<slug>.html) e a
// lista (dist/calculadoras/index.html). Depois ACRESCENTA essas URLs ao dist/sitemap.xml e uma
// seção ao dist/llms.txt que o gerador dos simuladores criou (não reescreve o que já está lá).
//
// Uso: node scripts/gerar-calculadoras.mjs [pasta-dist]
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { CALCULADORAS, HUB, FONTES, AVISO, ATUALIZADO_EM, GRUPOS, porSlug } from '../src/calculadoras/conteudo.js'
import { EXEMPLOS } from '../src/calculadoras/exemplos.js'

const SITE = 'https://mkcompras.com.br'
const NOME_SITE = 'MKcompras Calculadoras'
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.resolve(process.argv[2] || path.join(raiz, 'dist'))

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c')
const urlDe = (slug) => `${SITE}/calculadoras${slug ? `/${slug}` : ''}`
const DATA_ISO = ATUALIZADO_EM.split('/').reverse().join('-')
const ORGANIZACAO = { '@type': 'Organization', name: 'MKcompras', url: SITE + '/' }

function jsonLdPagina(c, trilha) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: trilha.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.nome, item: t.url })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: c.titulo,
      url: urlDe(c.slug),
      description: c.descricao,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Qualquer navegador',
      inLanguage: 'pt-BR',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
      publisher: ORGANIZACAO,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: c.tituloSeo,
      url: urlDe(c.slug),
      inLanguage: 'pt-BR',
      dateModified: DATA_ISO,
      isPartOf: { '@type': 'WebSite', name: NOME_SITE, url: urlDe() },
      publisher: ORGANIZACAO,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: c.faq.map((f) => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })),
    },
  ]
}

function cabecalho({ titulo, descricao, canonica, jsonLd }) {
  return [
    `<title>${esc(titulo)}</title>`,
    `<meta name="description" content="${esc(descricao)}" />`,
    `<link rel="canonical" href="${esc(canonica)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:site_name" content="${esc(NOME_SITE)}" />`,
    `<meta property="og:title" content="${esc(titulo)}" />`,
    `<meta property="og:description" content="${esc(descricao)}" />`,
    `<meta property="og:url" content="${esc(canonica)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />`,
    ...jsonLd.map((o) => `<script type="application/ld+json">${json(o)}</script>`),
  ].join('\n    ')
}

const topo = (atual) => `<header class="sim-topo">
      <a class="sim-logo" href="/">MKcompras</a>
      <nav aria-label="Principal">
        <a href="/calculadoras"${atual === 'hub' ? ' aria-current="page"' : ''}>Calculadoras</a>
        <a href="/simuladores">Simuladores</a>
        <a href="/">Converter link</a>
        <a href="/loja">Loja</a>
      </nav>
    </header>`

const rodape = `<footer class="sim-rodape">
      <p>MKcompras — calculadoras grátis para escola e faculdade.</p>
      <a href="/calculadoras">Todas as calculadoras</a><a href="/simuladores">Simuladores</a><a href="/sobre">Sobre</a><a href="/contato">Contato</a><a href="/termos">Termos de Uso</a><a href="/privacidade">Privacidade</a>
    </footer>`

const anuncio = (posicao) => `<div class="sim-anuncio" data-posicao="${posicao}" hidden></div>`
const atualizado = `<p class="sim-atualizado">Atualizado em <time datetime="${DATA_ISO}">${esc(ATUALIZADO_EM)}</time>.</p>`

function cartoes(lista) {
  return `<ul class="sim-cartoes">
${lista.map((c) => `        <li><a href="${c.url || `/calculadoras/${c.slug}`}"><strong>${esc(c.nome)}</strong><span>${esc(c.resumo)}</span></a></li>`).join('\n')}
      </ul>`
}

function exemploHtml(e) {
  const colunas = e.colunas || ['Item', 'Valor']
  return `<section class="sim-exemplo">
        <h2>${esc(e.titulo)}</h2>
        <p>${esc(e.intro)}</p>
        <div class="sim-tabela"><table>
          <thead><tr>${colunas.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
          <tbody>
${e.linhas.map((l) => `            <tr>${l.map((c, j) => (j === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join('')}</tr>`).join('\n')}
          </tbody>
        </table></div>
        <p>${esc(e.conclusao)}</p>
      </section>`
}

function secaoHtml(sec) {
  const corpo = sec.lista
    ? `<ul>${sec.lista.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
    : sec.paragrafos.map((p) => `<p>${esc(p)}</p>`).join('\n        ')
  return `<section>
        <h2>${esc(sec.titulo)}</h2>
        ${corpo}
      </section>`
}

function paginaCalculadora(c) {
  const relacionados = [...c.relacionados.map((r) => porSlug[r]).filter(Boolean), ...(c.externos || [])]
  const outros = CALCULADORAS.filter((o) => o.slug !== c.slug && !c.relacionados.includes(o.slug))
  const fontes = c.fontes.map((k) => FONTES[k]).filter(Boolean)
  const trilha = [
    { nome: 'Calculadoras', url: urlDe() },
    { nome: c.nome, url: urlDe(c.slug) },
  ]
  const head = cabecalho({ titulo: c.tituloSeo, descricao: c.descricao, canonica: urlDe(c.slug), jsonLd: jsonLdPagina(c, trilha) })
  const body = `${topo(c.slug)}
    <main class="sim-pagina">
      <nav class="sim-trilha" aria-label="Você está em"><a href="/calculadoras">Calculadoras</a> › ${esc(c.nome)}</nav>
      <h1>${esc(c.titulo)}</h1>
      ${atualizado}
      <p class="sim-resposta"><strong>Resposta rápida:</strong> ${esc(c.resposta)}</p>
      <p class="sim-intro">${esc(c.intro)}</p>
      <div id="calc" class="sim-calc"><noscript>Ative o JavaScript do navegador para usar a calculadora.</noscript></div>
      ${anuncio('apos-calculadora')}
      <article class="sim-artigo">
      ${EXEMPLOS[c.slug]().map(exemploHtml).join('\n      ')}
      ${c.secoes.map(secaoHtml).join('\n      ')}
      <section class="sim-faq">
        <h2>Perguntas frequentes</h2>
        ${c.faq.map((f) => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('\n        ')}
      </section>
      <section>
        <h2>Calculadoras relacionadas</h2>
        ${cartoes(relacionados)}
      </section>
      <p class="sim-aviso">${esc(AVISO)}</p>
      ${
        fontes.length
          ? `<section class="sim-fontes">
        <h2>Fontes</h2>
        <ul>${fontes.map((f) => `<li><a href="${esc(f.url)}" rel="nofollow noopener" target="_blank">${esc(f.nome)}</a></li>`).join('')}</ul>
      </section>`
          : ''
      }
      </article>
      ${anuncio('fim-da-pagina')}
      <section>
        <h2>Outras calculadoras</h2>
        ${cartoes(outros)}
      </section>
    </main>
    ${rodape}`
  return { head, body, calc: c.slug }
}

function paginaHub() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: CALCULADORAS.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.nome, url: urlDe(c.slug) })),
    },
  ]
  const head = cabecalho({ titulo: HUB.tituloSeo, descricao: HUB.descricao, canonica: urlDe(), jsonLd })
  const blocos = GRUPOS.map(
    ([g, nome], i) => `<h2>${esc(nome)}</h2>
      ${cartoes(CALCULADORAS.filter((c) => c.grupo === g))}${i === 0 ? `\n      ${anuncio('meio-da-lista')}` : ''}`
  ).join('\n      ')
  const body = `${topo('hub')}
    <main class="sim-pagina">
      <h1>${esc(HUB.titulo)}</h1>
      ${atualizado}
      <p class="sim-intro">${esc(HUB.intro)}</p>
      ${blocos}
      <h2>Para o bolso</h2>
      <p>Rescisão, salário líquido, férias, juros compostos e investimentos estão nos <a href="/simuladores">simuladores de dinheiro e trabalho</a>.</p>
      <p class="sim-aviso">${esc(AVISO)}</p>
    </main>
    ${rodape}`
  return { head, body, calc: '' }
}

function montar(molde, { head, body, calc }) {
  if (!molde.includes('<!--CALC_HEAD-->') || !molde.includes('<!--CALC_BODY-->')) {
    throw new Error('Molde sem os marcadores <!--CALC_HEAD--> e <!--CALC_BODY-->')
  }
  return molde
    .replace('<!--CALC_HEAD-->', head)
    .replace('<!--CALC_BODY-->', body)
    .replace('data-calculadora=""', `data-calculadora="${esc(calc)}"`)
}

// Acrescenta as URLs das calculadoras ao sitemap que o gerador dos simuladores criou.
async function acrescentarSitemap() {
  const arquivo = path.join(dist, 'sitemap.xml')
  const urls = [urlDe(), ...CALCULADORAS.map((c) => urlDe(c.slug))]
  const linhas = urls.map((u) => `  <url><loc>${u}</loc><lastmod>${DATA_ISO}</lastmod></url>`).join('\n')
  let xml = existsSync(arquivo)
    ? await readFile(arquivo, 'utf8')
    : '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n'
  xml = xml.replace(/\n?\s*<url><loc>https:\/\/mkcompras\.com\.br\/calculadoras[^\n]*<\/url>/g, '')
  if (!xml.includes('</urlset>')) throw new Error('sitemap.xml sem </urlset>')
  xml = xml.replace('</urlset>', `${linhas}\n</urlset>`)
  await writeFile(arquivo, xml)
}

async function acrescentarLlms() {
  const arquivo = path.join(dist, 'llms.txt')
  const atual = existsSync(arquivo) ? await readFile(arquivo, 'utf8') : `# MKcompras\n`
  const marca = '## Calculadoras para escola e faculdade'
  const secao = `${marca}

Calculadoras grátis para estudantes, com a conta passo a passo e exemplos resolvidos. Lista: ${urlDe()}

${CALCULADORAS.map((c) => `- [${c.nome}](${urlDe(c.slug)}): ${c.resposta}`).join('\n')}
`
  const base = atual.includes(marca) ? atual.slice(0, atual.indexOf(marca)).trimEnd() + '\n' : atual
  await writeFile(arquivo, `${base.trimEnd()}\n\n${secao}`)
}

const arquivoMolde = path.join(dist, 'calculadoras.html')
const molde = await readFile(arquivoMolde, 'utf8')
await mkdir(path.join(dist, 'calculadoras'), { recursive: true })
const repetidos = CALCULADORAS.map((c) => c.slug).filter((s, i, a) => a.indexOf(s) !== i)
if (repetidos.length) throw new Error(`Endereços repetidos: ${repetidos.join(', ')}`)
await writeFile(path.join(dist, 'calculadoras', 'index.html'), montar(molde, paginaHub()))
for (const c of CALCULADORAS) {
  await writeFile(path.join(dist, 'calculadoras', `${c.slug}.html`), montar(molde, paginaCalculadora(c)))
}
await acrescentarSitemap()
await acrescentarLlms()
await rm(arquivoMolde)
console.log(`Calculadoras: ${CALCULADORAS.length} páginas + lista geradas em ${path.relative(raiz, dist) || dist}`)
