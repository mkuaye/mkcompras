// Roda depois do `vite build`: usa dist/simuladores.html como molde e gera uma página
// estática por simulador (dist/simuladores/<slug>.html), as páginas de casos específicos
// (src/simuladores/variacoes.js), a lista (dist/simuladores/index.html), o dist/sitemap.xml
// e o dist/llms.txt. O texto fica no HTML para o Google e as ferramentas de IA lerem;
// a calculadora é montada pelo React dentro de <div id="calc">.
//
// Uso: node scripts/gerar-simuladores.mjs [pasta-dist]
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SIMULADORES, HUB, SITE, porSlug } from '../src/simuladores/conteudo.js'
import { FONTES, ATUALIZADO_EM, ANO } from '../src/simuladores/tabelas.js'
import { EXEMPLOS, respostaDe } from '../src/simuladores/exemplos.js'
import { VARIACOES, variacoesDe } from '../src/simuladores/variacoes.js'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.resolve(process.argv[2] || path.join(raiz, 'dist'))

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c')
const urlDe = (slug) => `${SITE.url}/simuladores${slug ? `/${slug}` : ''}`
// "28/12/2026" -> "2026-12-28"
const DATA_ISO = ATUALIZADO_EM.split('/').reverse().join('-')
const todasPaginas = [...SIMULADORES, ...VARIACOES]
const paginaPorSlug = Object.fromEntries(todasPaginas.map((p) => [p.slug, p]))

const ORGANIZACAO = { '@type': 'Organization', name: 'MKcompras', url: SITE.url + '/' }

function jsonLdPagina(p, trilha) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: trilha.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.nome, item: t.url })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: p.titulo,
      url: urlDe(p.slug),
      description: p.descricao,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Qualquer navegador',
      inLanguage: 'pt-BR',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
      publisher: ORGANIZACAO,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: p.tituloSeo,
      url: urlDe(p.slug),
      inLanguage: 'pt-BR',
      dateModified: DATA_ISO,
      isPartOf: { '@type': 'WebSite', name: SITE.nome, url: urlDe() },
      publisher: ORGANIZACAO,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })),
    },
  ]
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

const atualizado = `<p class="sim-atualizado">Atualizado em <time datetime="${DATA_ISO}">${esc(ATUALIZADO_EM)}</time>, com as tabelas de ${ANO}.</p>`
const resposta = (texto) => (texto ? `<p class="sim-resposta"><strong>Resposta rápida:</strong> ${esc(texto)}</p>` : '')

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
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />`,
    ...jsonLd.map((o) => `<script type="application/ld+json">${json(o)}</script>`),
  ].join('\n    ')
}

const topo = (atual) => `<header class="sim-topo">
      <a class="sim-logo" href="/">MKcompras</a>
      <nav aria-label="Principal">
        <a href="/simuladores"${atual === 'hub' ? ' aria-current="page"' : ''}>Simuladores</a>
        <a href="/calculadoras">Calculadoras</a>
        <a href="/">Converter link</a>
        <a href="/loja">Loja</a>
      </nav>
    </header>`

const rodape = `<footer class="sim-rodape">
      <p>MKcompras — simuladores grátis com as regras de ${ANO}.</p>
      <a href="/simuladores">Todos os simuladores</a><a href="/calculadoras">Calculadoras escolares</a><a href="/sobre">Sobre</a><a href="/contato">Contato</a><a href="/termos">Termos de Uso</a><a href="/privacidade">Privacidade</a>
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

