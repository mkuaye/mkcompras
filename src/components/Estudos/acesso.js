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
  // Teste ou assinatura vencidos: relê a conta para a página mostrar a tela de assinatura
  if (resp.status === 402) atualizarConta().catch(() => {})
  if (!resp.ok) throw new ErroApi(corpo.error || `Erro ${resp.status}`, resp.status, corpo)
  return corpo
}

/** Guarda a sessão devolvida pelo servidor (ao entrar, ou o token novo depois de trocar a senha) */
export const iniciarSessao = ({ token, expira, usuario }) => guardar({ token, expira, usuario })

export async function entrarConta(email, senha) {
  iniciarSessao(await apiEstudos('entrar', { email, senha }))
}

/** Conta nova pelo cadastro aberto (com os dias de teste) */
export async function cadastrarConta({ nome, email, senha }) {
  iniciarSessao(await apiEstudos('cadastrar', { nome, email, senha }))
}

/** Relê a conta no servidor (prazo de acesso e plano) e atualiza a sessão guardada */
export async function atualizarConta() {
  const atual = valida()
  if (!atual) return null
  const { usuario } = await apiEstudos('eu')
  if (valida()?.token === atual.token) guardar({ ...atual, usuario })
  return usuario
}

/** true se o teste ou a assinatura venceram (o master e os logins de convite não vencem) */
export const acessoVencido = (sessao) => {
  const u = sessao?.usuario
  return !!u?.acessoAte && u.papel !== 'master' && new Date(u.acessoAte).getTime() < Date.now()
}

/** Dias inteiros que faltam até o fim do acesso (null se não vence) */
export const diasRestantes = (sessao) => {
  const ate = sessao?.usuario?.acessoAte
  if (!ate || sessao.usuario.papel === 'master') return null
  return Math.max(0, Math.ceil((new Date(ate).getTime() - Date.now()) / 86400000))
}

/** { precisaConfigurar, cadastroAberto, diasTeste, checkoutUrl } */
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
