import { create } from 'zustand'
import { COLECOES, GLOBAIS, useEstudosStore } from '../../store/estudosStore'
import { definirEspelho, lerLocal } from '../../store/estudosArquivos'
import { apiEstudos, sairEstudos } from './acesso'
import { confirmar } from './ui'

/**
 * Sincronização do progresso de estudos com a conta (Postgres, via /api/estudos-banco).
 *
 * O store continua no localStorage (a página abre e funciona sem internet); cada alteração marca o progresso
 * como pendente e, 2,5 s depois, o JSON inteiro vai para o servidor com a versão em que se baseou.
 * Se outro aparelho salvou antes, o servidor recusa e devolve a versão dele: os dois são juntados item a item
 * (por id) com base no último estado sincronizado, que fica guardado como hashes em mk_estudos_sync:
 *  - item que só um dos lados mudou → fica a mudança;
 *  - item que os dois mudaram → fica o deste aparelho;
 *  - item apagado de um lado e intacto do outro → continua apagado; criado de um lado → entra.
 * Ao voltar para a aba, a página confere se há versão mais nova na conta e a traz.
 */

const CHAVE_META = 'mk_estudos_sync'
const LISTAS = ['concursos', ...COLECOES, ...GLOBAIS]
const ESPERA_MS = 2500
const LIMITE_KEEPALIVE = 60000
const MAX_TEXTO = 1024 * 1024

/** fase: parado | carregando | pronto | falhou;  estado: salvo | pendente | salvando | offline | erro */
export const useNuvem = create(() => ({ fase: 'parado', estado: 'salvo', erro: '', salvoEm: null, escolha: null }))
const status = (p) => useNuvem.setState(p)

/* ───────────── Metadados da sincronização (neste navegador) ───────────── */

/** { usuarioId, versao, base: { lista: { id: hash } }, pendente, salvoEm, textosEnviados, textosPendentes } */
const lerMeta = () => {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_META) || 'null') || {}
  } catch {
    return {}
  }
}
let meta = lerMeta()
function gravarMeta(patch) {
  meta = { ...meta, ...patch }
  try {
    localStorage.setItem(CHAVE_META, JSON.stringify(meta))
  } catch {
    /* sem espaço: os metadados valem só nesta aba */
  }
}

/* ───────────── Dados e junção ───────────── */

/** O progresso como vai para o servidor (o cronômetro é deste aparelho e fica de fora) */
export function instantaneo(s = useEstudosStore.getState()) {
  return { versao: 2, concursos: s.concursos, concursoAtivoId: s.concursoAtivoId, ...Object.fromEntries([...COLECOES, ...GLOBAIS].map((c) => [c, s[c]])) }
}

const vazio = (d) => !d || LISTAS.every((k) => !d[k]?.length)

function hash(x) {
  const t = typeof x === 'string' ? x : JSON.stringify(x)
  let h = 0x811c9dc5
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}

const idDe = (x) => (typeof x === 'string' ? `s:${x}` : x && x.id != null ? String(x.id) : `h:${hash(x)}`)

/** Hashes de cada item, para saber depois o que mudou desde a última sincronização */
const baseDe = (d) => (d ? Object.fromEntries(LISTAS.map((k) => [k, Object.fromEntries((d[k] || []).map((x) => [idDe(x), hash(x)]))])) : null)

/** Junta o progresso deste aparelho com o da conta (base = último estado sincronizado; null = só unir) */
export function mesclar(local, remoto, base) {
  const out = { ...remoto, ...local }
  for (const k of LISTAS) {
    const B = base?.[k] || {}
    const naBase = (id) => Object.hasOwn(B, id)
    const remotos = new Map((remoto?.[k] || []).map((x) => [idDe(x), x]))
    const vistos = new Set()
    const lista = []
    for (const x of local[k] || []) {
      const id = idDe(x)
      vistos.add(id)
      if (remotos.has(id)) lista.push(naBase(id) && hash(x) === B[id] ? remotos.get(id) : x)
      else if (!naBase(id) || hash(x) !== B[id]) lista.push(x) // criado aqui, ou mudado aqui depois que o outro apagou
    }
    for (const [id, y] of remotos) {
      if (!vistos.has(id) && (!naBase(id) || hash(y) !== B[id])) lista.push(y) // criado lá, ou mudado lá depois que este apagou
    }
    out[k] = lista
  }
  out.tentativasProva = [...out.tentativasProva].sort((a, b) => String(b.inicio || '').localeCompare(String(a.inicio || ''))).slice(0, 100)
  if (!out.concursos.some((c) => c.id === out.concursoAtivoId)) out.concursoAtivoId = out.concursos[0]?.id || null
  return out
}