function corpoPagina(p, { trilhaHtml, exemplos, resp, relacionados, casos, outros }) {
  const fontes = p.fontes.map((k) => FONTES[k]).filter(Boolean)
  return `${topo(p.slug)}
    <main class="sim-pagina">
      <nav class="sim-trilha" aria-label="Você está em">${trilhaHtml}</nav>
      <h1>${esc(p.titulo)}</h1>
      ${atualizado}
      ${resposta(resp)}
      <p class="sim-intro">${esc(p.intro || 'A calculadora abaixo já vem preenchida para este caso. Troque os valores pelos seus.')}</p>
      <div id="calc" class="sim-calc"><noscript>Ative o JavaScript do navegador para usar a calculadora.</noscript></div>
      ${anuncio('apos-calculadora')}
      <article class="sim-artigo">
      ${exemplos.map(exemploHtml).join('\n      ')}
      ${p.secoes.map(secaoHtml).join('\n      ')}
      <section class="sim-faq">
        <h2>Perguntas frequentes</h2>
        ${p.faq.map((f) => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('\n        ')}
      </section>
      ${
        casos.length
          ? `<section>
        <h2>Casos específicos</h2>
        ${cartoes(casos)}
      </section>`
          : ''
      }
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
}

function paginaSimulador(s) {
  const relacionados = s.relacionados.map((r) => paginaPorSlug[r]).filter(Boolean)
  const outros = SIMULADORES.filter((o) => o.slug !== s.slug && !s.relacionados.includes(o.slug))
  const trilha = [
    { nome: 'Simuladores', url: urlDe() },
    { nome: s.nome, url: urlDe(s.slug) },
  ]
  const head = cabecalho({ titulo: s.tituloSeo, descricao: s.descricao, canonica: urlDe(s.slug), jsonLd: jsonLdPagina(s, trilha) })
  const body = corpoPagina(s, {
    trilhaHtml: `<a href="/simuladores">Simuladores</a> › ${esc(s.nome)}`,
    exemplos: EXEMPLOS[s.slug] ? EXEMPLOS[s.slug]() : [],
    resp: respostaDe(s.slug),
    relacionados,
    casos: variacoesDe(s.slug),
    outros,
  })
  return { head, body, calc: s.slug, preset: null }
}

function paginaVariacao(v) {
  const pai = porSlug[v.pai]
  if (!pai) throw new Error(`Variação ${v.slug} aponta para simulador inexistente: ${v.pai}`)
  const relacionados = v.relacionados.map((r) => paginaPorSlug[r]).filter(Boolean)
  const irmaos = VARIACOES.filter((o) => o.pai === v.pai && o.slug !== v.slug && !v.relacionados.includes(o.slug))
  const outros = SIMULADORES.filter((o) => o.slug !== v.pai && !v.relacionados.includes(o.slug))
  const trilha = [
    { nome: 'Simuladores', url: urlDe() },
    { nome: pai.nome, url: urlDe(pai.slug) },
    { nome: v.nome, url: urlDe(v.slug) },
  ]
  const head = cabecalho({ titulo: v.tituloSeo, descricao: v.descricao, canonica: urlDe(v.slug), jsonLd: jsonLdPagina(v, trilha) })
  const body = corpoPagina(v, {
    trilhaHtml: `<a href="/simuladores">Simuladores</a> › <a href="/simuladores/${pai.slug}">${esc(pai.nome)}</a> › ${esc(v.nome)}`,
    exemplos: v.exemplos(),
    resp: v.resposta,
    relacionados,
    casos: irmaos,
    outros,
  })
  return { head, body, calc: v.pai, preset: v.preset || {} }
}

function paginaHub() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: todasPaginas.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.nome, url: urlDe(s.slug) })),
    },
  ]
  const head = cabecalho({ titulo: HUB.tituloSeo, descricao: HUB.descricao, canonica: urlDe(), jsonLd })
  const trabalho = SIMULADORES.filter((s) => s.grupo === 'trabalho')
  const financas = SIMULADORES.filter((s) => s.grupo === 'financas')
  const body = `${topo('hub')}
    <main class="sim-pagina">
      <h1>${esc(HUB.titulo)}</h1>
      ${atualizado}
      <p class="sim-intro">${esc(HUB.intro)}</p>
      <h2>Trabalho e salário</h2>
      ${cartoes(trabalho)}
      ${anuncio('meio-da-lista')}
      <h2>Dinheiro e investimentos</h2>
      ${cartoes(financas)}
      <h2>Tabelas e casos específicos</h2>
      ${cartoes(VARIACOES)}
      <p class="sim-aviso">${esc(SITE.aviso)}</p>
    </main>
    ${rodape}`
  return { head, body, calc: '', preset: null }
}

function montar(molde, { head, body, calc, preset }) {
  if (!molde.includes('<!--SIM_HEAD-->') || !molde.includes('<!--SIM_BODY-->')) {
    throw new Error('Molde sem os marcadores <!--SIM_HEAD--> e <!--SIM_BODY-->')
  }
  return molde
    .replace('<!--SIM_HEAD-->', head)
    .replace('<!--SIM_BODY-->', body)
    .replace(
      'data-simulador=""',
      `data-simulador="${esc(calc)}"${preset && Object.keys(preset).length ? ` data-preset="${esc(JSON.stringify(preset))}"` : ''}`
    )
}

function sitemap() {
  // lastmod = data em que as tabelas e os textos mudaram (não a data do build), para o Google confiar nela.
  const urls = [SITE.url + '/', urlDe(), ...todasPaginas.map((s) => urlDe(s.slug)), SITE.url + '/sobre', SITE.url + '/contato']
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${DATA_ISO}</lastmod></url>`).join('\n')}
</urlset>
`
}

// llms.txt (llmstxt.org): resumo do site em Markdown para ferramentas de IA. O Google diz que não
// usa; outras ferramentas podem ler. Não atrapalha nada.
function llmsTxt() {
  const linha = (p) => `- [${p.nome}](${urlDe(p.slug)}): ${respostaDe(p.slug) || p.resposta || p.descricao}`
  return `# ${SITE.nome}

