import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { diaKey, keyParaData, somaDias, useConcurso, useEstudosStore } from '../../../store/estudosStore'
import { acharDisciplina } from '../../../store/vinculos'
import { banco } from '../banco'
import { confirmar } from '../ui'
import { AnelMeta, Anel, Calendario, Chama, Escudo, Moeda, Selo } from '../trilha/icones'
import {
  SEMANA,
  XPS,
  conquistas,
  derivar,
  diasAte,
  etapasFeitas,
  feito,
  fmtDia,
  foraDoPrazo,
  hm,
  ids,
  lerProgresso,
  minutos,
  montarNos,
  nomeEtapa,
  ordemDeEstudo,
  planejar,
  projecao,
  recDe,
  revisoesVencidas,
  tarefaDe10Min,
  temPontos,
  totalHoras,
} from '../trilha/motor'
import Sessao from '../trilha/Sessao'
import '../trilha/trilha.css'

/** Deslocamento lateral de cada nó: o caminho serpenteia como num app de idiomas */
const K = [0, 0.6, 1, 0.6, 0, -0.6, -1, -0.6]

const ETAPAS = [
  { k: 't', nome: 'Aprender', desc: (n) => `Teoria do sistema em cartões, com cronômetro · ~${hm(minutos(n, 't') / 60)}` },
  { k: 'q', nome: 'Praticar', desc: () => '10 questões: provas reais ligadas à teoria e banco · meta de 75%' },
  { k: 'r', nome: 'Revisão de 24h', desc: (n) => `Recordação ativa e 5 questões, priorizando as que você errou · ~${hm(minutos(n, 'r') / 60)}` },
]

const nomeDoDia = (key, i) => {
  if (i === 0) return 'Hoje'
  if (i === 1) return 'Amanhã'
  return `${SEMANA[keyParaData(key).getDay()]}, ${fmtDia(key)}`
}

/* ───────────── Dados ───────────── */

function useTrilhaCarregada(id) {
  const [lista, setLista] = useState(null)
  const [trilha, setTrilha] = useState(null)
  const [erro, setErro] = useState(null)
  useEffect(() => {
    let vivo = true
    banco('trilhas')
      .then((r) => vivo && setLista(r.trilhas))
      .catch((e) => vivo && setErro(e.message || 'Falha ao carregar as trilhas.'))
    return () => {
      vivo = false
    }
  }, [])
  const alvo = id || lista?.[0]?.id
  useEffect(() => {
    if (!alvo) return
    let vivo = true
    setTrilha(null)
    banco('trilha', { id: alvo })
      .then((r) => vivo && setTrilha(r.trilha))
      .catch((e) => vivo && setErro(e.message || 'Falha ao carregar a trilha.'))
    return () => {
      vivo = false
    }
  }, [alvo])
  return { lista, trilha, erro }
}

/* ───────────── Página ───────────── */

export default function Trilha() {
  const [params, setParams] = useSearchParams()
  const { lista, trilha, erro } = useTrilhaCarregada(params.get('t'))

  if (erro)
    return (
      <div className="trilha">
        <div className="t-card">
          <h3>Não deu para abrir a trilha</h3>
          <p className="t-mut">{erro}</p>
        </div>
      </div>
    )
  if (lista && !lista.length)
    return (
      <div className="trilha">
        <div className="t-card">
          <h3>Nenhuma trilha cadastrada</h3>
          <p className="t-mut">As trilhas ficam em data/trilhas (um arquivo JSON por concurso).</p>
        </div>
      </div>
    )
  if (!trilha)
    return (
      <div className="trilha">
        <p className="t-mut">Carregando a trilha…</p>
      </div>
    )
  return <TrilhaAberta key={trilha.id} trilha={trilha} lista={lista} params={params} setParams={setParams} />
}

