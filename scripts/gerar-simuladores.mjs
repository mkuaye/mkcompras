// Roda depois do `vite build`: usa dist/simuladores.html como molde e gera uma página
// estática por simulador (dist/simuladores/<slug>.html), a lista (dist/simuladores/index.html)
// e o dist/sitemap.xml. O texto fica no HTML para o Google ler; a calculadora é montada
// pelo React dentro de <div id="calc">.
//
// Uso: node scripts/gerar-simuladores.mjs [pasta-dist]
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SIMULADORES, HUB, SITE, porSlug } from '../src/simuladores/conteudo.js'
import { FONTES, ATUALIZADO_EM, ANO } from '../src/simuladores/tabelas.js'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.resolve(process.argv[2] || path.join(raiz, 'dist'))

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c')
const urlDe = (slug) => `${SITE.url}/simuladores${slug ? `/${slug}` : ''}`

function cabecalho({ titulo, descricao, canonica, jsonLd }) {
  return [
    `<title>${esc(titulo)}</title>`,
    `<meta name="description" content="${esc(descricao)}" />`,
    `<link rel="canonical" href="${esc(canonica)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:site_name" content="${esc(SITE.nome)}" />`,
    `<meta property="og:title" content="${esc(titulo)}" />`,
    `<meta property="og:description" content="${esc(descricao)}" />`,
    `<meta property="og:url" content="${esc(canonica)}" />`,
    ...jsonLd.map((o) => `<script type="application/ld+json">${json(o)}</script>`),
  ].join('\n    ')
}

const topo = (atual) => `<header class="sim-topo">
      <a class="sim-logo" href="/">MKcompras</a>
      <nav aria-label="Principal">
        <a href="/simuladores"${atual === 'hub' ? ' aria-current="page"' : ''}>Simuladores</a>
        <a href="/">Converter link</a>
        <a href="/loja">Loja</a>
      </nav>
    </header>`

const rodape = `<footer class="sim-rodape">
      <p>MKcompras — simuladores grátis com as regras de ${ANO}.</p>
      <a href="/simuladores">Todos os simuladores</a><a href="/termos">Termos de Uso</a><a href="/privacidade">Privacidade</a>
    </footer>`

const anuncio = (posicao) => `<div class="sim-anuncio" data-posicao="${posicao}" hidden></div>`

function cartoes(lista) {
  return `<ul class="sim-cartoes">
${lista.map((s) => `        <li><a href="/simuladores/${s.slug}"><strong>${esc(s.nome)}</strong><span>${esc(s.resumo)}</span></a></li>`).join('\n')}
      </ul>`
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

function paginaSimulador(s) {
  const fontes = s.fontes.map((k) => FONTES[k]).filter(Boolean)
  const relacionados = s.relacionados.map((r) => porSlug[r]).filter(Boolean)
  const outros = SIMULADORES.filter((o) => o.slug !== s.slug && !s.relacionados.includes(o.slug))
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Simuladores', item: urlDe() },
        { '@type': 'ListItem', position: 2, name: s.nome, item: urlDe(s.slug) },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: s.faq.map((f) => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })),
    },
  ]
  const head = cabecalho({ titulo: s.tituloSeo, descricao: s.descricao, canonica: urlDe(s.slug), jsonLd })
  const body = `${topo(s.slug)}
    <main class="sim-pagina">
      <nav class="sim-trilha" aria-label="Você está em"><a href="/simuladores">Simuladores</a> › ${esc(s.nome)}</nav>
      <h1>${esc(s.titulo)}</h1>
      <p class="sim-intro">${esc(s.intro)}</p>
      <div id="calc" class="sim-calc"><noscript>Ative o JavaScript do navegador para usar a calculadora.</noscript></div>
      ${anuncio('apos-calculadora')}
      <article class="sim-artigo">
      ${s.secoes.map(secaoHtml).join('\n      ')}
      <section class="sim-faq">
        <h2>Perguntas frequentes</h2>
        ${s.faq.map((f) => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('\n        ')}
      </section>
      ${
        relacionados.length
          ? `<section>
        <h2>Simuladores relacionados</h2>
        ${cartoes(relacionados)}
      </section>`
          : ''
      }
      <p class="sim-aviso">${esc(SITE.aviso)} Tabelas atualizadas em ${esc(ATUALIZADO_EM)}.</p>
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
        <h2>Outros simuladores</h2>
        ${cartoes(outros)}
      </section>
    </main>
    ${rodape}`
  return { head, body }
}

function paginaHub() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: SIMULADORES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.nome, url: urlDe(s.slug) })),
    },
  ]
  const head = cabecalho({ titulo: HUB.tituloSeo, descricao: HUB.descricao, canonica: urlDe(), jsonLd })
  const trabalho = SIMULADORES.filter((s) => s.grupo === 'trabalho')
  const financas = SIMULADORES.filter((s) => s.grupo === 'financas')
  const body = `${topo('hub')}
    <main class="sim-pagina">
      <h1>${esc(HUB.titulo)}</h1>
      <p class="sim-intro">${esc(HUB.intro)}</p>
      <h2>Trabalho e salário</h2>
      ${cartoes(trabalho)}
      ${anuncio('meio-da-lista')}
      <h2>Dinheiro e investimentos</h2>
      ${cartoes(financas)}
      <p class="sim-aviso">${esc(SITE.aviso)}</p>
    </main>
    ${rodape}`
  return { head, body }
}

function montar(molde, { head, body }, slug) {
  if (!molde.includes('<!--SIM_HEAD-->') || !molde.includes('<!--SIM_BODY-->')) {
    throw new Error('Molde sem os marcadores <!--SIM_HEAD--> e <!--SIM_BODY-->')
  }
  return molde
    .replace('<!--SIM_HEAD-->', head)
    .replace('<!--SIM_BODY-->', body)
    .replace('data-simulador=""', `data-simulador="${esc(slug)}"`)
}

function sitemap() {
  const hoje = new Date().toISOString().slice(0, 10)
  const urls = [SITE.url + '/', urlDe(), ...SIMULADORES.map((s) => urlDe(s.slug))]
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${hoje}</lastmod></url>`).join('\n')}
</urlset>
`
}

const arquivoMolde = path.join(dist, 'simuladores.html')
const molde = await readFile(arquivoMolde, 'utf8')
await mkdir(path.join(dist, 'simuladores'), { recursive: true })
await writeFile(path.join(dist, 'simuladores', 'index.html'), montar(molde, paginaHub(), ''))
for (const s of SIMULADORES) {
  await writeFile(path.join(dist, 'simuladores', `${s.slug}.html`), montar(molde, paginaSimulador(s), s.slug))
}
await writeFile(path.join(dist, 'sitemap.xml'), sitemap())
await rm(arquivoMolde)
console.log(`Simuladores: ${SIMULADORES.length} páginas + lista geradas em ${path.relative(raiz, dist) || dist}`)