/* ───────────── Envio e recebimento ───────────── */

let usuarioAtivo = null
let desligar = null
let temporizador = null
let reenvio = null
let falhasSeguidas = 0
let enviando = null
let alteracoes = 0
let aplicando = false
let ultimaConsulta = 0

/** Troca o store pelos dados da conta sem marcar como alteração deste aparelho */
function aplicar(dados) {
  aplicando = true
  try {
    if (dados) useEstudosStore.getState().importar(dados)
    else useEstudosStore.getState().limparLocal()
  } finally {
    aplicando = false
  }
}

function agendar(ms = ESPERA_MS) {
  clearTimeout(temporizador)
  temporizador = setTimeout(() => enviar().catch(() => {}), ms)
}

function tratarErro(e) {
  if (e?.status === 401) return // sessão encerrada: a página volta ao login e os dados ficam pendentes aqui
  status({ estado: e?.status === 0 ? 'offline' : 'erro', erro: e?.status === 0 ? '' : e?.message || 'Erro ao salvar.' })
  // Tenta de novo: 5 s, 10 s, 20 s... até 2 min
  clearTimeout(reenvio)
  const espera = Math.min(120000, 5000 * 2 ** falhasSeguidas++)
  reenvio = setTimeout(() => (meta.pendente ? enviar() : consultar(true)).catch(() => {}), espera)
}

/** Manda o progresso para a conta (junta com o da conta se outro aparelho salvou antes) */
export function enviar({ keepalive = false } = {}) {
  if (!usuarioAtivo) return Promise.resolve()
  if (enviando) return enviando
  clearTimeout(temporizador)
  enviando = (async () => {
    for (let volta = 0; volta < 4; volta++) {
      const marca = alteracoes
      const dados = instantaneo()
      status({ estado: 'salvando', erro: '' })
      const r = await apiEstudos('progresso-salvar', { dados, versaoBase: meta.versao || 0 }, { keepalive: keepalive && JSON.stringify(dados).length < LIMITE_KEEPALIVE })
      if (r.conflito) {
        if (r.dados) {
          const junto = mesclar(instantaneo(), r.dados, meta.base)
          gravarMeta({ versao: r.versao, base: baseDe(r.dados) })
          aplicar(junto)
        } else {
          gravarMeta({ versao: 0, base: null }) // o progresso sumiu da conta: grava este de novo
        }
        continue
      }
      const emDia = alteracoes === marca
      gravarMeta({ versao: r.versao, base: baseDe(dados), salvoEm: r.atualizadoEm, ...(emDia ? { pendente: false } : {}) })
      status({ estado: emDia ? 'salvo' : 'pendente', salvoEm: r.atualizadoEm })
      falhasSeguidas = 0
      if (!emDia) agendar()
      enviarTextosPendentes()
      return
    }
    throw new Error('Não foi possível juntar com o que outro aparelho salvou. Tente de novo.')
  })()
    .catch((e) => {
      tratarErro(e)
      throw e
    })
    .finally(() => {
      enviando = null
    })
  return enviando
}

/** Dados vindos da conta, mais novos que os deste aparelho */
async function receber(r) {
  if (!r.dados) {
    gravarMeta({ versao: 0, base: null })
    if (meta.pendente || !vazio(instantaneo())) {
      gravarMeta({ pendente: true })
      await enviar()
    } else status({ estado: 'salvo' })
    return
  }
  if (meta.pendente) {
    const junto = mesclar(instantaneo(), r.dados, meta.base)
    gravarMeta({ versao: r.versao, base: baseDe(r.dados) })
    aplicar(junto)
    await enviar()
    return
  }
  aplicar(r.dados)
  gravarMeta({ versao: r.versao, base: baseDe(r.dados), pendente: false, salvoEm: r.atualizadoEm })
  status({ estado: 'salvo', salvoEm: r.atualizadoEm })
}

/** Confere se outro aparelho salvou algo e traz (no máximo a cada 15 s, a não ser que forçado) */
export async function consultar(forcar = false) {
  if (!usuarioAtivo || enviando || (!forcar && Date.now() - ultimaConsulta < 15000)) return
  ultimaConsulta = Date.now()
  try {
    const { versao } = await apiEstudos('progresso-versao')
    if (versao !== (meta.versao || 0)) await receber(await apiEstudos('progresso-baixar'))
    else if (meta.pendente) await enviar()
    else status({ estado: 'salvo', erro: '' })
    falhasSeguidas = 0
  } catch (e) {
    tratarErro(e)
  }
}

