import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { diaKey, somaDias, useConcurso, useEstudosStore } from '../../../store/estudosStore'
import { acharDisciplina } from '../../../store/vinculos'
import { banco } from '../banco'
import Markdown from '../Markdown'
import { opcoesDoItem, rotuloFonte } from '../provas/ItemProva'
import { Chama, Moeda } from './icones'
import { LAD, derivar, feito, ids, lerProgresso, nomeEtapa } from './motor'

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

  const reais = embaralhar(teorias.flatMap((t) => t?.questoes || []).filter(itemValido)).map(deProva)
  const limiteReais = lista.length + Math.ceil((quantas - lista.length) * 0.4)
  for (const q of reais) if (lista.length < limiteReais) por(q)

  const falta = () => quantas - lista.length
  if (nome && falta() > 0) {
    const assuntos = (n.assuntos || []).slice(0, 6)
    if (assuntos.length) {
      const cada = Math.max(3, Math.ceil(falta() / assuntos.length) + 1)
      const filas = await Promise.all(assuntos.map((a) => banco('buscar', { disciplina: nome, caminho: [a], quantidade: cada }).then((r) => r.questoes).catch(() => [])))
      // intercala os assuntos para a prática não ficar toda num só
      while (falta() > 0 && filas.some((f) => f.length)) for (const f of filas) if (f.length) por(deBanco(f.shift()))
    }
    if (falta() > 0) {
      // sorteio na disciplina inteira (buscar exige assunto); as já escolhidas vão para o fim do sorteio
      const evitar = [...vistas].filter((k) => k.startsWith('b:')).map((k) => Number(k.slice(2)))
      const r = await banco('simulado', { evitar, itens: [{ disciplinaId: nome, disciplina: nome, quantidade: falta() + evitar.length }] }).catch(() => ({ itens: [] }))
      ;(r.itens[0]?.questoes || []).map(deBanco).forEach(por)
    }
  }
  reais.forEach(por)
  return embaralhar(lista)
}

