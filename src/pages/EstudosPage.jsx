import { useEffect, useMemo } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useConcurso, useEstudosStore, diaKey } from '../store/estudosStore'
import { useTimer, formatRelogio } from '../components/Estudos/useTimer'
import { cx } from '../components/Estudos/ui'
import { acessoVencido, atualizarConta, ehMaster, useSessaoEstudos } from '../components/Estudos/acesso'
import { iniciar, parar, useNuvem } from '../components/Estudos/nuvem'
import { CarregandoConta, EscolhaDados, FalhaConta, StatusConta, TelaAssinatura } from '../components/Estudos/ContaEstudos'
import { useFilaErros } from '../components/Estudos/integracao'
import TelaLogin from '../components/Estudos/TelaLogin'
import ConviteApp from '../components/Estudos/ConviteApp'
import { prepararApp } from '../components/Estudos/appEstudos'
import { MarcaConcursin, NOME_APP, SLOGAN } from '../components/Estudos/marca'
import Painel from '../components/Estudos/paginas/Painel'
import Concursos from '../components/Estudos/paginas/Concursos'
import Edital from '../components/Estudos/paginas/Edital'
import Planejamento from '../components/Estudos/paginas/Planejamento'
import Cronometro from '../components/Estudos/paginas/Cronometro'
import Revisoes from '../components/Estudos/paginas/Revisoes'
import Questoes from '../components/Estudos/paginas/Questoes'
import Simulados from '../components/Estudos/paginas/Simulados'
import Flashcards from '../components/Estudos/paginas/Flashcards'
import Caderno from '../components/Estudos/paginas/Caderno'
import Estatisticas from '../components/Estudos/paginas/Estatisticas'
import Dados from '../components/Estudos/paginas/Dados'
import Conteudo from '../components/Estudos/paginas/Conteudo'
import BancoQuestoes from '../components/Estudos/paginas/BancoQuestoes'
import Teoria from '../components/Estudos/paginas/Teoria'
import Trilha from '../components/Estudos/paginas/Trilha'
import Provas from '../components/Estudos/paginas/Provas'
import Discursivas from '../components/Estudos/paginas/Discursivas'
import Admin from '../components/Estudos/paginas/Admin'

const SECOES = [
  {
    grupo: 'Visão geral',
    itens: [
      { to: '', label: 'Painel', icone: '◧', Componente: Painel },
      { to: 'estatisticas', label: 'Estatísticas', icone: '▤', Componente: Estatisticas },
    ],
  },
  {
    grupo: 'Organização',
    itens: [
      { to: 'edital', label: 'Edital verticalizado', icone: '☰', Componente: Edital },
      { to: 'planejamento', label: 'Ciclo & semana', icone: '↻', Componente: Planejamento },
    ],
  },
  {
    grupo: 'Estudo',
    itens: [
      { to: 'trilha', label: 'Trilha', icone: '★', Componente: Trilha },
      { to: 'teoria', label: 'Teoria', icone: '❖', Componente: Teoria },
      { to: 'conteudo', label: 'Conteúdo', icone: '✦', Componente: Conteudo },
      { to: 'cronometro', label: 'Cronômetro', icone: '◷', Componente: Cronometro },
      { to: 'revisoes', label: 'Revisões', icone: '⟲', Componente: Revisoes, badge: 'revisoes' },
      { to: 'flashcards', label: 'Flashcards', icone: '▣', Componente: Flashcards, badge: 'flashcards' },
      { to: 'caderno', label: 'Caderno', icone: '✎', Componente: Caderno },
    ],
  },
  {
    grupo: 'Desempenho',
    itens: [
      { to: 'questoes', label: 'Questões', icone: '✓', Componente: Questoes },
      { to: 'provas', label: 'Provas anteriores', icone: '⧉', Componente: Provas, badge: 'erros' },
      { to: 'discursivas', label: 'Discursivas', icone: '✍', Componente: Discursivas },
      { to: 'simulados', label: 'Simulados', icone: '◎', Componente: Simulados },
      { to: 'banco', label: 'Banco de questões', icone: '▥', Componente: BancoQuestoes },
    ],
  },
  {
    grupo: 'Configuração',
    itens: [
      { to: 'concursos', label: 'Concursos', icone: '⚑', Componente: Concursos },
      { to: 'dados', label: 'Backup', icone: '⇅', Componente: Dados },
    ],
  },
]

// Só o usuário master vê a administração
const SECAO_ADMIN = { grupo: 'Administração', itens: [{ to: 'admin', label: 'Admin · logins', icone: '⚙', Componente: Admin }] }

