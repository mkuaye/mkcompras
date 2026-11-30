import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { corDesempenho, formatDataHora, formatDia, formatMinutos, keyParaData, pct, diasEntre, TIPOS_SESSAO } from '../../../store/estudosStore'
import { apiEstudos, sessaoAtual } from '../acesso'
import { Abas, Badge, Barra, Botao, Campo, Card, CardTitulo, GraficoBarras, Input, Modal, PageHeader, Stat, Vazio, confirmar, cx } from '../ui'

/**
 * Área do usuário master: dashboard de todos os logins, progresso de cada um e gestão dos logins.
 * Os números vêm calculados do servidor (admin-visao / admin-progresso).
 */

/* ───────────── Utilidades ───────────── */

function useAdmin(acao, dados) {
  const chave = JSON.stringify(dados || {})
  const [estado, setEstado] = useState({ dados: null, erro: '', carregando: true })
  const carregar = useCallback(() => {
    setEstado((e) => ({ ...e, carregando: true, erro: '' }))
    apiEstudos(acao, JSON.parse(chave))
      .then((r) => setEstado({ dados: r, erro: '', carregando: false }))
      .catch((e) => setEstado((x) => ({ ...x, erro: e.message, carregando: false })))
  }, [acao, chave])
  useEffect(carregar, [carregar])
  return { ...estado, recarregar: carregar }
}

const ALFABETO = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
/** Senha aleatória de 10 caracteres, sem letras/números que se confundem */
export function gerarSenha(n = 10) {
  const v = crypto.getRandomValues(new Uint32Array(n))
  return Array.from(v, (x) => ALFABETO[x % ALFABETO.length]).join('')
}

const nomeDe = (u) => u?.nome || u?.email || ''

function haQuanto(iso, hoje) {
  if (!iso) return 'nunca'
  const dias = diasEntre(diaLocal(iso), hoje)
  if (dias <= 0) return 'hoje'
  if (dias === 1) return 'ontem'
  return `há ${dias} dias`
}

const diaLocal = (v) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v
  const d = new Date(v)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const diasSemEstudo = (u, hoje) => (u.resumo?.ultimaAtividade ? diasEntre(diaLocal(u.resumo.ultimaAtividade), hoje) : null)

const tamanhoLegivel = (b) => (!b ? '—' : b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)

const Carregando = ({ texto = 'Carregando…' }) => <p className="text-sm text-muted animate-pulse py-6">{texto}</p>

const Erro = ({ texto, onTentar }) => (
  <Card className="p-5 text-sm text-error flex items-center justify-between gap-3">
    <span>{texto}</span>
    {onTentar && (
      <Botao tamanho="sm" variante="secundario" onClick={onTentar}>
        Tentar de novo
      </Botao>
    )}
  </Card>
)

/** Gráfico de 30/60 dias com a opção de ver horas ou questões */
function GraficoDias({ porDia, hoje, titulo }) {
  const [modo, setModo] = useState('minutos')
  const dados = porDia.map((d) => ({
    label: keyParaData(d.dia).getDate(),
    titulo: formatDia(d.dia),
    valor: d[modo] || 0,
    destaque: d.dia === hoje,
  }))
  const total = porDia.reduce((a, d) => a + (d[modo] || 0), 0)
  return (
    <Card className="p-5">
      <CardTitulo
        acao={
          <div className="-mb-5">
            <Abas
              abas={[
                { id: 'minutos', label: 'Horas' },
                { id: 'questoes', label: 'Questões' },
              ]}
              valor={modo}
              onChange={setModo}
            />
          </div>
        }
      >
        {titulo}
      </CardTitulo>
      <GraficoBarras dados={dados} formatar={modo === 'minutos' ? formatMinutos : (v) => `${v} questões`} />
      <p className="text-xs text-muted mt-3">
        Total no período: <strong className="text-text">{modo === 'minutos' ? formatMinutos(total) : `${total} questões`}</strong>
      </p>
    </Card>
  )
}

/* ───────────── Página ───────────── */