function TrilhaAberta({ trilha, lista, params, setParams }) {
  const registros = useEstudosStore((s) => s.trilha)
  const trilhaSalvar = useEstudosStore((s) => s.trilhaSalvar)
  const trilhaZerar = useEstudosStore((s) => s.trilhaZerar)
  const nos = useMemo(() => montarNos(trilha), [trilha])
  const p = useMemo(() => lerProgresso(registros, trilha), [registros, trilha])
  const D = useMemo(() => derivar(p, nos), [p, nos])
  // Ordem do cronograma: pelos pontos de cada disciplina na prova ou mundo a mundo (o caminho continua o mesmo)
  const nosPlano = useMemo(() => ordemDeEstudo(trilha, nos, p.cfg.ordem), [trilha, nos, p.cfg.ordem])
  const plano = useMemo(() => planejar(p, nosPlano), [p, nosPlano])
  const fora = useMemo(() => foraDoPrazo(p, nosPlano, plano, trilha), [p, nosPlano, plano, trilha])
  const vencidas = useMemo(() => revisoesVencidas(p, nos), [p, nos])
  const badges = useMemo(() => conquistas(p, nos, D), [p, nos, D])
  const proj = useMemo(() => projecao(p, nosPlano, plano), [p, nosPlano, plano])
  const TOTAL = useMemo(() => totalHoras(nos), [nos])
  const proximo = nosPlano.find((n) => !feito(p, n))

  const [aberto, setAberto] = useState(null) // nó da janela de lição
  const [sessao, setSessao] = useState(null) // tarefas da sessão em tela cheia

  /*
   * Janela da lição e sessão são camadas no histórico (?c=licao, ?c=sessao): o botão voltar do navegador
   * ou do celular fecha a camada de cima (sessão → lição → trilha) em vez de sair da página.
   */
  const location = useLocation()
  const navigate = useNavigate()
  const camada = params.get('c')
  const abrirCamada = (tipo) => {
    const n = new URLSearchParams(params)
    n.set('c', tipo)
    setParams(n, { state: { camada: tipo } })
  }
  const fecharCamada = useCallback(
    (tipo) => {
      if (location.state?.camada === tipo) navigate(-1)
      else {
        const n = new URLSearchParams(window.location.search)
        n.delete('c')
        setParams(n, { replace: true })
      }
    },
    [location.state, navigate, setParams]
  )
  useEffect(() => {
    if (camada !== 'sessao' && sessao) setSessao(null)
    if (camada !== 'licao' && camada !== 'sessao' && aberto) setAberto(null)
    // camada no endereço sem o conteúdo (recarregou a página ou avançou no histórico): limpa
    if ((camada === 'sessao' && !sessao) || (camada === 'licao' && !aberto)) {
      const n = new URLSearchParams(window.location.search)
      n.delete('c')
      setParams(n, { replace: true })
    }
  }, [camada, sessao, aberto, setParams])
  const abrirLicao = (no) => {
    setAberto(no)
    abrirCamada('licao')
  }
  const visao = params.get('v') === 'cronograma' ? 'cron' : 'trilha'
  const setVisao = (v) => {
    const n = new URLSearchParams(params)
    if (v === 'cron') n.set('v', 'cronograma')
    else n.delete('v')
    setParams(n, { replace: true })
  }

  /* Avisos de XP, meta, nível e conquistas */
  const [toast, setToast] = useState('')
  const antes = useRef(null)
  useEffect(() => {
    const agora = { xp: D.xp, lv: D.lv, tx: D.tx, streak: D.streak, on: badges.filter((b) => b[2]).map((b) => b[1]) }
    const a = antes.current
    antes.current = agora
    if (!a || agora.xp <= a.xp) return
    const meta = Number(p.cfg.goal) || 30
    const msgs = [`+${agora.xp - a.xp} XP`]
    if (a.tx < meta && agora.tx >= meta) msgs.push(`Meta do dia batida! Ofensiva: ${agora.streak}`)
    agora.on.filter((b) => !a.on.includes(b)).forEach((b) => msgs.push(`Conquista: ${b}`))
    if (agora.lv > a.lv) msgs.push(`Nível ${agora.lv}!`)
    setToast(msgs.join(' · '))
    const t = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(t)
  }, [D, badges, p.cfg.goal])

  /* Rola até a lição atual ao abrir */
  useEffect(() => {
    const el = document.querySelector('.trilha .t-nw.cur')
    if (el && el.getBoundingClientRect().bottom > window.innerHeight) el.scrollIntoView({ block: 'center' })
  }, [])

  const salvarCfg = (campo, valor) => trilhaSalvar(ids.cfg(trilha.id), { tipo: 'cfg', trilhaId: trilha.id, [campo]: valor })

  /** Sessão de hoje: revisões espaçadas vencidas e o que falta do dia; sem nada, adianta o próximo dia */
  const tarefasDeHoje = () => {
    const d0 = plano.dias[0]
    let tarefas = d0.tasks.filter((t) => !t.done)
    if (!tarefas.length && !vencidas.length) {
      const prox = plano.dias.find((d, i) => i > 0 && d.tasks.length)
      tarefas = prox ? prox.tasks.filter((t) => t.k !== 'r') : []
    }
    return [...vencidas, ...tarefas]
  }
  const comecarHoje = () => {
    const t = tarefasDeHoje()
    if (t.length) {
      setSessao(t)
      abrirCamada('sessao')
    }
  }
  // Só 10 minutos: a primeira etapa que cabe, encurtada (bloco de cartões ou 5 questões)
  const tarefa10 = tarefaDe10Min(tarefasDeHoje())
  const comecar10 = () => {
    if (!tarefa10) return
    setSessao([tarefa10])
    abrirCamada('sessao')
  }
  // a partir da janela da lição: voltar da sessão reabre a lição
  const comecarEtapa = (k, no) => {
    setSessao([{ k, key: no.id }])
    abrirCamada('sessao')
  }
  const fecharSessao = useCallback(() => fecharCamada('sessao'), [fecharCamada])
  const fecharLicao = useCallback(() => fecharCamada('licao'), [fecharCamada])

  const diasProva = p.cfg.exam ? diasAte(p.cfg.exam) : null

  return (
    <div className="trilha">
      <div className="t-top" role="group" aria-label="Seu progresso">
        {lista?.length > 1 ? (
          <select
            className="t-nome"
            style={{ width: 'auto', minHeight: 40 }}
            value={trilha.id}
            onChange={(e) => {
              const n = new URLSearchParams(params)
              n.set('t', e.target.value)
              setParams(n)
            }}
            aria-label="Trilha"
          >
            {lista.map((t) => (
              <option key={t.id} value={t.id}>
                {t.titulo}
              </option>
            ))}
          </select>
        ) : (
          <span className="t-nome">Trilha {trilha.banca ? `· ${trilha.banca}` : ''}</span>
        )}
        <span className="t-stat" title="Ofensiva: dias seguidos com XP (o dia de folga não interrompe)">
          <Chama />
          {D.streak}
        </span>
        <span className="t-stat" title="XP total">
          <Moeda />
          {D.xp} XP
        </span>
        <span className="t-stat">
          <Escudo />
          Nível {D.lv}
        </span>
        {diasProva != null && (
          <span className="t-stat" title={`Prova: ${fmtDia(p.cfg.exam)}`}>
            <Calendario />
            {diasProva > 0 ? `${diasProva} dias` : diasProva === 0 ? 'Hoje é a prova' : 'Prova realizada'}
          </span>
        )}
      </div>

      <div className="t-hero">
        <h1>{trilha.titulo}</h1>
        <p>{trilha.descricao}</p>
      </div>

      <div className="t-grid">
        <div className="t-path">
          <nav className="t-tabs" aria-label="Visões">
            <button type="button" aria-current={visao === 'trilha' ? 'page' : undefined} onClick={() => setVisao('trilha')}>
              Trilha
            </button>
            <button type="button" aria-current={visao === 'cron' ? 'page' : undefined} onClick={() => setVisao('cron')}>
              Cronograma
            </button>
          </nav>
          {visao === 'cron' ? (
            <Cronograma trilha={trilha} nos={nosPlano} plano={plano} proj={proj} onComecar={comecarHoje} />
          ) : (
            <Caminho trilha={trilha} nos={nos} p={p} plano={plano} proximo={proximo} onAbrir={abrirLicao} />
          )}
        </div>

        <div className="t-today">
          <Hoje p={p} D={D} plano={plano} vencidas={vencidas} nos={nos} onComecar={comecarHoje} onComecar10={tarefa10 ? comecar10 : null} />
        </div>

        <aside className="t-side">
          <div className="t-card">
            <h3>Ritmo até a prova</h3>
            <small className="t-mut">Término previsto</small>
            <p className="t-big">{proj.titulo}</p>
            <p className={`t-${proj.nivel}`}>{proj.texto}</p>
            {fora && (
              <p className="t-mut">
                Ficam para depois da prova {fora.licoes} {fora.licoes === 1 ? 'lição' : 'lições'} (~{hm(fora.horas)}), sobretudo de {fora.disciplinas.slice(0, 3).join(', ')}.
                {p.cfg.ordem === 'pontos' ? ' São as que valem menos pontos por hora de estudo.' : ' Na ordem por pontos, o que fica de fora vale menos na prova.'}
              </p>
            )}
            <div className="t-bar" style={{ margin: '14px 0 8px' }}>
              <i style={{ width: `${Math.min(100, (100 * D.h) / TOTAL).toFixed(1)}%` }} />
            </div>
            <p className="t-mut">
              {Math.round(D.h)}h feitas de {Math.round(TOTAL)}h · faltam {Math.round(Math.max(0, TOTAL - D.h))}h
            </p>
            <div className="t-row">
              <div>
                <label className="t-lb" htmlFor="t-hpd">
                  Horas por dia
                </label>
                <select id="t-hpd" value={p.cfg.hpd} onChange={(e) => salvarCfg('hpd', Number(e.target.value))}>
                  {[1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8].map((v) => (
                    <option key={v} value={v}>
                      {hm(v)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="t-lb" htmlFor="t-off">
                  Folga semanal
                </label>
                <select id="t-off" value={p.cfg.off} onChange={(e) => salvarCfg('off', Number(e.target.value))}>
                  <option value={-1}>Sem folga</option>
                  <option value={0}>Domingo</option>
                  <option value={6}>Sábado</option>
                </select>
              </div>
            </div>
            <div className="t-row">
              <div>
                <label className="t-lb" htmlFor="t-exam">
                  Data da prova
                </label>
                <input id="t-exam" type="date" value={p.cfg.exam} onChange={(e) => e.target.value && salvarCfg('exam', e.target.value)} />
              </div>
              <div>
                <label className="t-lb" htmlFor="t-goal">
                  Meta diária
                </label>
                <select id="t-goal" value={p.cfg.goal} onChange={(e) => salvarCfg('goal', Number(e.target.value))}>
                  {[20, 30, 50, 80].map((v) => (
                    <option key={v} value={v}>
                      {v} XP
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {temPontos(trilha) && (
              <div className="t-row">
                <div>
                  <label className="t-lb" htmlFor="t-ordem">
                    Ordem do cronograma
                  </label>
                  <select id="t-ordem" value={p.cfg.ordem} onChange={(e) => salvarCfg('ordem', e.target.value)}>
                    <option value="pontos">Mais pontos na prova primeiro</option>
                    <option value="mundos">Mundo a mundo, como no caminho</option>
                  </select>
                </div>
              </div>
            )}
            {trilha.provaEstimada && p.cfg.exam === trilha.provaEstimada && (
              <p className="t-mut">{fmtDia(trilha.provaEstimada)} é a data provável que o edital indica. Ajuste se a banca confirmar outra.</p>
            )}
            {trilha.provaEstimada && p.cfg.exam && p.cfg.exam !== trilha.provaEstimada && (
              <p className="t-mut">
                O edital indica {fmtDia(trilha.provaEstimada)} como data provável da prova.{' '}
                <button type="button" className="t-link" onClick={() => salvarCfg('exam', trilha.provaEstimada)}>
                  Usar essa data
                </button>
              </p>
            )}
          </div>

          <PorDisciplina trilha={trilha} nos={nos} p={p} />

          <div className="t-card">
            <h3>
              Conquistas · {badges.filter((b) => b[2]).length}/{badges.length}
            </h3>
            <div className="t-badges">
              {badges.map(([sigla, nome, ok]) => (
                <div key={nome} className={`t-bd ${ok ? 'on' : ''}`}>
                  <b>{sigla}</b>
                  {nome}
                </div>
              ))}
            </div>
          </div>

          <Sobre trilha={trilha} onZerar={() => confirmar('Apagar todo o progresso desta trilha (XP, etapas, simulados e cronograma)? O que já foi lançado no concurso continua lá.') && trilhaZerar(trilha.id)} />
        </aside>
      </div>

      {aberto && camada === 'licao' && <JanelaLicao trilha={trilha} no={aberto} p={p} onFechar={fecharLicao} onEtapa={comecarEtapa} />}
      {sessao && camada === 'sessao' && <Sessao trilha={trilha} nos={nos} tarefas={sessao} onFechar={fecharSessao} />}
      <div className={`t-toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  )
}

/* ───────────── Caminho (mundos e nós) ───────────── */

function Caminho({ trilha, nos, p, plano, proximo, onAbrir }) {
  // data prevista de cada simulado, para o rótulo do mundo
  const previsto = useMemo(() => {
    const m = {}
    plano.dias.forEach((d) => d.tasks.forEach((t) => t.k === 'b' && !t.done && (m[t.key] = d.date)))
    return m
  }, [plano])

  return trilha.mundos.map((m, mi) => {
    const doMundo = nos.filter((n) => n.mi === mi)
    const feitos = doMundo.filter((n) => feito(p, n)).length
    const status = feitos === doMundo.length ? 'concluído' : previsto[m.id] ? `simulado previsto para ${fmtDia(previsto[m.id])}` : 'em andamento'
    return (
      <section key={m.id} className="t-unit" style={{ '--c': m.cor }} id={`mundo-${mi + 1}`}>
        <header className="t-ub">
          <div>
            <small>
              Mundo {mi + 1} · {status}
            </small>
            <h2>{m.nome}</h2>
            <p>{m.sub}</p>
          </div>
          <span className="t-up">
            {feitos}/{doMundo.length}
          </span>
        </header>
        <div className="t-nodes">
          {doMundo.map((n, i) => {
            const c = etapasFeitas(p, n)
            const estado = proximo && n.id === proximo.id && n.tipo === proximo.tipo ? 'cur' : feito(p, n) ? 'done' : c ? 'part' : 'todo'
            const bolha = estado === 'cur' && <span className="t-bubble">{n.tipo === 'boss' ? 'Simulado!' : c || recDe(p, n).part ? 'Continuar' : 'Começar'}</span>
            if (n.tipo === 'boss') {
              const b = p.boss[n.id]
              return (
                <div key={n.id} className={`t-nw ${estado}`} style={{ '--k': K[i % 8] }}>
                  {bolha}
                  <button type="button" className={`t-node t-boss ${estado}`} onClick={() => onAbrir(n)} aria-label={`${n.titulo}${b ? `: ${b.s}%` : ''}`}>
                    <Selo cor={estado === 'todo' ? 'var(--t-line)' : m.cor} />
                    <span className="t-sf">{b ? `${b.s}%` : 'Prova'}</span>
                  </button>
                  <span className="t-nl">Simulado do mundo</span>
                </div>
              )
            }
            const etapas = n.tipo === 'externa' ? [!!recDe(p, n).f] : ['t', 'q', 'r'].map((k) => !!recDe(p, n)[k])
            return (
              <div key={n.id} className={`t-nw ${estado}`} style={{ '--k': K[i % 8] }}>
                {bolha}
                <button type="button" className={`t-node ${estado}`} onClick={() => onAbrir(n)} aria-label={`${n.titulo}: ${c} de ${etapas.length} etapas`}>
                  <Anel etapas={etapas} cor={m.cor} />
                  <span className="t-face">
                    {n.d === 'SI' ? '★' : n.d}
                    {estado === 'done' && <i className="t-ck">✓</i>}
                  </span>
                </button>
                <span className="t-nl">{n.titulo}</span>
              </div>
            )
          })}
        </div>
      </section>
    )
  })
}

/* ───────────── Cronograma ───────────── */

function LinhaTarefa({ t, no }) {
  return (
    <li className={`t-tk ${t.done ? 'ok' : ''}`} style={{ '--c': t.k === 's' ? 'var(--t-hot)' : no?.mundo.cor }}>
      <span className="t-ab">{t.done ? '✓' : no?.d === 'SI' ? '★' : no?.d}</span>
      <span className="t-tt">
        {no?.titulo}
        <small>
          {nomeEtapa(t)} · {hm(t.m / 60)}
        </small>
      </span>
    </li>
  )
}

function Cronograma({ trilha, nos, plano, proj, onComecar }) {
  const [n, setN] = useState(14)
  const porId = useMemo(() => Object.fromEntries(nos.map((x) => [x.tipo === 'boss' ? `b:${x.id}` : x.id, x])), [nos])
  const noDe = (t) => porId[t.k === 'b' ? `b:${t.key}` : t.key]
  return (
    <>
      <div className={`t-card t-proj ${proj.nivel}`}>
        <small className="t-mut">Término previsto</small>
        <p className="t-big">{proj.titulo}</p>
        <p>{proj.texto}</p>
        <p className="t-mut">
          O cronograma se refaz sozinho: se você adiantar ou faltar um dia, as próximas datas se ajustam. Revisões de 24h entram sempre no dia seguinte à teoria; teorias longas são divididas em partes.
        </p>
      </div>
      <ol className="t-days">
        {plano.dias.slice(0, n).map((d, i) => {
          const total = d.tasks.reduce((a, t) => a + t.m, 0)
          return (
            <li key={d.date} className={`t-day ${i === 0 ? 'now' : ''}`}>
              <div className="t-when">
                {nomeDoDia(d.date, i)}
                <small>{d.off && !d.tasks.length ? 'Folga' : hm(total / 60)}</small>
              </div>
              <div>
                {d.tasks.length ? (
                  <ul className="t-tl">
                    {d.tasks.map((t, j) => (
                      <LinhaTarefa key={j} t={t} no={noDe(t)} />
                    ))}
                  </ul>
                ) : (
                  <p className="t-mut">{d.off ? 'Dia de descanso. Recuperar a energia também faz parte do plano.' : 'Nada planejado.'}</p>
                )}
                {i === 0 && (
                  <button type="button" className="t-btn" style={{ marginTop: 8 }} onClick={onComecar}>
                    {d.tasks.some((t) => !t.done) ? 'Começar sessão de hoje' : 'Adiantar o próximo dia'}
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      {plano.dias.length > n && (
        <button type="button" className="t-btn ghost" onClick={() => setN(n + 14)}>
          Mostrar mais 14 dias
        </button>
      )}
      <p className="t-mut" style={{ marginTop: 14 }}>
        {trilha.mundos.length} mundos · {nos.filter((x) => x.tipo !== 'boss').length} lições e atividades · {nos.filter((x) => x.tipo === 'boss').length} simulados
      </p>
    </>
  )
}

/* ───────────── Meta e sessão de hoje ───────────── */

function Hoje({ p, D, plano, vencidas, nos, onComecar, onComecar10 }) {
  const meta = Number(p.cfg.goal) || 30
  const porId = useMemo(() => Object.fromEntries(nos.map((x) => [x.tipo === 'boss' ? `b:${x.id}` : x.id, x])), [nos])
  const noDe = (t) => porId[t.k === 'b' ? `b:${t.key}` : t.key]
  const semana = useMemo(() => {
    const hoje = diaKey()
    const dow = (keyParaData(hoje).getDay() + 6) % 7
    const seg = somaDias(hoje, -dow)
    return Array.from({ length: 7 }, (_, i) => somaDias(seg, i)).map((k, i) => ({ k, letra: 'STQQSSD'[i], hoje: k === hoje, xp: D.dias[k] || 0 }))
  }, [D])
  const d0 = plano.dias[0]
  const faltam = d0.tasks.filter((t) => !t.done)
  const feitas = d0.tasks.length - faltam.length
  const sc = vencidas.length
  const minutosFaltam = faltam.reduce((a, t) => a + t.m, 0) + sc * 6
  const blocos = faltam.length + sc

  return (
    <div className="t-card">
      <div className="t-tg">
        <AnelMeta feito={D.tx} meta={meta} />
        <div>
          <h3>Meta de hoje</h3>
          <p>
            <b>{D.tx}</b> de {meta} XP · ofensiva de <b>{D.streak}</b> {D.streak === 1 ? 'dia' : 'dias'}
          </p>
          <p className="t-mut">
            Nível {D.lv} · faltam {D.proximoNivel - D.xp} XP para o próximo
          </p>
        </div>
      </div>
      <div className="t-week">
        {semana.map((d) => (
          <span key={d.k}>
            {d.letra}
            <i className={`${d.xp ? 'on' : ''} ${d.hoje ? 'td' : ''}`} title={`${fmtDia(d.k)}: ${d.xp} XP`} />
          </span>
        ))}
      </div>
      <div className="t-nx">
        <h3>Sessão de hoje</h3>
        {!d0.tasks.length && !sc ? (
          <>
            <p>
              <b>{d0.off ? 'Hoje é dia de folga.' : 'Nada pendente para hoje.'}</b>
            </p>
            <button type="button" className="t-btn ghost" onClick={onComecar}>
              Adiantar o próximo dia
            </button>
          </>
        ) : !blocos ? (
          <>
            <p>
              <b>Sessão de hoje concluída.</b> Volte amanhã para manter a ofensiva.
            </p>
            <ul className="t-tl">
              {d0.tasks.map((t, j) => (
                <LinhaTarefa key={j} t={t} no={noDe(t)} />
              ))}
            </ul>
            <button type="button" className="t-btn ghost" onClick={onComecar}>
              Adiantar o próximo dia
            </button>
          </>
        ) : (
          <>
            <p>
              <b>
                {blocos} {blocos === 1 ? 'bloco' : 'blocos'} · ~{hm(minutosFaltam / 60)}
              </b>
              {feitas ? ` · ${feitas} feitos` : ''}
            </p>
            <ul className="t-tl">
              {sc > 0 && (
                <li className="t-tk" style={{ '--c': 'var(--t-hot)' }}>
                  <span className="t-ab">{sc}</span>
                  <span className="t-tt">
                    Revisão espaçada
                    <small>
                      {sc} {sc === 1 ? 'lição vence' : 'lições vencem'} hoje · 3 questões cada
                    </small>
                  </span>
                </li>
              )}
              {d0.tasks.map((t, j) => (
                <LinhaTarefa key={j} t={t} no={noDe(t)} />
              ))}
            </ul>
            <button type="button" className="t-btn" onClick={onComecar}>
              {feitas ? 'Continuar sessão' : 'Começar sessão'}
            </button>
            {onComecar10 && (
              <button type="button" className="t-btn ghost" style={{ marginTop: 8 }} onClick={onComecar10}>
                Só tenho 10 minutos
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}

/* ───────────── Cartões laterais ───────────── */

function PorDisciplina({ trilha, nos, p }) {
  const linhas = Object.entries(trilha.disciplinas)
    .filter(([c]) => c !== 'SI')
    .map(([c, d]) => {
      const ls = nos.filter((n) => n.d === c && n.tipo === 'licao')
      if (!ls.length) return null
      const pct = (100 * ls.reduce((a, n) => a + etapasFeitas(p, n), 0)) / (ls.length * 3)
      const qa = ls.reduce((a, n) => ({ n: a.n + (p.licoes[n.id]?.qa?.n || 0), a: a.a + (p.licoes[n.id]?.qa?.a || 0) }), { n: 0, a: 0 })
      const acerto = qa.n ? qa.a / qa.n : null
      return { c, rotulo: d.rotulo, pct, acerto, cor: nos.find((n) => n.d === c)?.mundo.cor }
    })
    .filter(Boolean)
  return (
    <div className="t-card">
      <h3>Por disciplina</h3>
      <div className="t-dl">
        {linhas.map((l) => (
          <div key={l.c} className="t-dr">
            <span>{l.rotulo}</span>
            <span>
              {Math.round(l.pct)}%
              {l.acerto != null && (
                <>
                  {' · '}
                  <span className={l.acerto >= 0.75 ? 't-ok' : l.acerto >= 0.6 ? 't-atencao' : 't-ruim'}>{Math.round(l.acerto * 100)}% acerto</span>
                </>
              )}
            </span>
            <div className="t-bar" style={{ '--c': l.cor }}>
              <i style={{ width: `${l.pct.toFixed(1)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Sobre({ trilha, onZerar }) {
  const { concurso, disciplinas } = useConcurso()
  const nomes = [...new Set(Object.values(trilha.disciplinas).map((d) => d.nome).filter(Boolean))]
  const noEdital = concurso ? nomes.filter((n) => acharDisciplina(n, disciplinas)).length : 0
  return (
    <div className="t-card">
      <h3>Sobre o concurso</h3>
      <ul className="t-tp" style={{ color: 'var(--t-ink)' }}>
        {(trilha.fatos || []).map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      {trilha.fontes?.length > 0 && (
        <p className="t-mut">
          Fontes:{' '}
          {trilha.fontes.map((f, i) => (
            <span key={f.url}>
              {i > 0 && ', '}
              <a href={f.url} target="_blank" rel="noreferrer noopener">
                {f.rotulo}
              </a>
            </span>
          ))}
          .
        </p>
      )}
      <p className="t-mut">
        {concurso
          ? `Ligada ao concurso ativo (${concurso.nome}): ${noEdital} de ${nomes.length} matérias da trilha estão no edital. Nelas, questões, tempo, simulados e a situação dos tópicos entram também no Painel, Questões, Simulados e Edital.`
          : 'Sem concurso ativo: o progresso fica só na trilha. Ative um concurso em Concursos para as questões, o tempo e os simulados entrarem também no restante da área de estudos.'}
      </p>
      <button type="button" className="t-btn ghost" onClick={onZerar}>
        Zerar progresso da trilha
      </button>
    </div>
  )
}

/* ───────────── Janela da lição ───────────── */

function JanelaLicao({ trilha, no, p, onFechar, onEtapa }) {
  const rec = recDe(p, no)
  const disc = trilha.disciplinas[no.d] || {}
  const ref = useRef(null)
  useEffect(() => {
    ref.current?.focus()
    const esc = (e) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onFechar])

  let corpo
  if (no.tipo === 'boss') {
    const discs = [...new Set(no.mundo.licoes.map((l) => trilha.disciplinas[l.d]?.rotulo).filter(Boolean))]
    corpo = (
      <>
        <h3>{no.mundo.nome}: hora da prova</h3>
        <p>
          {no.questoes} questões do banco de {discs.join(', ')}, com correção na hora. Meta de 75% de acerto: acima dela, +25 XP de bônus.
        </p>
        {rec.d && (
          <p className="t-tip">
            <b>Melhor resultado: {rec.s}%</b>
            {rec.ultimo != null && rec.ultimo !== rec.s ? ` · último: ${rec.ultimo}%` : ''} · feito em {fmtDia(rec.d)} · +{50 + (rec.s >= 75 ? 25 : 0)} XP
          </p>
        )}
        <button type="button" className="t-btn" style={{ width: '100%', marginTop: 12 }} onClick={() => onEtapa('b', no)}>
          {rec.d ? 'Refazer o simulado' : `Começar simulado · +50 XP`}
        </button>
      </>
    )
  } else if (no.tipo === 'externa') {
    corpo = (
      <>
        <h3>{no.titulo}</h3>
        <p>{no.descricao}</p>
        <button type="button" className={`t-step ${rec.f ? 'on' : ''}`} onClick={() => onEtapa('f', no)}>
          <span className="t-bx">{rec.f ? '✓' : ''}</span>
          <span>
            <b>Atividade</b>
            <br />
            <small>
              ~{hm(no.horas)}
              {rec.f ? ` · feita em ${fmtDia(rec.f)}` : ''}
            </small>
          </span>
          <span className="t-xp">+{XPS.f} XP</span>
        </button>
      </>
    )
  } else {
    corpo = (
      <>
        <small className="t-mut">
          Mundo {no.mi + 1} · {no.mundo.nome} · ~{hm(no.horas)} no total
        </small>
        <h3>{no.titulo}</h3>
        {no.teoriaInfo.length > 0 && (
          <div className="t-links" aria-label="Teoria desta lição">
            {no.teoriaInfo.map((t) => (
              <a key={t.id} href={`/estudos/teoria/${t.id}`} target="_blank" rel="noreferrer" title={`${t.secao} · ${t.questoes} itens de provas ligados`}>
                {t.titulo} ↗
              </a>
            ))}
          </div>
        )}
        {no.topicos?.length > 0 && (
          <ul className="t-tp">
            {no.topicos.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
        {ETAPAS.map((e) => (
          <button key={e.k} type="button" className={`t-step ${rec[e.k] ? 'on' : ''}`} onClick={() => onEtapa(e.k, no)}>
            <span className="t-bx">{rec[e.k] ? '✓' : ''}</span>
            <span>
              <b>{e.nome}</b>
              <br />
              <small>
                {e.desc(no)}
                {e.k === 't' && !rec.t && rec.part ? ` · ${hm(rec.part.m / 60)} já estudados` : ''}
                {rec[e.k] ? ` · feito em ${fmtDia(rec[e.k])} · toque para refazer` : ''}
                {e.k === 'q' && rec.qa?.n ? ` · ${rec.qa.a}/${rec.qa.n} acertos` : ''}
              </small>
            </span>
            <span className="t-xp">+{XPS[e.k]} XP</span>
          </button>
        ))}
        {(rec.t || rec.q || rec.part) && (
          <div className="t-rever">
            <h4>Rever o que você já estudou</h4>
            <div className="t-row">
              <button type="button" className="t-btn ghost" onClick={() => onEtapa('l', no)} title="Releitura livre: não muda as etapas nem conta XP">
                Reler a teoria
              </button>
              {rec.erradas?.length > 0 && (
                <button type="button" className="t-btn ghost" onClick={() => onEtapa('e', no)}>
                  Refazer {rec.erradas.length === 1 ? 'a errada' : `as ${Math.min(10, rec.erradas.length)} erradas`}
                </button>
              )}
            </div>
          </div>
        )}
        {rec.card?.due && <p className="t-mut">Próxima revisão espaçada: {fmtDia(rec.card.due)}</p>}
        {rec.erradas?.length > 0 && <p className="t-mut">{rec.erradas.length} {rec.erradas.length === 1 ? 'questão errada volta' : 'questões erradas voltam'} na próxima revisão.</p>}
      </>
    )
  }

  return (
    <div className="t-ov" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="t-md" role="dialog" aria-modal="true" aria-label={no.titulo} style={{ '--c': no.mundo.cor }} tabIndex={-1} ref={ref}>
        <div className="t-mh">
          <span className="t-chip">{no.tipo === 'boss' ? `Simulado do mundo ${no.mi + 1}` : disc.rotulo || 'Atividade'}</span>
          <button type="button" className="t-x" aria-label="Fechar" onClick={onFechar}>
            ×
          </button>
        </div>
        {corpo}
        {disc.dica && no.tipo === 'licao' && (
          <p className="t-tip">
            <b>Dica:</b> {disc.dica}
          </p>
        )}
      </div>
    </div>
  )
}
