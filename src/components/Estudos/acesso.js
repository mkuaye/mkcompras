import { useEffect, useState } from 'react'

/**
 * Acesso à página de Estudos: o servidor confere a senha e devolve um token de 30 dias,
 * guardado neste navegador. Sem token válido, a página mostra a tela de senha.
 */
const CHAVE = 'mk_estudos_acesso'
const EVENTO = 'estudos:acesso'

const ler = () => {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null')
    return salvo?.token && salvo.expira > Date.now() ? salvo : null
  } catch {
    return null
  }
}

let memoria = ler()

export const tokenAcesso = () => (memoria && memoria.expira > Date.now() ? memoria.token : null)

function guardar(valor) {
  memoria = valor
  try {
    if (valor) localStorage.setItem(CHAVE, JSON.stringify(valor))
    else localStorage.removeItem(CHAVE)
  } catch {
    /* sem storage: o acesso vale só até fechar a aba */
  }
  window.dispatchEvent(new Event(EVENTO))
}

/** Sai da página de Estudos (ou é chamado quando o servidor recusa o token) */
export const sairEstudos = () => guardar(null)

export async function entrarEstudos(senha) {
  const resp = await fetch('/api/estudos-banco', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ acao: 'entrar', senha }),
  })
  let dados = {}
  try {
    dados = await resp.json()
  } catch {
    /* resposta sem JSON */
  }
  if (!resp.ok) throw new Error(dados.error || `Erro ${resp.status}`)
  guardar({ token: dados.token, expira: dados.expira })
}

/** true enquanto houver um token válido */
export function useAcessoEstudos() {
  const [liberado, setLiberado] = useState(() => !!tokenAcesso())
  useEffect(() => {
    const atualizar = () => setLiberado(!!tokenAcesso())
    window.addEventListener(EVENTO, atualizar)
    // Outra aba entrou ou saiu
    const outraAba = (e) => {
      if (e.key === CHAVE) {
        memoria = ler()
        atualizar()
      }
    }
    window.addEventListener('storage', outraAba)
    return () => {
      window.removeEventListener(EVENTO, atualizar)
      window.removeEventListener('storage', outraAba)
    }
  }, [])
  return liberado
}
