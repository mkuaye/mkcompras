import { useEffect, useState } from 'react'

/**
 * Sessão da página de Estudos: cada pessoa entra com a própria conta (e-mail e senha).
 * O servidor devolve um token de 30 dias, guardado neste navegador junto com { id, email, nome } do usuário.
 * Sem sessão válida, a página mostra a tela de login.
 */
const CHAVE = 'mk_estudos_acesso'
const EVENTO = 'estudos:acesso'

const ler = () => {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null')
    // Tokens da senha única antiga (sem usuário) não valem mais
    return salvo?.token && salvo.usuario?.id && salvo.expira > Date.now() ? salvo : null
  } catch {
    return null
  }
}

let memoria = ler()

const valida = () => (memoria && memoria.expira > Date.now() ? memoria : null)
export const tokenAcesso = () => valida()?.token || null
export const sessaoAtual = () => valida()

function guardar(valor) {
  memoria = valor
  try {
    if (valor) localStorage.setItem(CHAVE, JSON.stringify(valor))
    else localStorage.removeItem(CHAVE)
  } catch {
    /* sem storage: a sessão vale só até fechar a aba */
  }
  window.dispatchEvent(new Event(EVENTO))
}

/** Encerra a sessão (também chamado quando o servidor recusa o token) */
export const sairEstudos = () => guardar(null)

/** Erro de uma chamada à API; status 0 = sem conexão */
export class ErroApi extends Error {
  constructor(mensagem, status, dados) {
    super(mensagem)
    this.status = status
    this.dados = dados
  }
}

/** Chamada à API de Estudos com o token da sessão; 401 encerra a sessão */
export async function apiEstudos(acao, dados = {}, { signal, keepalive } = {}) {
  let resp
  try {
    resp = await fetch('/api/estudos-banco', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenAcesso() || ''}` },
      body: JSON.stringify({ acao, ...dados }),
      signal,
      keepalive,
    })
  } catch (e) {
    if (e.name === 'AbortError') throw e
    throw new ErroApi('Sem conexão com o servidor.', 0)
  }
  let corpo = {}
  try {
    corpo = await resp.json()
  } catch {
    /* resposta sem JSON */
  }
  if (resp.status === 401 && acao !== 'entrar') sairEstudos()
  if (!resp.ok) throw new ErroApi(corpo.error || `Erro ${resp.status}`, resp.status, corpo)
  return corpo
}

/** Guarda a sessão devolvida pelo servidor (ao entrar, ou o token novo depois de trocar a senha) */
export const iniciarSessao = ({ token, expira, usuario }) => guardar({ token, expira, usuario })

export async function entrarConta(email, senha) {
  iniciarSessao(await apiEstudos('entrar', { email, senha }))
}

/** { precisaConfigurar }: true enquanto o master não foi criado */
export const situacaoLogin = () => apiEstudos('situacao')

/** Cria o usuário master (só funciona uma vez, com o código de acesso) */
export async function configurarMaster({ nome, email, senha, codigo }) {
  iniciarSessao(await apiEstudos('configurar-master', { nome, email, senha, codigo }))
}

export const ehMaster = (sessao) => sessao?.usuario?.papel === 'master'

/** Sessão atual ({ token, expira, usuario }) ou null; atualiza quando entra/sai (inclusive em outra aba) */
export function useSessaoEstudos() {
  const [sessao, setSessao] = useState(sessaoAtual)
  useEffect(() => {
    const atualizar = () => setSessao(sessaoAtual())
    window.addEventListener(EVENTO, atualizar)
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
  return sessao
}
