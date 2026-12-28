import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { diaKey, somaDias, useConcurso, useEstudosStore } from '../../../store/estudosStore'
import { acharDisciplina } from '../../../store/vinculos'
import { banco, estiloPadrao } from '../banco'
import Markdown from '../Markdown'
import { opcoesDoItem, rotuloFonte } from '../provas/ItemProva'
import { leiPrincipal, leisCitadas, linkarLeis, separarPerguntas } from '../teoriaExtras'
import { Chama, Moeda } from './icones'
import { LAD, QUESTOES_CURTA, derivar, feito, fimDoBloco, ids, lerProgresso, nomeEtapa } from './motor'

/* ───────────── Conteúdo: teoria e questões ───────────── */

const cacheTeoria = new Map()

/** Tópico de teoria completo (texto e itens de provas ligados), uma busca por tópico */
export function lerTeoria(id) {
  if (!cacheTeoria.has(id))
    cacheTeoria.set(
      id,
      banco('teoria-topico', { id })
        .then((r) => r.topico)
        .catch((e) => {
          cacheTeoria.delete(id)
          throw e
        })
    )
  return cacheTeoria.get(id)
}

/** Alvo de uma lição para as integrações do store: disciplina, assunto e teoria ligada */
export const alvoDe = (trilha, n) => ({
  disciplina: trilha.disciplinas[n.d]?.nome || '',
  assunto: n.titulo,
  teoria: (n.teoriaInfo || []).map((t) => ({ id: t.id, titulo: t.titulo })),
})