> Calculadoras grátis, em português, de rescisão trabalhista, salário líquido, férias, 13º, horas extras, FGTS, financiamento, juros compostos, investimentos e Imposto de Renda, com as tabelas oficiais de ${ANO} (INSS, IRRF com a isenção até R$ 5 mil da Lei 15.270/2025, Selic). Atualizado em ${ATUALIZADO_EM}. Cada página explica a regra, cita a lei ou a fonte oficial e traz exemplos com números.

Os resultados são estimativas para orientação e não substituem o cálculo oficial da empresa, do banco, do contador ou da Receita Federal.

## Trabalho e salário

${SIMULADORES.filter((s) => s.grupo === 'trabalho').map(linha).join('\n')}

## Dinheiro e investimentos

${SIMULADORES.filter((s) => s.grupo === 'financas').map(linha).join('\n')}

## Tabelas e casos específicos

${VARIACOES.map(linha).join('\n')}
`
}

const arquivoMolde = path.join(dist, 'simuladores.html')
const molde = await readFile(arquivoMolde, 'utf8')
await mkdir(path.join(dist, 'simuladores'), { recursive: true })
const repetidos = todasPaginas.map((p) => p.slug).filter((slug, i, a) => a.indexOf(slug) !== i)
if (repetidos.length) throw new Error(`Endereços repetidos: ${repetidos.join(', ')}`)
await writeFile(path.join(dist, 'simuladores', 'index.html'), montar(molde, paginaHub()))
for (const s of SIMULADORES) {
  await writeFile(path.join(dist, 'simuladores', `${s.slug}.html`), montar(molde, paginaSimulador(s)))
}
for (const v of VARIACOES) {
  await writeFile(path.join(dist, 'simuladores', `${v.slug}.html`), montar(molde, paginaVariacao(v)))
}
await writeFile(path.join(dist, 'sitemap.xml'), sitemap())
await writeFile(path.join(dist, 'llms.txt'), llmsTxt())
await rm(arquivoMolde)
console.log(
  `Simuladores: ${SIMULADORES.length} páginas + ${VARIACOES.length} casos específicos + lista geradas em ${path.relative(raiz, dist) || dist}`
)
