import { useEffect, useState } from 'react'

/**
 * App de Estudos na tela de início (PWA).
 * As marcas de app (manifest, ícone, cor) só entram enquanto a pessoa está em /estudos,
 * para que o conversor de links continue sendo um site comum.
 */

/** Aberto pelo ícone da tela de início (sem barra do navegador)? */
export const ehApp = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)

const ehIOS = () => {
  const ua = navigator.userAgent || ''
  // iPadOS se apresenta como Mac, mas tem tela de toque
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
}

// No iPhone só o Safari adiciona à tela de início com o ícone e a tela cheia do app
const ehSafariIOS = () => ehIOS() && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(navigator.userAgent || '')

const MARCAS = [
  ['link', { rel: 'manifest', href: '/estudos.webmanifest' }],
  ['meta', { name: 'theme-color', content: '#0d0f14' }],
  ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }],
  ['meta', { name: 'mobile-web-app-capable', content: 'yes' }],
  ['meta', { name: 'apple-mobile-web-app-title', content: 'Concursin' }],
  ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black' }],
]

/** Põe no <head> as marcas do app e registra o service worker. Devolve a função que tira as marcas. */
export function prepararApp() {
  const criados = MARCAS.map(([tag, attrs]) => {
    const el = document.createElement(tag)
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v))
    document.head.appendChild(el)
    return el
  })

  // Ícone do app no lugar do ícone do site
  const icone = document.querySelector('link[rel="apple-touch-icon"]')
  const iconeAnterior = icone?.getAttribute('href')
  if (icone) icone.setAttribute('href', '/icons/estudos-apple-180.png')
  else {
    const el = document.createElement('link')
    el.rel = 'apple-touch-icon'
    el.href = '/icons/estudos-apple-180.png'
    document.head.appendChild(el)
    criados.push(el)
  }

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('/sw-estudos.js', { scope: '/estudos' }).catch(() => {})
  }

  return () => {
    criados.forEach((el) => el.remove())
    if (icone && iconeAnterior) icone.setAttribute('href', iconeAnterior)
  }
}

const CHAVE_DISPENSA = 'mk_estudos_app_dispensado'
let pedidoInstalar = null
const ouvintes = new Set()

if (typeof window !== 'undefined') {
  // Chrome e Android oferecem a instalação por este evento; guardamos para o botão "Instalar"
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    pedidoInstalar = e
    ouvintes.forEach((f) => f())
  })
  window.addEventListener('appinstalled', () => {
    pedidoInstalar = null
    ouvintes.forEach((f) => f())
  })
}

/**
 * Convite para instalar: 'ios' (passo a passo do Safari), 'botao' (Chrome/Android) ou null.
 * Some quando o app já está aberto pelo ícone ou quando a pessoa dispensa.
 */
export function useConviteApp() {
  const [, atualizar] = useState(0)
  const [dispensado, setDispensado] = useState(() => {
    try {
      return localStorage.getItem(CHAVE_DISPENSA) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    const f = () => atualizar((n) => n + 1)
    ouvintes.add(f)
    return () => ouvintes.delete(f)
  }, [])

  const dispensar = () => {
    setDispensado(true)
    try {
      localStorage.setItem(CHAVE_DISPENSA, '1')
    } catch {
      /* sem storage: some só nesta visita */
    }
  }

  const instalar = async () => {
    if (!pedidoInstalar) return
    const pedido = pedidoInstalar
    pedidoInstalar = null
    await pedido.prompt()
    atualizar((n) => n + 1)
  }

  let tipo = null
  if (!dispensado && !ehApp()) {
    if (pedidoInstalar) tipo = 'botao'
    else if (ehSafariIOS()) tipo = 'ios'
  }
  return { tipo, instalar, dispensar }
}
