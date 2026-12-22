/*
 * Service worker do app de Estudos (só controla /estudos).
 * - Páginas: busca na rede primeiro (sempre a versão nova); sem conexão, abre a cópia guardada.
 * - Arquivos de /assets (nome com hash, nunca mudam): guarda e reusa, para abrir rápido.
 * - /api nunca passa por aqui: progresso e conteúdo vêm sempre do servidor.
 */
const VERSAO = 'estudos-v1'
const PAGINA = '/estudos'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSAO).then((c) => c.add(PAGINA)).catch(() => {}))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('estudos-') && n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((resp) => {
          if (resp.ok) {
            const copia = resp.clone()
            caches.open(VERSAO).then((c) => c.put(PAGINA, copia))
          }
          return resp
        })
        .catch(() => caches.match(PAGINA).then((r) => r || Response.error()))
    )
    return
  }

  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.match(req).then(
        (guardado) =>
          guardado ||
          fetch(req).then((resp) => {
            if (resp.ok) {
              const copia = resp.clone()
              caches.open(VERSAO).then((c) => c.put(req, copia))
            }
            return resp
          })
      )
    )
  }
})