const embaralhar = (lista) => {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Questão do banco ou item de prova anterior no formato único da sessão */
const deBanco = (q) => ({
  chave: `b:${q.id}`,
  origem: 'banco',
  enunciado: q.enunciado,
  opcoes: (q.alternativas || []).map((texto, i) => ({ valor: i, texto })),
  correta: q.correta,
  explicacao: q.explicacao,
  fonte: ['Banco de questões', q.banca, q.assunto].filter(Boolean).join(' · '),
  ce: q.estilo === 'certo_errado',
  raw: q,
})
const deProva = (it) => ({
  chave: `p:${it.id}`,
  origem: 'prova',
  enunciado: it.enunciado,
  opcoes: opcoesDoItem(it),
  correta: it.gabarito,
  explicacao: it.explicacao,
  fonte: `Prova anterior · ${rotuloFonte(it.prova, it.numero)}`,
  ce: !it.alternativas?.length,
  apoio: it,
  raw: it,
})
const itemValido = (it) => it?.gabarito && it.gabarito !== 'X'

/**
 * Questões de uma lição: primeiro as que você errou antes, depois itens de provas reais ligados à teoria
 * (até 40%), depois o banco pelos assuntos da lição e, se faltar, pela disciplina inteira.
 */
async function questoesDaLicao(trilha, n, quantas, priorizar = []) {
  const nome = trilha.disciplinas[n.d]?.nome
  // Banca de múltipla escolha (FGV): questões de A a E primeiro; certo ou errado só para completar
  const soAE = estiloPadrao(trilha.banca) === 'multipla'
  const lista = []
  const vistas = new Set()
  const por = (q) => {
    if (q && q.opcoes.length && !vistas.has(q.chave) && lista.length < quantas) {
      vistas.add(q.chave)
      lista.push(q)
    }
  }
  const bIds = priorizar.filter((k) => k.startsWith('b:')).map((k) => Number(k.slice(2)))
  const pIds = priorizar.filter((k) => k.startsWith('p:')).map((k) => k.slice(2))
  const [pb, pp, teorias] = await Promise.all([
    bIds.length ? banco('porIds', { ids: bIds }).then((r) => r.questoes).catch(() => []) : [],
    pIds.length ? banco('prova-itens', { ids: pIds }).then((r) => r.itens).catch(() => []) : [],
    Promise.all((n.teoriaInfo || []).map((t) => lerTeoria(t.id).catch(() => null))),
  ])
  embaralhar([...pb.map(deBanco), ...pp.filter(itemValido).map(deProva)]).forEach(por)

  const reais = embaralhar(teorias.flatMap((t) => t?.questoes || []).filter(itemValido))
    .map(deProva)
    .sort((a, b) => (soAE ? a.ce - b.ce : 0))
  const limiteReais = lista.length + Math.ceil((quantas - lista.length) * 0.4)
  for (const q of reais) if (lista.length < limiteReais) por(q)

  const falta = () => quantas - lista.length
  if (nome && falta() > 0) {
    const assuntos = (n.assuntos || []).slice(0, 6)
    if (assuntos.length) {
      const cada = Math.max(3, Math.ceil(falta() / assuntos.length) + 1)
      const buscar = (estilo) =>
        Promise.all(assuntos.map((a) => banco('buscar', { disciplina: nome, caminho: [a], quantidade: cada, estilo }).then((r) => r.questoes).catch(() => [])))
      // intercala os assuntos para a prática não ficar toda num só
      const intercalar = (filas) => {
        while (falta() > 0 && filas.some((f) => f.length)) for (const f of filas) if (f.length) por(deBanco(f.shift()))
      }
      intercalar(await buscar(soAE ? 'multipla' : undefined))
      if (soAE && falta() > 0) intercalar(await buscar(undefined))
    }
    if (falta() > 0) {
      // sorteio na disciplina inteira (buscar exige assunto); as já escolhidas vão para o fim do sorteio
      const evitar = [...vistas].filter((k) => k.startsWith('b:')).map((k) => Number(k.slice(2)))
      const sortear = (estilo) =>
        banco('simulado', { estilo, evitar, itens: [{ disciplinaId: nome, disciplina: nome, quantidade: falta() + evitar.length }] }).catch(() => ({ itens: [] }))
      ;((await sortear(soAE ? 'multipla' : undefined)).itens[0]?.questoes || []).map(deBanco).forEach(por)
      if (soAE && falta() > 0) ((await sortear(undefined)).itens[0]?.questoes || []).map(deBanco).forEach(por)
    }
  }
  reais.forEach(por)
  return embaralhar(lista)
}

/**
 * Cartões de estudo de uma lição: cada subtítulo (####) da teoria vira um cartão, com as citações de lei
 * em link e a pergunta rápida escrita para aquele trecho (bloco ```pergunta), se houver.
 */
function cartoesDaTeoria(teorias, n) {
  const cartoes = []
  for (const t of teorias) {
    if (!t) continue
    const pedacos = String(t.conteudo || '').split(/^(?=#### )/m).map((s) => s.trim()).filter(Boolean)
    const padrao = leiPrincipal(t.conteudo)
    pedacos.forEach((bruto) => {
      const { md: limpo, perguntas } = separarPerguntas(bruto)
      const md = linkarLeis(limpo, padrao)
      if (md) cartoes.push({ id: t.id, topico: t.titulo, secao: t.secao, md, pergunta: perguntas[0] || null, leis: leisCitadas(md) })
    })
  }
  if (n.topicos?.length) cartoes.push({ tipo: 'topicos', topico: 'Pontos do edital para estudar por fora' })
  return cartoes
}

/** Ritmo de prova da FGV usado na trilha: 3 minutos por questão */
const MIN_POR_QUESTAO = 3
const hmTempo = (min) => (min >= 60 ? `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}` : `${min} min`)

const LETRA = (v) => (typeof v === 'number' ? 'ABCDEF'[v] : v)
const nomeResposta = (q, v) => (q.ce ? (v === 0 || v === 'C' ? 'Certo' : 'Errado') : LETRA(v))

/* ───────────── Peças de tela ───────────── */

function useRelogio() {
  const [, tic] = useState(0)
  useEffect(() => {
    const t = setInterval(() => tic((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [])
}

const mmss = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, '0')
  return `${h ? `${h}:` : ''}${m}:${String(s % 60).padStart(2, '0')}`
}

function Rodape({ estado, titulo, detalhe, children }) {
  return (
    <footer className={`ts-f ${estado || ''}`} aria-live="polite">
      <div className="in">
        <div className="ts-fb">
          {titulo && <b>{titulo}</b>}
          {detalhe && <span className="ts-exp">{typeof detalhe === 'string' ? <Markdown>{detalhe}</Markdown> : detalhe}</span>}
        </div>
        {children}
      </div>
    </footer>
  )
}

const Corpo = ({ children }) => (
  <div className="ts-b">
    <div className="in">{children}</div>
  </div>
)

function Aguarde({ texto = 'Carregando…' }) {
  return (
    <>
      <Corpo>
        <p className="t-mut" style={{ marginTop: 40, textAlign: 'center' }}>
          {texto}
        </p>
      </Corpo>
      <Rodape />
    </>
  )
}

const avaliacao = (pct) =>
  pct >= 75
    ? { estado: 'ok', titulo: `Excelente! ${pct}% de acerto`, texto: 'Acima da meta de 75%. Siga em frente.' }
    : pct >= 60
      ? { estado: 'atencao', titulo: `Bom! ${pct}% de acerto`, texto: 'Perto da meta. As questões erradas voltam na revisão.' }
      : { estado: 'ruim', titulo: `${pct}% de acerto`, texto: 'Abaixo da meta: releia a teoria dos erros. Elas voltam na revisão para você refazer.' }

/* ───────────── Teoria em cartões (aprender e consultar) ───────────── */

/**
 * Cartões de teoria de uma lição: { cartoes, erro, carregando }. Com trilha, o cartão sem pergunta escrita
 * recebe uma questão da lição (de A a E primeiro) para o teste rápido.
 */
function useCartoes(no, trilha = null) {
  const [teorias, setTeorias] = useState(null)
  const [erro, setErro] = useState(false)
  useEffect(() => {
    let vivo = true
    Promise.all((no.teoriaInfo || []).map((t) => lerTeoria(t.id)))
      .then((ts) => vivo && setTeorias(ts))
      .catch(() => vivo && setErro(true))
    return () => {
      vivo = false
    }
  }, [no])
  const base = useMemo(() => (teorias ? cartoesDaTeoria(teorias, no) : []), [teorias, no])
  const [extras, setExtras] = useState([])
  // o resumo e a questão comentada já são revisão: não ganham pergunta do banco
  const semTeste = (c) => /^#### (Resumo|Questão comentada)/i.test(c.md || '')
  const faltam = base.filter((c) => c.md && !c.pergunta && !semTeste(c)).length
  useEffect(() => {
    setExtras([])
    if (!trilha || !faltam) return
    let vivo = true
    questoesDaLicao(trilha, no, faltam + 4)
      .then((qs) => vivo && setExtras(qs.filter((q) => !q.apoio?.textoApoio && !q.apoio?.contexto && !q.apoio?.comando)))
      .catch(() => {})
    return () => {
      vivo = false
    }
  }, [trilha, no, faltam])
  const cartoes = useMemo(() => {
    let k = 0
    return base.map((c) => (c.md && !c.pergunta && !semTeste(c) && extras[k] ? { ...c, pergunta: extras[k++] } : c))
  }, [base, extras])
  return { cartoes, erro, carregando: !teorias && !erro }
}

/** Pergunta rápida depois do cartão: não vale ponto nem trava o avanço, só confere se o trecho ficou */
function TesteRapido({ q }) {
  const [esc, setEsc] = useState(null)
  useEffect(() => setEsc(null), [q])
  if (!q?.opcoes?.length) return null
  const respondeu = esc != null
  const acertou = esc === q.correta
  return (
    <div className="ts-teste">
      <div className="ts-kk">
        Teste rápido{q.autoral ? '' : ` · ${q.fonte || 'questão da lição'}`} · não vale ponto
      </div>
      <Markdown className="ts-md">{q.enunciado}</Markdown>
      <div className={`ts-opts ${q.ce ? 'ce' : ''}`} role="radiogroup" aria-label="Alternativas do teste rápido">
        {q.opcoes.map((o, k) => {
          const classe = respondeu ? (o.valor === q.correta ? 'certa' : o.valor === esc ? 'errada' : '') : ''
          return (
            <button key={k} type="button" role="radio" aria-checked={o.valor === esc} className={`t-opt ${classe}`} disabled={respondeu} onClick={() => setEsc(o.valor)}>
              <span className="t-lt">{q.ce ? k + 1 : LETRA(o.valor)}</span>
              <span>{o.texto}</span>
            </button>
          )
        })}
      </div>
      {respondeu && (
        <div className={`ts-teste-r ${acertou ? 'ok' : 'ruim'}`} aria-live="polite">
          <b>{acertou ? 'Isso!' : `Não: a resposta é ${nomeResposta(q, q.correta)}.`}</b>
          {q.explicacao && <Markdown className="ts-exp">{q.explicacao}</Markdown>}
        </div>
      )}
    </div>
  )
}

/** Atalhos para o texto da lei citada no cartão */
function LerALei({ leis }) {
  if (!leis?.length) return null
  return (
    <div className="ts-leis">
      <span className="ts-kk">Ler na lei</span>
      {leis.slice(0, 6).map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="ts-lei">
          {l.rotulo} ↗
        </a>
      ))}
    </div>
  )
}

function CartaoTeoria({ card, no, teste = false }) {
  if (!card)
    return (
      <div className="ts-card">
        <p style={{ margin: 0 }}>Esta lição ainda não tem teoria no sistema. Estude pelo seu material.</p>
      </div>
    )
  if (card.tipo === 'topicos')
    return (
      <div className="ts-card">
        <h4 style={{ font: '600 20px Fredoka, sans-serif', margin: '0 0 8px' }}>{card.topico}</h4>
        <p className="t-mut">Estes itens do edital não estão na teoria do sistema. Estude pelo seu material (PDF, aula ou lei seca):</p>
        <ul className="ts-tc">
          {no.topicos.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    )
  return (
    <>
      <div className="ts-fonte">
        {card.secao ? `${card.secao} · ` : ''}
        {card.topico} ·{' '}
        <a href={`/estudos/teoria/${card.id}`} target="_blank" rel="noreferrer" style={{ color: 'var(--t-brand)' }}>
          abrir na Teoria ↗
        </a>
      </div>
      <div className="ts-card">
        <Markdown className="ts-md">{card.md}</Markdown>
        <LerALei leis={card.leis} />
      </div>
      {teste && <TesteRapido q={card.pergunta} />}
    </>
  )
}

/** Índice dos cartões: um ponto por cartão, clicável para voltar (ou pular) a qualquer um */
function IndiceCartoes({ total, atual, onIr }) {
  if (total < 2) return null
  return (
    <nav className="ts-idx" aria-label="Cartões da teoria">
      {Array.from({ length: total }, (_, k) => (
        <button key={k} type="button" className={k === atual ? 'on' : k < atual ? 'vis' : ''} aria-current={k === atual ? 'step' : undefined} aria-label={`Cartão ${k + 1}`} onClick={() => onIr(k)} />
      ))}
    </nav>
  )
}

/** Consulta à teoria da lição por cima da sessão, sem perder o ponto em que você estava */
function LeitorTeoria({ trilha, no, onFechar }) {
  const { cartoes, erro, carregando } = useCartoes(no)
  const [c, setC] = useState(0)
  useEffect(() => {
    // captura: as teclas não chegam ao questionário nem fecham a sessão
    const tecla = (e) => {
      if (e.key === 'Escape') onFechar()
      else if (e.key === 'ArrowLeft') setC((x) => Math.max(0, x - 1))
      else if (e.key === 'ArrowRight') setC((x) => Math.min(cartoes.length - 1, x + 1))
      else if (e.key !== 'Enter' && !/^[1-6]$/.test(e.key)) return
      e.stopPropagation()
      if (e.key === 'Enter' && !e.target.closest?.('button, a')) e.preventDefault()
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [onFechar, cartoes.length])

  return (
    <div className="ts-leitor" role="dialog" aria-modal="true" aria-label={`Teoria: ${no.titulo}`}>
      <div className="ts-h">
        <button type="button" className="t-x" onClick={onFechar} aria-label="Fechar a teoria e voltar à questão">
          ×
        </button>
        <span className="ts-kk" style={{ flex: 1 }}>
          Teoria · {trilha.disciplinas[no.d]?.rotulo || ''} · {no.titulo}
        </span>
      </div>
      <Corpo>
        {carregando && <p className="t-mut">Abrindo a teoria…</p>}
        {erro && <p className="t-mut">Não deu para carregar a teoria agora.</p>}
        {!carregando && !erro && (
          <>
            <IndiceCartoes total={cartoes.length} atual={c} onIr={setC} />
            <CartaoTeoria card={cartoes[c]} no={no} />
          </>
        )}
      </Corpo>
      <Rodape titulo={cartoes.length > 1 ? <span className="ts-clk">Cartão {c + 1} de {cartoes.length}</span> : null}>
        <button type="button" className="t-btn ghost" disabled={c === 0} onClick={() => setC(c - 1)}>
          Anterior
        </button>
        {c < cartoes.length - 1 ? (
          <button type="button" className="t-btn ghost" onClick={() => setC(c + 1)}>
            Próximo
          </button>
        ) : null}
        <button type="button" className="t-btn" onClick={onFechar} autoFocus>
          Voltar à questão
        </button>
      </Rodape>
    </div>
  )
}

/* ───────────── Questionário (uma questão por tela) ───────────── */

/**
 * Questões uma a uma. Dá para voltar às anteriores (só para ver: a resposta dada não muda)
 * e, se onTeoria vier, consultar a teoria da lição.
 */
/**
 * relogio: { inicio, minPorQuestao, limite } mostra o tempo no ritmo da prova; com limite, a sessão
 * termina quando o tempo acaba e as questões não respondidas contam como em branco.
 */
function Quiz({ questoes, rotulo, onResponder, onFim, onProgresso, onTeoria, teoriaAposVerificar = false, relogio = null }) {
  const [i, setI] = useState(0)
  const [sel, setSel] = useState(null)
  const [verificado, setVerificado] = useState(false)
  const [seguidas, setSeguidas] = useState(0)
  const [hist, setHist] = useState([]) // por questão: { sel, ok } (sel null = pulada)
  const [ver, setVer] = useState(null) // índice de uma questão anterior em revisão
  const res = useRef({ acertos: 0, total: 0, erradas: [], certas: [] })
  const q = questoes[i]
  const [agora, setAgora] = useState(Date.now())
  useEffect(() => {
    if (!relogio) return
    const t = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [relogio])
  const decorrido = relogio ? agora - relogio.inicio : 0
  const prazo = relogio ? questoes.length * relogio.minPorQuestao * 60000 : 0
  // no ritmo da prova até a questão atual (contando a que está na tela)
  const ritmo = relogio ? (i + 1) * relogio.minPorQuestao * 60000 : 0
  const encerrado = useRef(false)

  const marcar = (k, v) =>
    setHist((h) => {
      const n = [...h]
      n[k] = v
      return n
    })

  const verificar = useCallback(() => {
    if (sel == null || verificado) return
    const ok = sel === q.correta
    const r = res.current
    r.total++
    if (ok) {
      r.acertos++
      r.certas.push(q.chave)
    } else r.erradas.push(q.chave)
    setSeguidas((s) => (ok ? s + 1 : 0))
    setVerificado(true)
    marcar(i, { sel, ok })
    onResponder?.(q, sel, ok)
  }, [sel, verificado, q, i, onResponder])

  const continuar = useCallback(() => {
    if (!verificado) marcar(i, { sel: null, ok: null })
    if (i + 1 < questoes.length) {
      setI(i + 1)
      setSel(null)
      setVerificado(false)
      onProgresso?.((i + 1) / questoes.length)
    } else onFim(res.current)
  }, [i, verificado, questoes.length, onFim, onProgresso])

  // Tempo esgotado no simulado: o que não foi respondido conta como em branco
  useEffect(() => {
    if (!relogio?.limite || encerrado.current || decorrido < prazo) return
    encerrado.current = true
    const r = res.current
    const emBranco = questoes.length - i - (verificado ? 1 : 0)
    onFim({ ...r, total: r.total + emBranco, emBranco, esgotado: true })
  }, [relogio, decorrido, prazo, questoes.length, i, verificado, onFim])

  const voltar = useCallback(() => setVer((v) => (v == null ? (i > 0 ? i - 1 : null) : Math.max(0, v - 1))), [i])
  const avancarRevisao = useCallback(() => setVer((v) => (v == null || v + 1 >= i ? null : v + 1)), [i])

  useEffect(() => {
    const tecla = (e) => {
      if (e.target.closest?.('input, textarea, select')) return
      if (e.key === 'ArrowLeft') voltar()
      else if (ver != null) {
        if (e.key === 'Enter' || e.key === 'ArrowRight') {
          e.preventDefault()
          avancarRevisao()
        }
      } else if (e.key === 'Enter') {
        e.preventDefault()
        verificado ? continuar() : verificar()
      } else if (!verificado && /^[1-6]$/.test(e.key) && q.opcoes[Number(e.key) - 1]) setSel(q.opcoes[Number(e.key) - 1].valor)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [ver, verificado, verificar, continuar, voltar, avancarRevisao, q])

  // Questão mostrada: a atual ou uma anterior em revisão
  const idx = ver ?? i
  const atual = questoes[idx]
  const revendo = ver != null
  const h = revendo ? hist[ver] || { sel: null, ok: null } : null
  const escolha = revendo ? h.sel : sel
  const mostrarGabarito = revendo || verificado
  const podeTeoria = onTeoria && (!teoriaAposVerificar || mostrarGabarito)
  const apoio = atual.apoio

  return (
    <>
      <Corpo>
        <div className="ts-kk">
          {rotulo} · {revendo ? `revendo a questão ${idx + 1}` : `questão ${i + 1} de ${questoes.length}`}
          {relogio && (
            <span
              className={decorrido > ritmo ? 't-atencao' : 't-ok'}
              title={`Ritmo de prova: ${relogio.minPorQuestao} min por questão`}
              style={{ marginLeft: 8, fontVariantNumeric: 'tabular-nums' }}
            >
              · ⏱ {relogio.limite ? `faltam ${mmss(prazo - decorrido)}` : `${mmss(decorrido)} de ${mmss(ritmo)} no ritmo da prova`}
            </span>
          )}
        </div>
        {(i > 0 || podeTeoria) && (
          <div className="ts-nav">
            {(revendo ? ver > 0 : i > 0) && (
              <button type="button" onClick={voltar}>
                ‹ Questão anterior
              </button>
            )}
            {revendo && (
              <button type="button" onClick={() => setVer(null)}>
                Ir para a questão atual ({i + 1}) ›
              </button>
            )}
            {podeTeoria && (
              <button type="button" onClick={onTeoria}>
                Rever a teoria
              </button>
            )}
          </div>
        )}
        <div className="ts-fonte">{atual.fonte}</div>
        {apoio?.textoApoio && (
          <details className="ts-apoio">
            <summary style={{ cursor: 'pointer', fontWeight: 800 }}>Texto de apoio</summary>
            <Markdown>{apoio.textoApoio}</Markdown>
          </details>
        )}
        {apoio?.contexto && (
          <div className="ts-apoio">
            <Markdown>{apoio.contexto}</Markdown>
          </div>
        )}
        {apoio?.comando && <p className="t-mut" style={{ fontStyle: 'italic' }}>{apoio.comando}</p>}
        <Markdown className="ts-md">{atual.enunciado}</Markdown>
        <div className={`ts-opts ${atual.ce ? 'ce' : ''}`} role="radiogroup" aria-label="Alternativas">
          {atual.opcoes.map((o, k) => {
            const classe = mostrarGabarito ? (o.valor === atual.correta ? 'certa' : o.valor === escolha ? 'errada' : '') : o.valor === escolha ? 'sel' : ''
            return (
              <button key={k} type="button" role="radio" aria-checked={o.valor === escolha} className={`t-opt ${classe}`} disabled={mostrarGabarito} onClick={() => setSel(o.valor)}>
                <span className="t-lt">{atual.ce ? k + 1 : LETRA(o.valor)}</span>
                <span>{o.texto}</span>
              </button>
            )
          })}
        </div>
      </Corpo>
      {revendo ? (
        <Rodape
          estado={h.ok == null ? 'atencao' : h.ok ? 'ok' : 'ruim'}
          titulo={h.ok == null ? `Pulada · resposta: ${nomeResposta(atual, atual.correta)}` : h.ok ? 'Você acertou' : `Você errou · resposta: ${nomeResposta(atual, atual.correta)}`}
          detalhe={atual.explicacao}
        >
          <button type="button" className="t-btn" onClick={avancarRevisao} autoFocus>
            {ver + 1 < i ? 'Próxima' : `Voltar à questão ${i + 1}`}
          </button>
        </Rodape>
      ) : verificado ? (
        <Rodape
          estado={sel === q.correta ? 'ok' : 'ruim'}
          titulo={sel === q.correta ? (seguidas >= 3 ? `Correto! ${seguidas} seguidas` : 'Correto!') : `Resposta: ${nomeResposta(q, q.correta)}`}
          detalhe={q.explicacao}
        >
          <button type="button" className="t-btn" onClick={continuar} autoFocus>
            Continuar
          </button>
        </Rodape>
      ) : (
        <Rodape>
          <button type="button" className="t-btn ghost" onClick={continuar} title="Pula sem registrar resposta">
            Pular
          </button>
          <button type="button" className="t-btn" disabled={sel == null} onClick={verificar}>
            Verificar
          </button>
        </Rodape>
      )}
    </>
  )
}

/** Tela de resultado de um bloco de questões */
function Resultado({ res, onContinuar, extra }) {
  const pct = res.total ? Math.round((100 * res.acertos) / res.total) : 0
  const a = avaliacao(pct)
  return (
    <>
      <Corpo>
        <div className="ts-end">
          <h2>{res.acertos} de {res.total} certas</h2>
          {extra}
        </div>
      </Corpo>
      <Rodape estado={res.total ? a.estado : ''} titulo={res.total ? a.titulo : 'Nenhuma resposta registrada'} detalhe={res.total ? a.texto : null}>
        <button type="button" className="t-btn" onClick={onContinuar} autoFocus>
          Continuar
        </button>
      </Rodape>
    </>
  )
}

/* ───────────── Etapas ───────────── */

/**
 * Aprender: a teoria do sistema em cartões, com cronômetro; dá para parar no meio e retomar.
 * leitura: só reler (lição já estudada) — não mexe nas etapas nem dá XP, só conta o tempo como revisão.
 */
function Aprender({ trilha, no, tarefa, rec, alvo, salvarLicao, onFim, onProgresso, leitura = false }) {
  const { cartoes, erro, carregando } = useCartoes(no, trilha)
  const [c, setC] = useState(0)
  // Sessão de 10 minutos: um bloco de cartões a partir de onde parou; dá para seguir além dele
  const [bloco, setBloco] = useState(!!tarefa?.bloco && !leitura)
  const inicioBloco = Math.min(rec.part?.c || 0, Math.max(0, cartoes.length - 1))
  const fimBloco = bloco && cartoes.length ? fimDoBloco(cartoes, inicioBloco) : cartoes.length - 1
  const inicio = useRef(Date.now())
  const marcarTeoriaLida = useEstudosStore((s) => s.marcarTeoriaLida)
  const marcarEditalTrilha = useEstudosStore((s) => s.marcarEditalTrilha)
  const registrarTempoTrilha = useEstudosStore((s) => s.registrarTempoTrilha)
  const trilhaSalvar = useEstudosStore((s) => s.trilhaSalvar)
  useRelogio()

  useEffect(() => {
    if (cartoes.length && !leitura) setC(Math.min(rec.part?.c || 0, cartoes.length - 1))
    // só ao carregar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartoes.length])
  useEffect(() => {
    if (!cartoes.length) return
    if (bloco) onProgresso(Math.min(1, (c - inicioBloco + 1) / (fimBloco - inicioBloco + 1)))
    else onProgresso((c + 1) / cartoes.length)
  }, [c, cartoes.length, onProgresso, bloco, inicioBloco, fimBloco])
  useEffect(() => {
    const tecla = (e) => {
      if (e.target.closest?.('input, textarea, select')) return
      if (e.key === 'ArrowLeft') setC((x) => Math.max(0, x - 1))
      else if (e.key === 'ArrowRight') setC((x) => Math.min(Math.max(0, cartoes.length - 1), x + 1))
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [cartoes.length])

  const minutos = () => Math.max(1, Math.round((Date.now() - inicio.current) / 60000))
  const T = diaKey()

  const concluir = () => {
    const m = minutos()
    if (leitura) {
      registrarTempoTrilha(alvo, m, 'revisao')
      onFim({ min: m })
      return
    }
    salvarLicao((r) => ({ t: r.t || T, part: null }))
    ;(no.teoriaInfo || []).forEach((t) => marcarTeoriaLida(t.id, true))
    marcarEditalTrilha(alvo, 'estudando')
    registrarTempoTrilha(alvo, m, 'teoria')
    onFim({ min: m })
  }
  // proximo: cartão por onde recomeçar (no fim de um bloco de 10 min, o seguinte ao último lido)
  const pararAqui = (proximo = c) => {
    const m = Math.max(5, minutos())
    salvarLicao((r) => ({ part: { m: (r.part?.m || 0) + m, last: m, d: T, c: proximo } }))
    trilhaSalvar(ids.dia(trilha.id, T), (r) => ({ tipo: 'dia', trilhaId: trilha.id, dia: T, px: (r.px || 0) + 1 }))
    marcarEditalTrilha(alvo, 'estudando')
    registrarTempoTrilha(alvo, m, 'teoria')
    onFim({ min: m, parte: true })
  }

  if (erro)
    return (
      <>
        <Corpo>
          <h2>Não deu para carregar a teoria</h2>
          <p className="t-mut">Verifique a conexão e tente de novo.</p>
        </Corpo>
        <Rodape estado="ruim" titulo="Falha ao carregar">
          <button type="button" className="t-btn" onClick={() => onFim({ min: 0, pulou: true })}>
            Pular etapa
          </button>
        </Rodape>
      </>
    )
  if (carregando) return <Aguarde texto="Abrindo a teoria…" />

  const ultimo = c >= cartoes.length - 1
  const jaEstudada = !leitura && rec.t
  return (
    <>
      <Corpo>
        <div className="ts-kk">
          {leitura ? 'Reler a teoria' : bloco ? 'Aprender em 10 min' : 'Aprender'} · {trilha.disciplinas[no.d]?.rotulo || ''} · cartão {Math.min(c + 1, cartoes.length || 1)} de {cartoes.length || 1}
        </div>
        <h2>{no.titulo}</h2>
        <IndiceCartoes total={cartoes.length} atual={c} onIr={setC} />
        <CartaoTeoria key={c} card={cartoes[c]} no={no} teste />
      </Corpo>
      <Rodape titulo={<span className="ts-clk">⏱ {mmss(Date.now() - inicio.current)}</span>}>
        {c > 0 && (
          <button type="button" className="t-btn ghost" onClick={() => setC(c - 1)}>
            Anterior
          </button>
        )}
        {!ultimo && !leitura && !jaEstudada && !(bloco && c >= fimBloco) && (
          <button type="button" className="t-btn ghost" onClick={() => pararAqui()} title="Guarda o tempo e a posição; a próxima parte continua daqui">
            Parar aqui
          </button>
        )}
        {ultimo ? (
          <button type="button" className="t-btn" onClick={concluir}>
            {leitura || jaEstudada ? 'Terminar' : 'Concluir teoria'}
          </button>
        ) : bloco && c >= fimBloco ? (
          <>
            <button type="button" className="t-btn ghost" onClick={() => setBloco(false)}>
              Continuar a lição
            </button>
            <button type="button" className="t-btn" onClick={() => pararAqui(c + 1)}>
              Terminar os 10 min
            </button>
          </>
        ) : (
          <button type="button" className="t-btn" onClick={() => setC(c + 1)}>
            Próximo
          </button>
        )}
      </Rodape>
    </>
  )
}

/** Praticar (10 questões), revisão de 24 h (5) e revisão espaçada (3): erradas antes, depois novas */
function Questoes({ trilha, no, tarefa, rec, alvo, salvarLicao, onFim, onProgresso }) {
  const k = tarefa.k
  // e = refazer só as que você errou nesta lição
  // curta: prática de 10 minutos (5 questões); a etapa fecha quando a lição soma 10 questões praticadas
  const curta = k === 'q' && !!tarefa.curta
  const quantas = k === 'q' ? (curta ? QUESTOES_CURTA : 10) : k === 'r' ? 5 : k === 'e' ? Math.min(10, Math.max(1, (rec.erradas || []).length)) : 3
  const revisao = k === 'r' || k === 's'
  const [fase, setFase] = useState(revisao ? 'lembrar' : 'quiz')
  const [leitor, setLeitor] = useState(false)
  const [questoes, setQuestoes] = useState(null)
  const [res, setRes] = useState(null)
  const inicio = useRef(Date.now())
  const responderQuestaoTrilha = useEstudosStore((s) => s.responderQuestaoTrilha)
  const responderItemProva = useEstudosStore((s) => s.responderItemProva)
  const registrarTempoTrilha = useEstudosStore((s) => s.registrarTempoTrilha)
  const trilhaSalvar = useEstudosStore((s) => s.trilhaSalvar)

  useEffect(() => {
    let vivo = true
    questoesDaLicao(trilha, no, quantas, rec.erradas || [])
      .then((qs) => vivo && setQuestoes(qs))
      .catch(() => vivo && setQuestoes([]))
    return () => {
      vivo = false
    }
    // carrega uma vez por etapa
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const responder = useCallback(
    (q, valor, ok) => {
      if (q.origem === 'prova') responderItemProva(q.raw, valor, 'trilha')
      else responderQuestaoTrilha(alvo, ok)
    },
    [alvo, responderItemProva, responderQuestaoTrilha]
  )

  const fechar = (r) => {
    const T = diaKey()
    const m = Math.max(1, Math.round((Date.now() - inicio.current) / 60000))
    const pct = r.pct ?? (r.total ? r.acertos / r.total : null)
    salvarLicao((x) => {
      const erradas = [...new Set([...(x.erradas || []).filter((e) => !r.certas.includes(e)), ...r.erradas])].slice(-40)
      const patch = r.manual ? {} : { qa: { n: (x.qa?.n || 0) + r.total, a: (x.qa?.a || 0) + r.acertos }, erradas }
      if (k === 'q' && curta) {
        patch.qp = (x.qp || 0) + r.total
        if (patch.qp >= 10 || r.manual) patch.q = x.q || T
      } else if (k === 'q') patch.q = x.q || T
      if (k === 'r') patch.r = x.r || T
      if (k === 's') {
        // revisão espaçada: sobe de nível se foi bem, repete o intervalo se foi médio, volta ao início se foi mal
        const lv = x.card?.lv || 1
        const novo = pct == null || pct >= 0.8 ? lv + 1 : pct >= 0.5 ? lv : 0
        patch.card = { lv: novo, due: somaDias(T, LAD[Math.min(novo, LAD.length - 1)]) }
      }
      return patch
    })
    if (k === 's') trilhaSalvar(ids.dia(trilha.id, T), (x) => ({ tipo: 'dia', trilhaId: trilha.id, dia: T, rv: (x.rv || 0) + 1 }))
    registrarTempoTrilha(alvo, m, k === 'q' ? 'questoes' : 'revisao')
    onFim({ min: m, acertos: r.acertos, total: r.total })
  }

  const rotulo = { q: 'Praticar', r: 'Revisão de 24h', s: 'Revisão espaçada', e: 'Refazer as erradas' }[k]
  // Em banca de múltipla escolha, a prática mostra o tempo no ritmo da prova (3 min por questão), sem cortar
  const relogioRef = useRef(null)
  const relogioPratica = () => {
    if (estiloPadrao(trilha.banca) !== 'multipla') return null
    if (!relogioRef.current) relogioRef.current = { inicio: Date.now(), minPorQuestao: MIN_POR_QUESTAO, limite: false }
    return relogioRef.current
  }
  const partes = (no.teoriaInfo || []).flatMap((t) => (t.partes?.length ? t.partes : [t.titulo]))
  const pontos = partes.length ? partes : no.topicos || []

  if (fase === 'lembrar')
    return (
      <>
        <Corpo>
          <div className="ts-kk">{rotulo} · recordação ativa</div>
          <h2>{no.titulo}</h2>
          <div className="ts-card">
            <p style={{ marginTop: 0 }}>
              <b>Sem olhar o material</b>, explique em voz alta (ou escreva) o essencial de cada ponto. Depois, {questoes?.length ? 'confirme com questões' : 'avalie como foi'}.
            </p>
            <ul className="ts-tc">
              {pontos.slice(0, 12).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </Corpo>
        {questoes == null ? (
          <Rodape titulo={<span className="t-mut">Separando questões…</span>} />
        ) : questoes.length ? (
          <Rodape>
            <button type="button" className="t-btn" onClick={() => setFase('quiz')} autoFocus>
              Testar com {questoes.length} {questoes.length === 1 ? 'questão' : 'questões'}
            </button>
          </Rodape>
        ) : (
          <Rodape titulo="Como foi a recordação?">
            <button type="button" className="t-btn ghost" onClick={() => fechar({ manual: true, pct: 0.3, acertos: 0, total: 0 })}>
              Esqueci
            </button>
            <button type="button" className="t-btn ghost" onClick={() => fechar({ manual: true, pct: 0.6, acertos: 0, total: 0 })}>
              Mais ou menos
            </button>
            <button type="button" className="t-btn" onClick={() => fechar({ manual: true, pct: 1, acertos: 0, total: 0 })}>
              Lembrei bem
            </button>
          </Rodape>
        )}
      </>
    )

  if (questoes == null) return <Aguarde texto="Separando questões…" />

  if (!questoes.length)
    return (
      <>
        <Corpo>
          <div className="ts-kk">{rotulo}</div>
          <h2>{no.titulo}</h2>
          <div className="ts-card">
            <p style={{ margin: 0 }}>Não há questões no sistema para esta lição ainda. Resolva questões por fora e conclua a etapa quando terminar.</p>
          </div>
        </Corpo>
        <Rodape>
          <button type="button" className="t-btn" onClick={() => fechar({ manual: true, acertos: 0, total: 0 })}>
            Concluir etapa
          </button>
        </Rodape>
      </>
    )

  if (fase === 'quiz')
    return (
      <>
        <Quiz
          questoes={questoes}
          rotulo={rotulo}
          relogio={relogioPratica()}
          onResponder={responder}
          onProgresso={onProgresso}
          onTeoria={() => setLeitor(true)}
          teoriaAposVerificar={revisao}
          onFim={(r) => {
            setRes(r)
            setFase('fim')
            onProgresso(1)
          }}
        />
        {leitor && <LeitorTeoria trilha={trilha} no={no} onFechar={() => setLeitor(false)} />}
      </>
    )

  return <Resultado res={res} onContinuar={() => fechar(res)} />
}

/** Simulado do mundo: questões do banco nas disciplinas do mundo; o resultado vai para Simulados */
function Simulado({ trilha, no, onFim, onProgresso }) {
  const [fase, setFase] = useState('intro')
  const [questoes, setQuestoes] = useState(null)
  const [res, setRes] = useState(null)
  const inicio = useRef(null)
  const respostas = useRef([])
  const { concurso, disciplinas: discEdital } = useConcurso()
  // Tempo de prova: 3 min por questão; quando acaba, o que faltar conta em branco
  const relogioSim = useMemo(() => (fase === 'quiz' ? { inicio: inicio.current, minPorQuestao: MIN_POR_QUESTAO, limite: true } : null), [fase])
  const registrarSimulado = useEstudosStore((s) => s.registrarSimulado)
  const trilhaSalvar = useEstudosStore((s) => s.trilhaSalvar)
  useRelogio()

  const discs = useMemo(() => {
    let cods = [...new Set(no.mundo.licoes.map((l) => l.d))].filter((c) => trilha.disciplinas[c]?.nome)
    if (!cods.length) cods = Object.keys(trilha.disciplinas).filter((c) => trilha.disciplinas[c]?.nome)
    // CI e LA usam a mesma matéria no banco
    const nomes = [...new Set(cods.map((c) => trilha.disciplinas[c].nome))]
    return nomes
  }, [no, trilha])

  const comecar = async () => {
    setFase('carregando')
    const total = no.questoes || 20
    const cada = Math.max(2, Math.ceil(total / discs.length))
    try {
      const r = await banco('simulado', { estilo: 'multipla', itens: discs.map((d) => ({ disciplinaId: d, disciplina: d, quantidade: cada })) })
      let qs = r.itens.flatMap((it) => it.questoes.map((q) => ({ ...deBanco(q), disciplinaTrilha: it.disciplina })))
      if (qs.length < total / 2) {
        // poucas de múltipla escolha: completa com qualquer estilo
        const r2 = await banco('simulado', { itens: discs.map((d) => ({ disciplinaId: d, disciplina: d, quantidade: cada })), evitar: [] })
        const vistas = new Set(qs.map((q) => q.chave))
        qs = [...qs, ...r2.itens.flatMap((it) => it.questoes.map((q) => ({ ...deBanco(q), disciplinaTrilha: it.disciplina }))).filter((q) => !vistas.has(q.chave))]
      }
      qs = embaralhar(qs).slice(0, total)
      setQuestoes(qs)
      inicio.current = Date.now()
      setFase(qs.length ? 'quiz' : 'vazio')
    } catch {
      setFase('erro')
    }
  }

  const fechar = () => {
    const T = diaKey()
    const pct = res.total ? Math.round((100 * res.acertos) / res.total) : 0
    const duracaoMin = Math.max(1, Math.round((Date.now() - inicio.current) / 60000))
    trilhaSalvar(ids.boss(trilha.id, no.id), (r) => ({ tipo: 'boss', trilhaId: trilha.id, mundoId: no.id, s: Math.max(r.s || 0, pct), ultimo: pct, d: r.d || T }))
    // No concurso ativo, entra em Simulados, nas questões por tópico e no tempo de estudo
    if (concurso && res.total) {
      const feitas = respostas.current
        .map(({ q, valor }) => {
          const d = acharDisciplina(q.disciplinaTrilha, discEdital)
          return d ? { ...q.raw, disciplinaId: d.id, resposta: valor, correta: q.correta } : null
        })
        .filter(Boolean)
      if (feitas.length) {
        const resultados = [...new Set(feitas.map((q) => q.disciplinaId))].map((id) => {
          const qs = feitas.filter((q) => q.disciplinaId === id)
          return { disciplinaId: id, total: qs.length, acertos: qs.filter((q) => q.resposta === q.correta).length, brancos: 0 }
        })
        registrarSimulado(
          {
            nome: `Trilha · ${no.mundo.nome}`,
            data: T,
            banca: trilha.banca || '',
            modo: 'normal',
            duracaoMin,
            obs: 'Simulado de fim de mundo da trilha',
            resultados,
            origem: 'banco',
            itensBanco: feitas.map((q) => ({ id: q.id, disciplinaId: q.disciplinaId, resposta: q.resposta })),
          },
          feitas
        )
      }
    }
    onFim({ min: duracaoMin, acertos: res.acertos, total: res.total })
  }

  if (fase === 'intro' || fase === 'carregando')
    return (
      <>
        <Corpo>
          <div className="ts-kk">Simulado · {no.mundo.nome}</div>
          <h2>{no.titulo}</h2>
          <div className="ts-card">
            <p style={{ marginTop: 0 }}>
              <b>{no.questoes} questões</b> de múltipla escolha, sorteadas do banco nas matérias deste mundo, com correção a cada questão. Meta: <b>75%</b> (vale +25 XP).
              {' '}Tempo de prova: <b>{hmTempo((no.questoes || 20) * MIN_POR_QUESTAO)}</b>, {MIN_POR_QUESTAO} minutos por questão, como na prova da FGV. Quando o tempo acaba, as que faltarem contam em branco.
            </p>
            <ul className="ts-tc">
              {discs.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p className="t-mut" style={{ marginBottom: 0 }}>
              {concurso ? 'O resultado também entra em Simulados, nas questões por tópico e no tempo de estudo do concurso ativo.' : 'Escolha um concurso ativo para o resultado entrar também em Simulados.'}
            </p>
          </div>
        </Corpo>
        <Rodape>
          <button type="button" className="t-btn" onClick={comecar} disabled={fase === 'carregando'} autoFocus>
            {fase === 'carregando' ? 'Sorteando…' : 'Começar simulado'}
          </button>
        </Rodape>
      </>
    )

  if (fase === 'erro' || fase === 'vazio')
    return (
      <>
        <Corpo>
          <h2>{fase === 'erro' ? 'Não deu para montar o simulado' : 'Sem questões no banco para estas matérias'}</h2>
        </Corpo>
        <Rodape estado="ruim">
          <button type="button" className="t-btn ghost" onClick={() => onFim({ min: 0, pulou: true })}>
            Voltar
          </button>
          {fase === 'erro' && (
            <button type="button" className="t-btn" onClick={comecar}>
              Tentar de novo
            </button>
          )}
        </Rodape>
      </>
    )

  if (fase === 'quiz')
    return (
      <Quiz
        questoes={questoes}
        rotulo="Simulado"
        relogio={relogioSim}
        onResponder={(q, valor) => respostas.current.push({ q, valor })}
        onProgresso={onProgresso}
        onFim={(r) => {
          setRes(r)
          setFase('fim')
          onProgresso(1)
        }}
      />
    )

  return (
    <Resultado
      res={res}
      onContinuar={fechar}
      extra={
        <p className="t-mut">
          {res.esgotado ? `Tempo esgotado: ${res.emBranco} ${res.emBranco === 1 ? 'questão ficou' : 'questões ficaram'} em branco.` : `Tempo: ${mmss(Date.now() - inicio.current)}`}
        </p>
      }
    />
  )
}

/** Atividade externa (prova anterior, discursiva, revisão de erros…): abre a página certa e marca como feita */
function Atividade({ no, salvarLicao, onFim, onAbrir }) {
  return (
    <>
      <Corpo>
        <div className="ts-kk">Atividade · {no.mundo.nome}</div>
        <h2>{no.titulo}</h2>
        <div className="ts-card">
          <p style={{ margin: 0 }}>{no.descricao}</p>
        </div>
        <p className="t-mut">Faça a atividade na página indicada e volte aqui para marcar como concluída.</p>
      </Corpo>
      <Rodape>
        <button type="button" className="t-btn ghost" onClick={() => onAbrir(no.link)}>
          Abrir a página
        </button>
        <button
          type="button"
          className="t-btn"
          onClick={() => {
            salvarLicao((r) => ({ f: r.f || diaKey() }))
            onFim({ min: 0 })
          }}
        >
          Já concluí
        </button>
      </Rodape>
    </>
  )
}

/* ───────────── Sessão ───────────── */

/**
 * Sessão em tela cheia: uma sequência de etapas (aprender, praticar, revisar, simulado, atividade).
 * tarefas: [{ k, key, part? }] — key é o id da lição (ou do mundo, no simulado).
 */
export default function Sessao({ trilha, nos, tarefas, onFechar }) {
  const navigate = useNavigate()
  const registros = useEstudosStore((s) => s.trilha)
  const trilhaSalvar = useEstudosStore((s) => s.trilhaSalvar)
  const marcarEditalTrilha = useEstudosStore((s) => s.marcarEditalTrilha)
  const p = useMemo(() => lerProgresso(registros, trilha), [registros, trilha])
  const D = useMemo(() => derivar(p, nos), [p, nos])
  const porId = useMemo(() => Object.fromEntries(nos.map((n) => [n.tipo === 'boss' ? `b:${n.id}` : n.id, n])), [nos])
  const noDe = (t) => porId[t.k === 'b' ? `b:${t.key}` : t.key]

  const [i, setI] = useState(tarefas.length > 1 ? -1 : 0)
  const [sub, setSub] = useState(0)
  const xp0 = useRef(D.xp)
  const inicio = useRef(Date.now())
  const tot = useRef({ min: 0, acertos: 0, total: 0, feitas: 0 })
  const contou = useRef(false)
  useRelogio()

  useEffect(() => {
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const esc = (e) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', esc)
    return () => {
      document.body.style.overflow = antes
      window.removeEventListener('keydown', esc)
    }
  }, [onFechar])

  const fim = i >= tarefas.length
  // Sessão de hoje completa (mais de uma etapa feita): conta para a conquista
  useEffect(() => {
    if (fim && !contou.current && tarefas.length > 1 && tot.current.feitas > 0) {
      contou.current = true
      const T = diaKey()
      trilhaSalvar(ids.dia(trilha.id, T), (r) => ({ tipo: 'dia', trilhaId: trilha.id, dia: T, sess: (r.sess || 0) + 1 }))
    }
  }, [fim, tarefas.length, trilha.id, trilhaSalvar])

  const onProgresso = useCallback((f) => setSub(f), [])

  const avancar = (t, r) => {
    tot.current.min += r.min || 0
    tot.current.acertos += r.acertos || 0
    tot.current.total += r.total || 0
    if (!r.pulou) tot.current.feitas++
    // Lição com as três etapas feitas: tópico do edital concluído e revisão espaçada agendada
    const no = noDe(t)
    if (no?.tipo === 'licao') {
      const pa = lerProgresso(useEstudosStore.getState().trilha, trilha)
      const rec = pa.licoes[no.id] || {}
      if (feito(pa, no)) {
        marcarEditalTrilha(alvoDe(trilha, no), 'concluido')
        if (!rec.card) trilhaSalvar(ids.licao(trilha.id, no.id), { card: { lv: 1, due: somaDias(diaKey(), LAD[1]) } })
      }
    }
    setSub(0)
    setI((x) => x + 1)
  }

  // sai da trilha para a página da atividade (o progresso já está salvo)
  const abrir = (link) => navigate(link)

  const pctBarra = tarefas.length ? Math.round((100 * (Math.max(0, i) + (fim ? 0 : sub))) / tarefas.length) : 100
  const ganho = D.xp - xp0.current

  let conteudo
  if (i === -1) {
    conteudo = (
      <>
        <Corpo>
          <div className="ts-kk" style={{ '--c': 'var(--t-brand)' }}>
            Sessão de hoje
          </div>
          <h2>{tarefas.length} etapas, na ordem certa</h2>
          <ul className="t-tl">
            {tarefas.map((t, j) => {
              const no = noDe(t)
              return (
                <li key={j} className="t-tk" style={{ '--c': no?.mundo.cor }}>
                  <span className="t-ab">{no?.d === 'SI' ? '★' : no?.d}</span>
                  <span className="t-tt">
                    {no?.titulo}
                    <small>{nomeEtapa(t)}</small>
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="t-mut">As revisões vêm primeiro (a memória agradece), depois teoria e questões. Dá para sair a qualquer momento: o que já foi feito fica salvo.</p>
        </Corpo>
        <Rodape>
          <button type="button" className="t-btn" onClick={() => setI(0)} autoFocus>
            Começar
          </button>
        </Rodape>
      </>
    )
  } else if (fim) {
    const pct = tot.current.total ? Math.round((100 * tot.current.acertos) / tot.current.total) : null
    const meta = Number(p.cfg.goal) || 30
    conteudo = (
      <>
        <Corpo>
          <div className="ts-end">
            <Chama />
            <h2>{tarefas.length > 1 ? 'Sessão concluída!' : tarefas[0]?.bloco || tarefas[0]?.curta ? '10 minutos feitos!' : 'Etapa concluída!'}</h2>
            <p>
              Ofensiva de <b>{D.streak}</b> {D.streak === 1 ? 'dia' : 'dias'}. {D.tx >= meta ? 'Meta do dia batida.' : `Faltam ${meta - D.tx} XP para a meta do dia.`}
            </p>
            <div className="ts-tiles">
              <div className="ts-tile">
                <b>+{ganho}</b>XP
              </div>
              <div className="ts-tile">
                <b>{mmss(Date.now() - inicio.current)}</b>tempo
              </div>
              <div className="ts-tile">
                <b>{pct == null ? '—' : `${pct}%`}</b>acerto
              </div>
            </div>
          </div>
        </Corpo>
        <Rodape estado="ok">
          <button type="button" className="t-btn" onClick={onFechar} autoFocus>
            Continuar
          </button>
        </Rodape>
      </>
    )
  } else {
    const t = tarefas[i]
    const no = noDe(t)
    if (!no) {
      conteudo = <Aguarde texto="Etapa não encontrada." />
    } else {
      const rec = (t.k === 'b' ? p.boss[no.id] : p.licoes[no.id]) || {}
      const alvo = alvoDe(trilha, no)
      const salvarLicao = (patch) =>
        trilhaSalvar(ids.licao(trilha.id, no.id), (r) => ({ tipo: 'licao', trilhaId: trilha.id, licaoId: no.id, ...(typeof patch === 'function' ? patch(r) : patch) }))
      const props = { trilha, no, tarefa: t, rec, alvo, salvarLicao, onProgresso, onFim: (r) => avancar(t, r) }
      conteudo =
        t.k === 't' || t.k === 'l' ? <Aprender key={i} {...props} leitura={t.k === 'l'} /> : t.k === 'b' ? <Simulado key={i} {...props} /> : t.k === 'f' ? <Atividade key={i} {...props} onAbrir={abrir} /> : <Questoes key={i} {...props} />
    }
  }

  const corAtual = i >= 0 && !fim ? noDe(tarefas[i])?.mundo.cor : 'var(--t-brand)'
  return (
    <div className="tses" role="dialog" aria-modal="true" aria-label="Sessão de estudo" style={{ '--c': corAtual }}>
      <div className="ts-h">
        <button type="button" className="t-x" onClick={onFechar} aria-label="Sair da sessão (o progresso fica salvo)">
          ×
        </button>
        <div className="ts-p" role="progressbar" aria-valuenow={fim ? 100 : pctBarra} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: `${fim ? 100 : pctBarra}%` }} />
        </div>
        <span className="ts-x">
          <Moeda />+{ganho}
        </span>
      </div>
      {conteudo}
    </div>
  )
}