/** Cartões de estudo de uma lição: cada subtítulo (####) da teoria vira um cartão */
function cartoesDaTeoria(teorias, n) {
  const cartoes = []
  for (const t of teorias) {
    if (!t) continue
    const pedacos = String(t.conteudo || '').split(/^(?=#### )/m).map((s) => s.trim()).filter(Boolean)
    pedacos.forEach((md) => cartoes.push({ id: t.id, topico: t.titulo, secao: t.secao, md }))
  }
  if (n.topicos?.length) cartoes.push({ tipo: 'topicos', topico: 'Pontos do edital para estudar por fora' })
  return cartoes
}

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

/* ───────────── Questionário (uma questão por tela) ───────────── */

function Quiz({ questoes, rotulo, onResponder, onFim, onProgresso }) {
  const [i, setI] = useState(0)
  const [sel, setSel] = useState(null)
  const [verificado, setVerificado] = useState(false)
  const [seguidas, setSeguidas] = useState(0)
  const res = useRef({ acertos: 0, total: 0, erradas: [], certas: [] })
  const q = questoes[i]
  const acertou = verificado && sel === q.correta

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
    onResponder?.(q, sel, ok)
  }, [sel, verificado, q, onResponder])

  const continuar = useCallback(() => {
    if (i + 1 < questoes.length) {
      setI(i + 1)
      setSel(null)
      setVerificado(false)
      onProgresso?.((i + 1) / questoes.length)
    } else onFim(res.current)
  }, [i, questoes.length, onFim, onProgresso])

  useEffect(() => {
    const tecla = (e) => {
      if (e.target.closest?.('input, textarea, select')) return
      if (e.key === 'Enter') {
        e.preventDefault()
        verificado ? continuar() : verificar()
      } else if (!verificado && /^[1-6]$/.test(e.key) && q.opcoes[Number(e.key) - 1]) setSel(q.opcoes[Number(e.key) - 1].valor)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [verificado, verificar, continuar, q])

  const apoio = q.apoio
  return (
    <>
      <Corpo>
        <div className="ts-kk">
          {rotulo} · questão {i + 1} de {questoes.length}
        </div>
        <div className="ts-fonte">{q.fonte}</div>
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
        <Markdown className="ts-md">{q.enunciado}</Markdown>
        <div className={`ts-opts ${q.ce ? 'ce' : ''}`} role="radiogroup" aria-label="Alternativas">
          {q.opcoes.map((o, k) => {
            const classe = verificado ? (o.valor === q.correta ? 'certa' : o.valor === sel ? 'errada' : '') : o.valor === sel ? 'sel' : ''
            return (
              <button key={k} type="button" role="radio" aria-checked={o.valor === sel} className={`t-opt ${classe}`} disabled={verificado} onClick={() => setSel(o.valor)}>
                <span className="t-lt">{q.ce ? k + 1 : LETRA(o.valor)}</span>
                <span>{o.texto}</span>
              </button>
            )
          })}
        </div>
      </Corpo>
      {verificado ? (
        <Rodape
          estado={acertou ? 'ok' : 'ruim'}
          titulo={acertou ? (seguidas >= 3 ? `Correto! ${seguidas} seguidas` : 'Correto!') : `Resposta: ${nomeResposta(q, q.correta)}`}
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

/** Aprender: a teoria do sistema em cartões, com cronômetro; dá para parar no meio e retomar */
function Aprender({ trilha, no, rec, alvo, salvarLicao, onFim, onProgresso }) {
  const [teorias, setTeorias] = useState(null)
  const [erro, setErro] = useState(false)
  const [c, setC] = useState(0)
  const inicio = useRef(Date.now())
  const marcarTeoriaLida = useEstudosStore((s) => s.marcarTeoriaLida)
  const marcarEditalTrilha = useEstudosStore((s) => s.marcarEditalTrilha)
  const registrarTempoTrilha = useEstudosStore((s) => s.registrarTempoTrilha)
  const trilhaSalvar = useEstudosStore((s) => s.trilhaSalvar)
  useRelogio()

  useEffect(() => {
    let vivo = true
    Promise.all((no.teoriaInfo || []).map((t) => lerTeoria(t.id)))
      .then((ts) => vivo && setTeorias(ts))
      .catch(() => vivo && setErro(true))
    return () => {
      vivo = false
    }
  }, [no])

  const cartoes = useMemo(() => (teorias ? cartoesDaTeoria(teorias, no) : []), [teorias, no])
  useEffect(() => {
    if (cartoes.length) setC(Math.min(rec.part?.c || 0, cartoes.length - 1))
    // só ao carregar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartoes.length])
  useEffect(() => {
    if (cartoes.length) onProgresso((c + 1) / cartoes.length)
  }, [c, cartoes.length, onProgresso])

  const minutos = () => Math.max(1, Math.round((Date.now() - inicio.current) / 60000))
  const T = diaKey()

  const concluir = () => {
    const m = minutos()
    salvarLicao((r) => ({ t: r.t || T, part: null }))
    ;(no.teoriaInfo || []).forEach((t) => marcarTeoriaLida(t.id, true))
    marcarEditalTrilha(alvo, 'estudando')
    registrarTempoTrilha(alvo, m, 'teoria')
    onFim({ min: m })
  }
  const pararAqui = () => {
    const m = Math.max(5, minutos())
    salvarLicao((r) => ({ part: { m: (r.part?.m || 0) + m, last: m, d: T, c } }))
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
  if (!teorias) return <Aguarde texto="Abrindo a teoria…" />

  const ultimo = c >= cartoes.length - 1
  const card = cartoes[c]
  return (
    <>
      <Corpo>
        <div className="ts-kk">
          Aprender · {trilha.disciplinas[no.d]?.rotulo || ''} · cartão {Math.min(c + 1, cartoes.length || 1)} de {cartoes.length || 1}
        </div>
        <h2>{no.titulo}</h2>
        {!card && (
          <div className="ts-card">
            <p>Esta lição ainda não tem teoria no sistema. Estude pelo seu material e conclua quando terminar.</p>
          </div>
        )}
        {card?.tipo === 'topicos' && (
          <div className="ts-card">
            <h4 style={{ font: '600 20px Fredoka', margin: '0 0 8px' }}>{card.topico}</h4>
            <p className="t-mut">Estes itens do edital não estão na teoria do sistema. Estude pelo seu material (PDF, aula ou lei seca):</p>
            <ul className="ts-tc">
              {no.topicos.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        )}
        {card && !card.tipo && (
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
            </div>
          </>
        )}
      </Corpo>
      <Rodape titulo={<span className="ts-clk">⏱ {mmss(Date.now() - inicio.current)}</span>}>
        {c > 0 && (
          <button type="button" className="t-btn ghost" onClick={() => setC(c - 1)}>
            Anterior
          </button>
        )}
        {!ultimo && (
          <button type="button" className="t-btn ghost" onClick={pararAqui} title="Guarda o tempo e a posição; a próxima parte continua daqui">
            Parar aqui
          </button>
        )}
        {ultimo ? (
          <button type="button" className="t-btn" onClick={concluir}>
            Concluir teoria
          </button>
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
  const quantas = k === 'q' ? 10 : k === 'r' ? 5 : 3
  const revisao = k !== 'q'
  const [fase, setFase] = useState(revisao ? 'lembrar' : 'quiz')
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
      if (k === 'q') patch.q = x.q || T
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
    registrarTempoTrilha(alvo, m, revisao ? 'revisao' : 'questoes')
    onFim({ min: m, acertos: r.acertos, total: r.total })
  }

  const rotulo = { q: 'Praticar', r: 'Revisão de 24h', s: 'Revisão espaçada' }[k]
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
      <Quiz
        questoes={questoes}
        rotulo={rotulo}
        onResponder={responder}
        onProgresso={onProgresso}
        onFim={(r) => {
          setRes(r)
          setFase('fim')
          onProgresso(1)
        }}
      />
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
        rotulo={`Simulado · ${mmss(Date.now() - inicio.current)}`}
        onResponder={(q, valor) => respostas.current.push({ q, valor })}
        onProgresso={onProgresso}
        onFim={(r) => {
          setRes(r)
          setFase('fim')
          onProgresso(1)
        }}
      />
    )

  return <Resultado res={res} onContinuar={fechar} extra={<p className="t-mut">Tempo: {mmss(Date.now() - inicio.current)}</p>} />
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

  const abrir = (link) => {
    onFechar()
    navigate(link)
  }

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
            <h2>{tarefas.length > 1 ? 'Sessão concluída!' : 'Etapa concluída!'}</h2>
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
            Voltar à trilha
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
        t.k === 't' ? <Aprender key={i} {...props} /> : t.k === 'b' ? <Simulado key={i} {...props} /> : t.k === 'f' ? <Atividade key={i} {...props} onAbrir={abrir} /> : <Questoes key={i} {...props} />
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