export default function Admin() {
  const pill = ({ isActive }) =>
    cx('text-xs font-semibold px-3 py-1.5 rounded-full border transition', isActive ? 'border-accent text-accent' : 'border-border text-muted hover:text-text')
  return (
    <div>
      <PageHeader titulo="Administração" descricao="Acompanhe o estudo de todos os logins e crie ou gerencie os acessos. Só o seu usuário master vê esta área." />
      <nav className="flex gap-1 flex-wrap mb-6">
        <NavLink to="/estudos/admin" end className={pill}>
          ◧ Dashboard
        </NavLink>
        <NavLink to="/estudos/admin/logins" className={pill}>
          ⚇ Logins
        </NavLink>
      </nav>
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="logins" element={<Logins />} />
        <Route path="logins/:id" element={<DetalheLogin />} />
      </Routes>
    </div>
  )
}

/* ───────────── Dashboard ───────────── */

function Dashboard() {
  const { dados, erro, carregando, recarregar } = useAdmin('admin-visao')
  const navigate = useNavigate()

  const visao = useMemo(() => {
    if (!dados) return null
    const { usuarios, hoje } = dados
    const ativos = usuarios.filter((u) => u.ativo)
    const soma = (f) => ativos.reduce((a, u) => a + (u.resumo ? f(u.resumo) : 0), 0)
    const q7 = soma((r) => r.questoes.d7)
    const a7 = soma((r) => r.questoes.acertos7)
    const porDia = (ativos.find((u) => u.resumo)?.resumo.porDia || []).map((d, i) => ({
      dia: d.dia,
      minutos: soma((r) => r.porDia[i]?.minutos || 0),
      questoes: soma((r) => r.porDia[i]?.questoes || 0),
    }))
    const atencao = ativos
      .map((u) => ({ u, dias: diasSemEstudo(u, hoje) }))
      .filter(({ u, dias }) => u.papel !== 'master' && (dias === null || dias >= 3))
      .sort((a, b) => (b.dias ?? 9999) - (a.dias ?? 9999))
    const ranking = [...ativos].sort((a, b) => (b.resumo?.minutos.d7 || 0) - (a.resumo?.minutos.d7 || 0))
    return {
      hoje,
      usuarios,
      ativos,
      estudaramHoje: ativos.filter((u) => diasSemEstudo(u, hoje) === 0).length,
      min7: soma((r) => r.minutos.d7),
      q7,
      a7,
      provas: soma((r) => r.provas.feitas),
      porDia,
      atencao,
      ranking,
    }
  }, [dados])

  if (carregando && !dados) return <Carregando texto="Calculando o progresso de todos os logins…" />
  if (erro) return <Erro texto={erro} onTentar={recarregar} />
  if (!visao) return null
  if (visao.usuarios.length <= 1 && !visao.usuarios[0]?.resumo)
    return <Vazio titulo="Ainda não há o que mostrar" texto="Crie logins para as pessoas que você quer acompanhar. O progresso delas aparece aqui assim que começarem a estudar." acao={<Botao onClick={() => navigate('/estudos/admin/logins')}>Criar logins</Botao>} />

  const { hoje } = visao
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat titulo="Logins ativos" valor={visao.ativos.length} sub={`${visao.usuarios.length - visao.ativos.length} desativado(s)`} />
        <Stat titulo="Estudaram hoje" valor={`${visao.estudaramHoje} de ${visao.ativos.length}`} sub={`${visao.atencao.length} sem estudar há 3+ dias`} />
        <Stat titulo="Horas em 7 dias" valor={formatMinutos(visao.min7)} sub={`média ${formatMinutos(visao.min7 / Math.max(1, visao.ativos.length))} por login`} />
        <Stat titulo="Questões em 7 dias" valor={visao.q7} sub={visao.q7 ? `${pct(visao.a7, visao.q7)}% de acerto` : 'nenhuma ainda'} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <GraficoDias porDia={visao.porDia} hoje={hoje} titulo="Todos os logins · últimos 30 dias" />
        </div>
        <Card className="p-5">
          <CardTitulo>Precisam de atenção</CardTitulo>
          {visao.atencao.length === 0 ? (
            <p className="text-sm text-muted">Todo mundo estudou nos últimos 3 dias. 👏</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {visao.atencao.slice(0, 8).map(({ u, dias }) => (
                <li key={u.id}>
                  <Link to={`/estudos/admin/logins/${u.id}`} className="flex items-center justify-between gap-3 text-sm hover:text-accent">
                    <span className="truncate">{nomeDe(u)}</span>
                    <span className="text-xs text-error whitespace-nowrap">{dias === null ? 'nunca estudou' : `${dias} dias sem estudar`}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <CardTitulo acao={<Botao tamanho="sm" variante="fantasma" onClick={recarregar}>⟳ Atualizar</Botao>}>Progresso dos logins</CardTitulo>
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-sm min-w-[860px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-widest text-muted">
                <th className="pb-2 pr-3 font-semibold">Login</th>
                <th className="pb-2 pr-3 font-semibold">Última atividade</th>
                <th className="pb-2 pr-3 font-semibold text-right">Horas 7d</th>
                <th className="pb-2 pr-3 font-semibold text-right">Questões 7d</th>
                <th className="pb-2 pr-3 font-semibold text-right">Sequência</th>
                <th className="pb-2 pr-3 font-semibold w-32">Edital</th>
                <th className="pb-2 pr-3 font-semibold text-right">Provas</th>
                <th className="pb-2 pr-3 font-semibold text-right">Revisões</th>
                <th className="pb-2 pr-3 font-semibold text-right">Erros</th>
              </tr>
            </thead>
            <tbody>
              {visao.ranking.map((u) => {
                const r = u.resumo
                const conc = r?.concursos.find((c) => c.id === r.concursoAtivo?.id) || r?.concursos[0]
                const parado = diasSemEstudo(u, hoje)
                return (
                  <tr key={u.id} className="border-t border-border hover:bg-bg cursor-pointer" onClick={() => navigate(`/estudos/admin/logins/${u.id}`)}>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold flex items-center gap-2">
                        <span className="truncate max-w-[180px]">{nomeDe(u)}</span>
                        {u.papel === 'master' && <Badge cor="var(--accent)">master</Badge>}
                      </div>
                      <div className="text-xs text-muted truncate max-w-[220px]">{r?.concursoAtivo?.nome || 'sem concurso'}</div>
                    </td>
                    <td className={cx('py-2.5 pr-3 text-xs', parado === null || parado >= 3 ? 'text-error' : 'text-muted')}>{haQuanto(r?.ultimaAtividade, hoje)}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{r ? formatMinutos(r.minutos.d7) : '—'}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">
                      {r?.questoes.d7 ? (
                        <>
                          {r.questoes.d7} <span style={{ color: corDesempenho(r.questoes.pct7) }}>· {r.questoes.pct7}%</span>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{r?.sequencia ? `${r.sequencia} 🔥` : '—'}</td>
                    <td className="py-2.5 pr-3">
                      {conc?.topicos ? (
                        <div title={`${conc.topicosFeitos} de ${conc.topicos} tópicos concluídos`}>
                          <div className="text-xs text-muted mb-1">{conc.pct}%</div>
                          <Barra pct={conc.pct} />
                        </div>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{r?.provas.feitas ? `${r.provas.feitas} · ${r.provas.mediaPct}%` : '—'}</td>
                    <td className={cx('py-2.5 pr-3 text-right tabular-nums', r?.revisoes.pendentes > 10 && 'text-error')}>{r ? r.revisoes.pendentes : '—'}</td>
                    <td className="py-2.5 text-right tabular-nums">{r ? r.filaErros.ativos : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-muted mt-3">Revisões = pendentes para hoje ou atrasadas. Erros = itens de prova na fila de revisão de erros. Clique em um login para ver tudo.</p>
      </Card>
    </div>
  )
}

/* ───────────── Logins ───────────── */

function CredenciaisCriadas({ cred, onFechar }) {
  const [copiado, setCopiado] = useState(false)
  const texto = `Acesso aos Estudos\nE-mail: ${cred.email}\nSenha: ${cred.senha}`
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto)
      setCopiado(true)
    } catch {
      /* sem permissão: a pessoa copia na mão */
    }
  }
  return (
    <Card className="p-4 border-success flex flex-col gap-2">
      <div className="text-sm font-semibold text-success">{cred.titulo}</div>
      <p className="text-xs text-muted">Passe estes dados para a pessoa. A senha não fica visível depois, mas você pode gerar outra a qualquer momento.</p>
      <pre className="text-sm bg-bg border border-border rounded-xl px-3 py-2 whitespace-pre-wrap break-all">{texto}</pre>
      <div className="flex gap-2">
        <Botao tamanho="sm" variante="secundario" onClick={copiar}>
          {copiado ? '✓ Copiado' : 'Copiar'}
        </Botao>
        <Botao tamanho="sm" variante="fantasma" onClick={onFechar}>
          Fechar
        </Botao>
      </div>
    </Card>
  )
}

function NovoLogin({ onCriado }) {
  const [f, setF] = useState({ nome: '', email: '', senha: gerarSenha() })
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const campo = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))

  const criar = async (e) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      await apiEstudos('admin-criar', f)
      onCriado({ titulo: `Login de ${f.nome || f.email} criado`, email: f.email.trim().toLowerCase(), senha: f.senha })
      setF({ nome: '', email: '', senha: gerarSenha() })
    } catch (err) {
      setErro(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Card className="p-5">
      <CardTitulo>Novo login</CardTitulo>
      <form onSubmit={criar} className="flex flex-col gap-3">
        <Campo label="Nome">
          <Input value={f.nome} onChange={campo('nome')} placeholder="Ex.: Maria" autoComplete="off" />
        </Campo>
        <Campo label="E-mail (é o usuário do login)">
          <Input type="email" value={f.email} onChange={campo('email')} autoComplete="off" />
        </Campo>
        <Campo label="Senha inicial (mínimo 8 caracteres)">
          <div className="flex gap-2">
            <Input value={f.senha} onChange={campo('senha')} autoComplete="off" className="font-mono" />
            <Botao tamanho="sm" variante="secundario" onClick={() => setF((x) => ({ ...x, senha: gerarSenha() }))} title="Gerar outra senha">
              ⟳ Gerar
            </Botao>
          </div>
        </Campo>
        {erro && <p className="text-sm text-error">{erro}</p>}
        <Botao type="submit" disabled={enviando || !f.email.trim() || f.senha.length < 8}>
          {enviando ? 'Criando…' : '+ Criar login'}
        </Botao>
      </form>
    </Card>
  )
}

function EditarLogin({ login, onFechar, onSalvo }) {
  const [f, setF] = useState({ nome: login.nome || '', email: login.email })
  const [erro, setErro] = useState('')
  const salvar = async (e) => {
    e.preventDefault()
    try {
      await apiEstudos('admin-atualizar', { id: login.id, nome: f.nome, email: f.email })
      onSalvo()
    } catch (err) {
      setErro(err.message)
    }
  }
  return (
    <Modal aberto onFechar={onFechar} titulo="Editar login">
      <form onSubmit={salvar} className="flex flex-col gap-3">
        <Campo label="Nome">
          <Input value={f.nome} onChange={(e) => setF((x) => ({ ...x, nome: e.target.value }))} />
        </Campo>
        <Campo label="E-mail">
          <Input type="email" value={f.email} onChange={(e) => setF((x) => ({ ...x, email: e.target.value }))} />
        </Campo>
        {erro && <p className="text-sm text-error">{erro}</p>}
        <div className="flex justify-end gap-2">
          <Botao variante="secundario" onClick={onFechar}>
            Cancelar
          </Botao>
          <Botao type="submit" disabled={!f.email.trim()}>
            Salvar
          </Botao>
        </div>
      </form>
    </Modal>
  )
}

function Logins() {
  const { dados, erro, carregando, recarregar } = useAdmin('admin-visao')
  const [cred, setCred] = useState(null)
  const [editando, setEditando] = useState(null)
  const [aviso, setAviso] = useState('')
  const eu = sessaoAtual()?.usuario?.id

  const acao = async (fn, ok) => {
    setAviso('')
    try {
      await fn()
      if (ok) ok()
      recarregar()
    } catch (e) {
      setAviso(e.message)
    }
  }

  const novaSenha = (u) => {
    if (!confirmar(`Gerar uma senha nova para ${nomeDe(u)}? A senha atual deixa de funcionar e ${u.id === eu ? 'você continua conectado aqui' : 'a pessoa precisará entrar de novo'}.`)) return
    const senha = gerarSenha()
    acao(() => apiEstudos('admin-atualizar', { id: u.id, senha }), () => setCred({ titulo: `Senha nova de ${nomeDe(u)}`, email: u.email, senha }))
  }
  const alternarAtivo = (u) => {
    if (u.ativo && !confirmar(`Desativar o login de ${nomeDe(u)}? A pessoa sai na hora e não consegue entrar. O progresso fica guardado.`)) return
    acao(() => apiEstudos('admin-atualizar', { id: u.id, ativo: !u.ativo }))
  }
  const excluir = (u) => {
    if (!confirmar(`Excluir o login de ${nomeDe(u)} e TODO o progresso dele? Isso não pode ser desfeito.`)) return
    if (!confirmar('Tem certeza? Se quiser só bloquear o acesso, use "Desativar".')) return
    acao(() => apiEstudos('admin-excluir', { id: u.id }))
  }

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
      <div className="flex flex-col gap-4 order-2 lg:order-1">
        {aviso && <div className="text-sm text-error border border-error rounded-xl px-4 py-3">{aviso}</div>}
        {carregando && !dados && <Carregando />}
        {erro && <Erro texto={erro} onTentar={recarregar} />}
        {dados?.usuarios.map((u) => (
          <Card key={u.id} className={cx('p-4 flex flex-col sm:flex-row sm:items-center gap-3', !u.ativo && 'opacity-60')}>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Link to={`/estudos/admin/logins/${u.id}`} className="font-semibold hover:text-accent truncate">
                  {nomeDe(u)}
                </Link>
                {u.papel === 'master' && <Badge cor="var(--accent)">master</Badge>}
                {!u.ativo && <Badge cor="var(--error)">desativado</Badge>}
                {u.id === eu && <Badge>você</Badge>}
              </div>
              <div className="text-xs text-muted truncate">{u.email}</div>
              <div className="text-[11px] text-muted mt-1">
                Último acesso: {u.ultimoAcesso ? formatDataHora(u.ultimoAcesso) : 'nunca entrou'} · Último salvamento: {u.salvoEm ? formatDataHora(u.salvoEm) : '—'} · Dados: {tamanhoLegivel(u.tamanho)}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Link to={`/estudos/admin/logins/${u.id}`} className="text-xs border border-border rounded-lg px-2.5 py-1 hover:border-accent hover:text-accent">
                Ver progresso
              </Link>
              <Botao tamanho="sm" variante="secundario" onClick={() => setEditando(u)}>
                Editar
              </Botao>
              <Botao tamanho="sm" variante="secundario" onClick={() => novaSenha(u)}>
                Nova senha
              </Botao>
              {u.id !== eu && (
                <>
                  <Botao tamanho="sm" variante={u.ativo ? 'secundario' : 'sucesso'} onClick={() => alternarAtivo(u)}>
                    {u.ativo ? 'Desativar' : 'Reativar'}
                  </Botao>
                  {u.papel !== 'master' && (
                    <Botao tamanho="sm" variante="perigo" onClick={() => excluir(u)}>
                      Excluir
                    </Botao>
                  )}
                </>
              )}
            </div>
          </Card>
        ))}
      </div>
      <div className="flex flex-col gap-4 order-1 lg:order-2 lg:sticky lg:top-6">
        {cred && <CredenciaisCriadas cred={cred} onFechar={() => setCred(null)} />}
        <NovoLogin
          onCriado={(c) => {
            setCred(c)
            recarregar()
          }}
        />
      </div>
      {editando && (
        <EditarLogin
          login={editando}
          onFechar={() => setEditando(null)}
          onSalvo={() => {
            setEditando(null)
            recarregar()
          }}
        />
      )}
    </div>
  )
}

/* ───────────── Detalhe de um login ───────────── */

const rotuloSessao = (tipo) => TIPOS_SESSAO.find((t) => t.id === tipo)?.label || tipo || 'Estudo'

function DetalheLogin() {
  const { id } = useParams()
  const { dados, erro, carregando, recarregar } = useAdmin('admin-progresso', { id: Number(id) })

  if (carregando && !dados) return <Carregando texto="Carregando o progresso…" />
  if (erro) return <Erro texto={erro} onTentar={recarregar} />
  if (!dados) return null
  const { usuario: u, detalhe: d, hoje } = dados

  const cabecalho = (
    <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="min-w-0">
        <Link to="/estudos/admin" className="text-xs text-muted hover:text-text">
          ← Dashboard
        </Link>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <h2 className="font-inter text-xl font-bold truncate">{nomeDe(u)}</h2>
          {u.papel === 'master' && <Badge cor="var(--accent)">master</Badge>}
          {!u.ativo && <Badge cor="var(--error)">desativado</Badge>}
        </div>
        <div className="text-xs text-muted">{u.email}</div>
      </div>
      <div className="text-xs text-muted sm:text-right">
        <div>Último acesso: {u.ultimoAcesso ? formatDataHora(u.ultimoAcesso) : 'nunca entrou'}</div>
        <div>Último salvamento: {u.salvoEm ? formatDataHora(u.salvoEm) : '—'}</div>
        <div>Última atividade de estudo: {haQuanto(d?.ultimaAtividade, hoje)}</div>
      </div>
    </Card>
  )

  if (!d)
    return (
      <div className="flex flex-col gap-5">
        {cabecalho}
        <Vazio titulo="Nenhum progresso salvo ainda" texto="Assim que essa pessoa entrar e começar a estudar, o progresso aparece aqui." />
      </div>
    )

  return (
    <div className="flex flex-col gap-5">
      {cabecalho}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat titulo="Horas" valor={formatMinutos(d.minutos.d7)} sub={`7 dias · ${formatMinutos(d.minutos.d30)} em 30 dias · ${formatMinutos(d.minutos.total)} no total`} />
        <Stat titulo="Questões" valor={d.questoes.total} sub={d.questoes.total ? `${d.questoes.pct}% de acerto · ${d.questoes.d7} nos últimos 7 dias` : 'nenhuma ainda'} />
        <Stat titulo="Constância" valor={d.sequencia ? `${d.sequencia} 🔥` : '0'} sub={`dias seguidos · estudou ${d.diasAtivos30} dos últimos 30 dias`} />
        <Stat titulo="Provas anteriores" valor={d.provas.feitas} sub={d.provas.feitas ? `média de ${d.provas.mediaPct}% de acerto` : 'nenhuma feita'} />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat titulo="Revisões pendentes" valor={d.revisoes.pendentes} sub={`${d.revisoes.feitas} feitas`} />
        <Stat titulo="Fila de erros" valor={d.filaErros.ativos} sub={`${d.filaErros.hoje} para hoje · ${d.filaErros.dominados} dominados`} />
        <Stat titulo="Teoria" valor={d.teoriaLidos} sub="tópicos marcados como lidos" />
        <Stat titulo="Flashcards e caderno" valor={d.flashcards} sub={`flashcards · ${d.notas} anotações`} />
      </div>

      <GraficoDias porDia={d.porDia} hoje={hoje} titulo="Últimos 60 dias" />

      {d.porConcurso
        .filter((c) => !c.arquivado)
        .map((c) => {
          const totalT = c.disciplinas.reduce((a, x) => a + x.topicos, 0)
          const feitosT = c.disciplinas.reduce((a, x) => a + x.topicosFeitos, 0)
          const faltam = c.dataProva ? diasEntre(hoje, c.dataProva) : null
          return (
            <Card key={c.id} className="p-5">
              <CardTitulo acao={c.ativo && <Badge cor="var(--accent)">concurso ativo</Badge>}>{c.nome}</CardTitulo>
              <div className="text-xs text-muted -mt-2 mb-4">
                {[c.banca, c.cargo].filter(Boolean).join(' · ')}
                {faltam !== null && ` · prova ${faltam > 0 ? `em ${faltam} dias` : faltam === 0 ? 'hoje' : 'realizada'}`}
                {totalT > 0 && ` · edital ${pct(feitosT, totalT)}% concluído (${feitosT} de ${totalT} tópicos)`}
              </div>
              {c.disciplinas.length === 0 ? (
                <p className="text-sm text-muted">Nenhuma disciplina cadastrada.</p>
              ) : (
                <div className="overflow-x-auto -mx-5 px-5">
                  <table className="w-full text-sm min-w-[640px]">
                    <thead>
                      <tr className="text-left text-[11px] uppercase tracking-widest text-muted">
                        <th className="pb-2 pr-3 font-semibold">Disciplina</th>
                        <th className="pb-2 pr-3 font-semibold text-right">Horas 30d</th>
                        <th className="pb-2 pr-3 font-semibold text-right">Horas total</th>
                        <th className="pb-2 pr-3 font-semibold w-40">Questões</th>
                        <th className="pb-2 pr-3 font-semibold w-40">Tópicos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {c.disciplinas.map((x) => (
                        <tr key={x.id} className="border-t border-border">
                          <td className="py-2.5 pr-3">
                            <span className="inline-flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ background: x.cor || 'var(--muted)' }} />
                              {x.nome}
                            </span>
                          </td>
                          <td className="py-2.5 pr-3 text-right tabular-nums">{formatMinutos(x.minutos30)}</td>
                          <td className="py-2.5 pr-3 text-right tabular-nums">{formatMinutos(x.minutos)}</td>
                          <td className="py-2.5 pr-3">
                            {x.questoes ? (
                              <>
                                <div className="text-xs mb-1">
                                  {x.acertos}/{x.questoes} · <span style={{ color: corDesempenho(x.pct) }}>{x.pct}%</span>
                                </div>
                                <Barra pct={x.pct} cor={corDesempenho(x.pct)} />
                              </>
                            ) : (
                              <span className="text-xs text-muted">—</span>
                            )}
                          </td>
                          <td className="py-2.5">
                            {x.topicos ? (
                              <>
                                <div className="text-xs mb-1">
                                  {x.topicosFeitos}/{x.topicos}
                                  {x.topicosEstudando > 0 && <span className="text-muted"> · {x.topicosEstudando} estudando</span>}
                                </div>
                                <Barra pct={pct(x.topicosFeitos, x.topicos)} cor="var(--success)" />
                              </>
                            ) : (
                              <span className="text-xs text-muted">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )
        })}

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <CardTitulo>Provas anteriores</CardTitulo>
          {d.tentativas.length === 0 ? (
            <p className="text-sm text-muted">Nenhuma prova feita.</p>
          ) : (
            <ul className="flex flex-col">
              {d.tentativas.map((t) => (
                <li key={t.id} className="py-2.5 border-t border-border first:border-t-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">
                      {t.titulo}
                      {t.refazer && <span className="text-xs text-muted font-normal"> · refazendo erros</span>}
                    </div>
                    <div className="text-[11px] text-muted">
                      {t.data ? formatDataHora(t.data) : ''} · {t.certos} certos · {t.errados} errados · {t.brancos} em branco{t.duracaoMin ? ` · ${formatMinutos(t.duracaoMin)}` : ''}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-inter font-bold" style={{ color: corDesempenho(t.pct) }}>
                      {t.pct}%
                    </div>
                    {t.cebraspe && <div className="text-[10px] text-muted">nota {t.nota}</div>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-5">
          <CardTitulo>Simulados</CardTitulo>
          {d.simuladosLista.length === 0 ? (
            <p className="text-sm text-muted">Nenhum simulado registrado.</p>
          ) : (
            <ul className="flex flex-col">
              {d.simuladosLista.map((s, i) => (
                <li key={i} className="py-2.5 border-t border-border first:border-t-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{s.nome}</div>
                    <div className="text-[11px] text-muted">
                      {s.data ? formatDia(diaLocal(s.data)) : ''} · {s.acertos}/{s.total}
                      {s.origem === 'prova' && ' · prova real'}
                      {s.concurso && ` · ${s.concurso}`}
                    </div>
                  </div>
                  <div className="font-inter font-bold" style={{ color: corDesempenho(s.pct) }}>
                    {s.pct}%
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <CardTitulo>Sessões de estudo recentes</CardTitulo>
        {d.sessoesRecentes.length === 0 ? (
          <p className="text-sm text-muted">Nenhuma sessão registrada.</p>
        ) : (
          <ul className="flex flex-col">
            {d.sessoesRecentes.map((s, i) => (
              <li key={i} className="py-2 border-t border-border first:border-t-0 flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <span className="font-semibold">{s.disciplina || 'Sem disciplina'}</span>
                  {s.topico && <span className="text-muted"> · {s.topico}</span>}
                  <div className="text-[11px] text-muted">
                    {formatDataHora(s.data)} · {rotuloSessao(s.tipo)}
                    {s.concurso && ` · ${s.concurso}`}
                  </div>
                </div>
                <span className="tabular-nums font-semibold whitespace-nowrap">{formatMinutos(s.minutos)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