/* ───────────── Texto das aulas e materiais ───────────── */

function textoPendente(id, pendente) {
  const atuais = new Set(meta.textosPendentes || [])
  if (pendente) atuais.add(id)
  else atuais.delete(id)
  gravarMeta({ textosPendentes: [...atuais] })
}

const espelhoDaConta = () => ({
  salvar: (id, conteudo) => {
    if (conteudo.length > MAX_TEXTO) return
    apiEstudos('arquivo-salvar', { id, conteudo })
      .then(() => textoPendente(id, false))
      .catch(() => textoPendente(id, true))
  },
  ler: async (ids) => (await apiEstudos('arquivos-ler', { ids })).arquivos || {},
  apagar: (ids) => apiEstudos('arquivos-apagar', { ids }).catch(() => {}),
  apagarTodos: () => apiEstudos('arquivos-apagar', { todos: true }).catch(() => {}),
})

let enviandoTextos = false
/** Textos que não chegaram ao servidor; na primeira vez nesta conta, todos os textos deste navegador */
async function enviarTextosPendentes() {
  if (enviandoTextos || !usuarioAtivo) return
  const ids = new Set(meta.textosPendentes || [])
  if (!meta.textosEnviados) {
    useEstudosStore
      .getState()
      .materiais.filter((m) => m.tipo === 'aula' || m.tipo === 'texto')
      .forEach((m) => ids.add(m.id))
  }
  if (!ids.size) return gravarMeta({ textosEnviados: true })
  enviandoTextos = true
  try {
    for (const id of ids) {
      const texto = await lerLocal(id).catch(() => undefined)
      if (typeof texto === 'string' && texto.length <= MAX_TEXTO) await apiEstudos('arquivo-salvar', { id, conteudo: texto })
      textoPendente(id, false)
    }
    gravarMeta({ textosEnviados: true })
  } catch {
    /* sem conexão: tenta no próximo envio */
  } finally {
    enviandoTextos = false
  }
}

/* ───────────── Ciclo de vida ───────────── */

const resumo = (d) => ({
  concursos: d.concursos?.length || 0,
  sessoes: d.sessoes?.length || 0,
  questoes: (d.questoes || []).reduce((a, q) => a + (Number(q.total) || 0), 0),
  provas: d.tentativasProva?.length || 0,
})

/** Primeiro login neste navegador com dados aqui e na conta: a pessoa escolhe o que fica */
const perguntar = (local, remoto, atualizadoEm) =>
  new Promise((resolve) => {
    status({
      escolha: {
        local: resumo(local),
        conta: resumo(remoto),
        atualizadoEm,
        responder: (opcao) => {
          status({ escolha: null })
          resolve(opcao)
        },
      },
    })
  })

function ouvir() {
  const unsub = useEstudosStore.subscribe((s, p) => {
    if (aplicando || !usuarioAtivo) return
    if (s.concursoAtivoId === p.concursoAtivoId && LISTAS.every((k) => s[k] === p[k])) return // só o cronômetro mudou
    alteracoes++
    if (!meta.pendente) gravarMeta({ pendente: true })
    status({ estado: 'pendente' })
    agendar()
  })
  const visibilidade = () => {
    if (document.visibilityState === 'visible') consultar()
    else if (meta.pendente) enviar({ keepalive: true }).catch(() => {})
  }
  const online = () => (meta.pendente ? enviar() : consultar(true)).catch(() => {})
  const foco = () => consultar()
  document.addEventListener('visibilitychange', visibilidade)
  window.addEventListener('online', online)
  window.addEventListener('focus', foco)
  desligar = () => {
    unsub()
    document.removeEventListener('visibilitychange', visibilidade)
    window.removeEventListener('online', online)
    window.removeEventListener('focus', foco)
  }
}

