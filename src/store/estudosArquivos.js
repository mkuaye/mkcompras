import { useCallback, useEffect, useState } from 'react'

/**
 * Conteúdo pesado dos materiais (texto das aulas e PDFs) fica no IndexedDB do navegador,
 * fora do localStorage, que tem limite de ~5 MB. O store guarda só os metadados.
 *
 * Com a conta conectada, os textos também vão para o servidor (o "espelho", ver nuvem.js): o que falta
 * aqui é buscado lá e guardado neste navegador. PDFs (Blob) ficam só neste navegador.
 */

const DB = 'mk_estudos_arquivos'
const STORE = 'itens'
let conexao = null

function abrir() {
  if (conexao) return conexao
  conexao = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => {
      conexao = null
      reject(req.error)
    }
  })
  return conexao
}

async function transacao(modo, fn) {
  const db = await abrir()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, modo)
    const resultado = fn(tx.objectStore(STORE))
    tx.oncomplete = () => resolve(resultado?.result)
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error || new Error('Transação cancelada (talvez falte espaço no navegador).'))
  })
}

/** { salvar(id, texto), ler(ids) → { id: texto }, apagar(ids), apagarTodos() } — ou null sem conta conectada */
let espelho = null
export const definirEspelho = (e) => {
  espelho = e
}

const salvarLocal = (id, valor) => transacao('readwrite', (s) => s.put(valor, id))
export const lerLocal = (id) => transacao('readonly', (s) => s.get(id))

export async function salvarArquivo(id, valor) {
  await salvarLocal(id, valor)
  if (espelho && typeof valor === 'string') espelho.salvar(id, valor)
}

export async function lerArquivo(id) {
  const local = await lerLocal(id)
  if (local !== undefined || !espelho) return local
  return (await lerVarios([id]))[id]
}

export async function apagarArquivos(ids) {
  if (!ids.length) return
  if (espelho) espelho.apagar(ids)
  await transacao('readwrite', (s) => ids.forEach((id) => s.delete(id)))
}

export async function apagarTodosArquivos() {
  if (espelho) espelho.apagarTodos()
  await transacao('readwrite', (s) => s.clear())
}

/** Lê vários; os textos que não estão neste navegador vêm da conta (e ficam guardados aqui) */
export async function lerVarios(ids) {
  const out = {}
  const faltam = []
  for (const id of ids) {
    const v = await lerLocal(id)
    if (v !== undefined) out[id] = v
    else faltam.push(id)
  }
  if (faltam.length && espelho) {
    try {
      const remotos = await espelho.ler(faltam)
      if (Object.keys(remotos).length) {
        await transacao('readwrite', (s) => Object.entries(remotos).forEach(([id, v]) => s.put(v, id)))
        Object.assign(out, remotos)
      }
    } catch {
      /* sem conexão: fica só o que há neste navegador */
    }
  }
  return out
}

/** Guarda textos (de um backup); com conta conectada, também vão para o servidor */
export async function salvarVarios(mapa) {
  const textos = Object.entries(mapa || {}).filter(([, v]) => typeof v === 'string')
  await transacao('readwrite', (s) => textos.forEach(([id, v]) => s.put(v, id)))
  if (espelho) textos.forEach(([id, v]) => espelho.salvar(id, v))
}

/** Lê (e permite salvar) o texto de um material. */
export function useConteudo(id) {
  const [estado, setEstado] = useState({ id: null, valor: '', carregando: true })

  useEffect(() => {
    let ativo = true
    if (!id) {
      setEstado({ id: null, valor: '', carregando: false })
      return
    }
    setEstado((e) => ({ ...e, carregando: true }))
    lerArquivo(id)
      .then((v) => ativo && setEstado({ id, valor: typeof v === 'string' ? v : '', carregando: false }))
      .catch(() => ativo && setEstado({ id, valor: '', carregando: false }))
    return () => {
      ativo = false
    }
  }, [id])

  const salvar = useCallback(
    async (valor) => {
      await salvarArquivo(id, valor)
      setEstado({ id, valor, carregando: false })
    },
    [id]
  )

  return { conteudo: estado.id === id ? estado.valor : '', carregando: estado.carregando || estado.id !== id, salvar }
}