function SeletorConcurso() {
  const { concursos, concursoAtivoId, setConcursoAtivo } = useEstudosStore()
  const { concurso } = useConcurso()
  const navigate = useNavigate()
  const ativos = concursos.filter((c) => !c.arquivado || c.id === concursoAtivoId)
  const diasProva = concurso?.dataProva ? Math.ceil((new Date(`${concurso.dataProva}T00:00`) - new Date(`${diaKey()}T00:00`)) / 86400000) : null

  return (
    <div className="bg-surface border border-border rounded-2xl p-3">
      <div className="text-[10px] font-semibold uppercase tracking-widest text-muted mb-1.5 px-1">Concurso ativo</div>
      <select
        value={concursoAtivoId || ''}
        onChange={(e) => (e.target.value === '__novo' ? navigate('/estudos/concursos?novo=1') : setConcursoAtivo(e.target.value))}
        className="w-full bg-bg border border-border rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-accent"
      >
        {ativos.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nome}
          </option>
        ))}
        <option value="__novo">+ Novo concurso</option>
      </select>
      {concurso && (concurso.banca || diasProva !== null) && (
        <div className="flex justify-between text-[11px] text-muted mt-2 px-1">
          <span className="truncate">{[concurso.banca, concurso.cargo].filter(Boolean).join(' · ')}</span>
          {diasProva !== null && (
            <span className={cx('font-semibold whitespace-nowrap', diasProva <= 30 ? 'text-error' : 'text-accent')}>
              {diasProva > 0 ? `${diasProva} dias` : diasProva === 0 ? 'Prova hoje!' : 'Prova realizada'}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

function TimerFlutuante() {
  const { timer, rodando, segundos, atingiuMeta } = useTimer()
  const { disciplinaPorId } = useConcurso()
  const { timerPausar, timerIniciar } = useEstudosStore()
  const location = useLocation()
  const navigate = useNavigate()

  if (!segundos || location.pathname.startsWith('/estudos/cronometro')) return null
  const d = disciplinaPorId[timer.disciplinaId]
  // Na sala de estudo o cronômetro já aparece no painel lateral (no desktop)
  const naSala = /^\/estudos\/conteudo\/[^/]+/.test(location.pathname)

  return (
    <div className={cx('fixed bottom-4 right-4 z-40 bg-surface border border-border rounded-2xl shadow-2xl px-4 py-3 flex items-center gap-3', naSala && 'lg:hidden')}>
      <button onClick={() => navigate('/estudos/cronometro')} className="text-left">
        <div className="text-[10px] text-muted uppercase tracking-widest truncate max-w-[140px]">{d?.nome || 'Estudo'}</div>
        <div className={cx('font-inter text-xl font-bold tabular-nums', atingiuMeta && 'text-success')}>{formatRelogio(segundos)}</div>
      </button>
      <button
        onClick={rodando ? timerPausar : timerIniciar}
        className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:bg-bg text-sm"
        aria-label={rodando ? 'Pausar' : 'Continuar'}
      >
        {rodando ? '❚❚' : '▶'}
      </button>
    </div>
  )
}

export default function EstudosPage() {
  const sessao = useSessaoEstudos()
  const usuarioId = sessao?.usuario?.id

  // Com sessão: baixa o progresso da conta e passa a salvar nela; sem sessão: para de sincronizar
  useEffect(() => {
    if (usuarioId) iniciar(sessao)
    else parar()
  }, [usuarioId])

  // Relê o prazo de acesso ao abrir (o pagamento pode ter chegado em outro aparelho)
  useEffect(() => {
    if (usuarioId) atualizarConta().catch(() => {})
  }, [usuarioId])

  // Página oculta: fora dos buscadores e com título próprio
  useEffect(() => {
    const tituloAnterior = document.title
    document.title = `${NOME_APP} · ${SLOGAN.replace(/\.$/, '')}`
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => {
      document.title = tituloAnterior
      meta.remove()
    }
  }, [])

  // Ícone, nome e tela cheia do app na tela de início (só enquanto está em /estudos)
  useEffect(() => prepararApp(), [])

  return (
    <div className="marca-concursin w-full flex-1 self-stretch flex flex-col items-center">
      {sessao ? <PortaoConta sessao={sessao} /> : <TelaLogin />}
    </div>
  )
}

/** Só mostra a área depois que os dados da conta chegaram (ou, sem conexão, com os deste navegador) */
function PortaoConta({ sessao }) {
  const { fase, escolha } = useNuvem()
  if (escolha) return <EscolhaDados escolha={escolha} />
  if (fase === 'falhou') return <FalhaConta sessao={sessao} />
  if (fase !== 'pronto') return <CarregandoConta />
  if (acessoVencido(sessao)) return <TelaAssinatura sessao={sessao} />
  return <AreaEstudos sessao={sessao} />
}

function AreaEstudos({ sessao }) {
  const { concursos, absorverLegado } = useEstudosStore()
  const { revisoes, flashcards } = useConcurso()
  const filaErros = useFilaErros()
  const location = useLocation()
  const master = ehMaster(sessao)
  const secoes = useMemo(() => (master ? [...SECOES, SECAO_ADMIN] : SECOES), [master])
  const todas = useMemo(() => secoes.flatMap((s) => s.itens), [secoes])

  // Tentativas de prova e tópicos lidos de versões antigas ficavam fora do store (e do backup)
  useEffect(() => absorverLegado(), [absorverLegado])

  const badges = useMemo(() => {
    const hoje = diaKey()
    return {
      revisoes: revisoes.filter((r) => !r.feita && r.dataPrevista <= hoje).length,
      flashcards: flashcards.filter((f) => (f.proximaRevisao || hoje) <= hoje).length,
      erros: filaErros.hoje.length,
    }
  }, [revisoes, flashcards, filaErros])

  const semConcurso = concursos.length === 0
  // Teoria, provas anteriores e discursivas não dependem de concurso cadastrado
  const livres = ['/estudos/concursos', '/estudos/dados', '/estudos/trilha', '/estudos/teoria', '/estudos/provas', '/estudos/discursivas', '/estudos/admin']
  if (semConcurso && !livres.some((p) => location.pathname.startsWith(p))) {
    // O master que ainda não estuda cai na administração; os outros vão cadastrar o concurso
    return <Navigate to={master ? '/estudos/admin' : '/estudos/concursos?novo=1'} replace />
  }

  const linkCls = ({ isActive }) =>
    cx(
      'flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition whitespace-nowrap',
      isActive ? 'bg-surface text-text border border-border' : 'text-muted hover:text-text border border-transparent'
    )

  const renderLink = (item) => (
    <NavLink key={item.to} to={item.to ? `/estudos/${item.to}` : '/estudos'} end={!item.to} className={linkCls}>
      <span className="w-4 text-center opacity-80">{item.icone}</span>
      <span className="flex-1">{item.label}</span>
      {item.badge && badges[item.badge] > 0 && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-accent text-white">{badges[item.badge]}</span>
      )}
    </NavLink>
  )

  return (
    <div className="marca-concursin w-full max-w-7xl self-stretch px-4 sm:px-5 py-6 md:py-10 flex flex-col md:flex-row gap-6">
      {/* Desktop: o menu fixo tem altura da tela e rola sozinho (sem depender do fim do conteúdo) */}
      <aside className="md:w-60 flex-shrink-0 flex flex-col gap-4 md:sticky md:top-6 md:self-start md:max-h-[calc(100dvh-3rem)] md:overflow-y-auto md:overscroll-contain md:pr-1 menu-estudos">
        <div className="px-1">
          <MarcaConcursin />
        </div>
        {!semConcurso && <SeletorConcurso />}
        {/* Mobile: navegação horizontal */}
        <nav className="md:hidden flex gap-1 overflow-x-auto pb-1 -mx-1 px-1">{todas.map(renderLink)}</nav>
        {/* Desktop: navegação agrupada */}
        <nav className="hidden md:flex flex-col gap-4">
          {secoes.map((s) => (
            <div key={s.grupo}>
              <div className="text-[10px] font-semibold uppercase tracking-widest text-muted px-3 mb-1">{s.grupo}</div>
              <div className="flex flex-col gap-0.5">{s.itens.map(renderLink)}</div>
            </div>
          ))}
        </nav>
        <StatusConta sessao={sessao} />
      </aside>

      <section className="flex-1 min-w-0">
        {/^\/estudos(\/trilha)?\/?$/.test(location.pathname) && <ConviteApp />}
        <Routes>
          {todas.map(({ to, Componente }) =>
            to ? <Route key={to} path={`${to}/*`} element={<Componente />} /> : <Route key="index" index element={<Componente />} />
          )}
          <Route path="*" element={<Navigate to="/estudos" replace />} />
        </Routes>
      </section>

      <TimerFlutuante />
    </div>
  )
}