/** Liga a sincronização para a sessão: baixa da conta, resolve com o que há neste navegador e passa a salvar */
export async function iniciar(sessao) {
  const uid = sessao?.usuario?.id
  if (!uid || usuarioAtivo === uid) return
  parar()
  usuarioAtivo = uid
  meta = lerMeta()
  definirEspelho(espelhoDaConta())
  status({ fase: 'carregando', estado: 'salvando', erro: '', escolha: null, salvoEm: meta.salvoEm || null })
  ouvir()
  try {
    const r = await apiEstudos('progresso-baixar')
    if (usuarioAtivo !== uid) return
    const local = instantaneo()
    if (meta.usuarioId === uid) {
      if (r.versao !== (meta.versao || 0)) await receber(r)
      else if (meta.pendente) await enviar()
      else status({ estado: 'salvo' })
    } else if (meta.usuarioId) {
      // O que há neste navegador é de outra conta (e está salvo nela): troca pelos dados desta
      gravarMeta({ usuarioId: uid, versao: r.versao, base: baseDe(r.dados), pendente: false, salvoEm: r.atualizadoEm, textosEnviados: false, textosPendentes: [] })
      aplicar(r.dados)
      status({ estado: 'salvo', salvoEm: r.atualizadoEm })
    } else if (!r.dados || vazio(r.dados)) {
      // Conta sem progresso: leva o que há neste navegador
      gravarMeta({ usuarioId: uid, versao: r.versao, base: null, pendente: !vazio(local), textosEnviados: false, textosPendentes: [] })
      if (meta.pendente) await enviar()
      else status({ estado: 'salvo' })
    } else if (vazio(local)) {
      gravarMeta({ usuarioId: uid, versao: r.versao, base: baseDe(r.dados), pendente: false, salvoEm: r.atualizadoEm, textosEnviados: false, textosPendentes: [] })
      aplicar(r.dados)
      status({ estado: 'salvo', salvoEm: r.atualizadoEm })
    } else {
      const opcao = await perguntar(local, r.dados, r.atualizadoEm)
      if (usuarioAtivo !== uid) return
      gravarMeta({ usuarioId: uid, versao: r.versao, base: baseDe(r.dados), textosEnviados: opcao === 'conta', textosPendentes: [] })
      if (opcao === 'conta') {
        aplicar(r.dados)
        gravarMeta({ pendente: false, salvoEm: r.atualizadoEm })
        status({ estado: 'salvo', salvoEm: r.atualizadoEm })
      } else {
        if (opcao === 'juntar') aplicar(mesclar(local, r.dados, null))
        gravarMeta({ pendente: true }) // 'navegador': grava por cima da versão da conta
        await enviar()
      }
    }
    if (usuarioAtivo !== uid) return
    status({ fase: 'pronto' })
    enviarTextosPendentes()
  } catch (e) {
    if (usuarioAtivo !== uid || e?.status === 401) return
    if (!meta.usuarioId || meta.usuarioId === uid) {
      // Sem conexão: segue com o que há neste navegador e salva quando a conexão voltar
      gravarMeta({ usuarioId: uid, ...(vazio(instantaneo()) ? {} : { pendente: meta.pendente || !meta.versao }) })
      status({ fase: 'pronto' })
      tratarErro(e)
    } else {
      status({ fase: 'falhou', erro: e?.message || 'Não foi possível carregar seus dados.' })
    }
  }
}

/** Para de sincronizar (sessão encerrada); os dados ficam neste navegador */
export function parar() {
  desligar?.()
  desligar = null
  clearTimeout(temporizador)
  clearTimeout(reenvio)
  usuarioAtivo = null
  falhasSeguidas = 0
  definirEspelho(null)
  status({ fase: 'parado', escolha: null })
}

/** Tenta carregar de novo depois de uma falha */
export function recarregar(sessao) {
  parar()
  return iniciar(sessao)
}

/**
 * Sai da conta: salva o que falta e esvazia este navegador (os dados continuam na conta).
 * Se não der para salvar, pergunta; saindo assim mesmo, os dados ficam aqui e sobem no próximo login.
 */
export async function sairDaConta() {
  if (meta.pendente) await enviar().catch(() => {})
  if (meta.pendente && !confirmar('Algumas alterações ainda não foram salvas na conta (sem conexão?). Sair mesmo assim? Elas ficam neste navegador e serão enviadas quando você entrar de novo.')) return
  const salvo = !meta.pendente
  parar()
  if (salvo) {
    aplicar(null)
    try {
      localStorage.removeItem(CHAVE_META)
    } catch {
      /* sem storage */
    }
    meta = {}
  }
  sairEstudos()
}

/** Para a tela de backup: quando salvou e se há algo pendente */
export const infoSincronizacao = () => ({ salvoEm: meta.salvoEm || null, pendente: !!meta.pendente, versao: meta.versao || 0 })
