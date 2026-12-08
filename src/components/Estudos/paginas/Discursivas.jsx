import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { useConcurso, useEstudosStore } from '../../../store/estudosStore'
import { acharDisciplina } from '../../../store/vinculos'
import { banco } from '../banco'
import Markdown from '../Markdown'
import { Abas, Badge, Barra, Botao, Card, CardTitulo, Input, PageHeader, Textarea, Vazio, confirmar, cx } from '../ui'
import { Carregando } from '../sala/comum'
import { formatRelogio } from '../useTimer'

const CHAVE_MATERIA = 'mk_discursivas_materia'
const CHAVE_SO_EDITAL = 'mk_discursivas_so_edital'
const rascunhoChave = (id) => `mk_discursiva_rascunho_${id}`

/** Caracteres por linha de uma folha de resposta manuscrita (aproximação usada no contador) */
const CARACTERES_POR_LINHA = 75

const TIPOS = { questao: 'Questão', peca: 'Peça', redacao: 'Redação' }

/** Fonte serifada, mais próxima da folha de resposta */
const FONTE_FOLHA = { fontFamily: 'Georgia, "Times New Roman", serif' }

const lerLocal = (chave, padrao) => {
  try {
    return JSON.parse(localStorage.getItem(chave)) ?? padrao
  } catch {
    return padrao
  }
}
const gravarLocal = (chave, valor) => {
  try {
    if (valor == null) localStorage.removeItem(chave)
    else localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    /* sem storage: o rascunho só não sobrevive a recarregar a página */
  }
}

/** Linhas que o texto ocuparia na folha: cada parágrafo começa em linha nova */
export const contarLinhas = (texto) =>
  texto
    .split('\n')
    .filter((p) => p.trim())
    .reduce((total, p) => total + Math.max(1, Math.ceil(p.length / CARACTERES_POR_LINHA)), 0)

const pct = (nota, maximo) => (maximo > 0 ? Math.round((100 * nota) / maximo) : 0)
const corNota = (p) => (p >= 70 ? 'var(--success)' : p >= 50 ? '#f59e0b' : 'var(--error)')
const fmt = (n) => (Math.round(n * 100) / 100).toLocaleString('pt-BR')
const dataCurta = (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })

function useCarregar(acao, dados, deps) {
  const [estado, setEstado] = useState({ dados: null, erro: null })
  useEffect(() => {
    if (!acao) return
    const ctrl = new AbortController()
    setEstado({ dados: null, erro: null })
    banco(acao, dados, ctrl.signal)
      .then((r) => setEstado({ dados: r, erro: null }))
      .catch((e) => !ctrl.signal.aborted && setEstado({ dados: null, erro: e.message }))
    return () => ctrl.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return estado
}

/* ───────────── Lista ───────────── */

function Lista() {
  const { dados, erro } = useCarregar('discursivas', {}, [])
  const respostas = useEstudosStore((s) => s.respostasDiscursivas)
  const remover = useEstudosStore((s) => s.removerRespostaDiscursiva)
  const { concurso, disciplinas: doEdital } = useConcurso()
  const [materia, setMateria] = useState(() => lerLocal(CHAVE_MATERIA, null))
  const [soEdital, setSoEdital] = useState(() => lerLocal(CHAVE_SO_EDITAL, true))

  const todas = dados?.discursivas
  const materias = useMemo(() => [...new Set((todas || []).map((q) => q.disciplina))], [todas])
  const noEdital = useMemo(() => new Set(materias.filter((m) => acharDisciplina(m, doEdital))), [materias, doEdital])
  const filtrando = soEdital && noEdital.size > 0
  const visiveis = filtrando ? materias.filter((m) => noEdital.has(m)) : materias
  const atual = visiveis.includes(materia) ? materia : visiveis[0]

  // Melhor nota e quantidade de respostas por questão
  const porQuestao = useMemo(() => {
    const mapa = {}
    for (const r of respostas) {
      const m = (mapa[r.discursivaId] ||= { vezes: 0, melhor: 0 })
      m.vezes++
      m.melhor = Math.max(m.melhor, pct(r.nota, r.maximo))
    }
    return mapa
  }, [respostas])

  const escolher = (nome) => {
    setMateria(nome)
    gravarLocal(CHAVE_MATERIA, nome)
  }
  const alternarEdital = () => {
    setSoEdital(!soEdital)
    gravarLocal(CHAVE_SO_EDITAL, !soEdital)
  }

  const media = respostas.length ? Math.round(respostas.reduce((a, r) => a + pct(r.nota, r.maximo), 0) / respostas.length) : null

  return (
    <div>
      <PageHeader
        titulo="Discursivas"
        descricao="Questões abertas e temas de redação no estilo das provas. Escreva a resposta respeitando o limite de linhas e, ao terminar, corrija você mesmo pelo espelho: cada quesito mostra o que a banca espera e quanto vale."
      />
      {erro ? (
        <Card className="p-5 text-sm text-error">{erro}</Card>
      ) : !todas ? (
        <Card className="p-5"><Carregando texto="Carregando as discursivas…" /></Card>
      ) : !todas.length ? (
        <Vazio titulo="Nenhuma discursiva cadastrada" texto="As questões ficam em data/discursivas/ (um arquivo JSON por matéria)." />
      ) : (
        <div className="flex flex-col gap-5 max-w-3xl">
          {noEdital.size > 0 && (
            <div className="text-xs">
              <button onClick={alternarEdital} className={cx('border rounded-full px-3 py-1 transition', filtrando ? 'border-accent text-accent' : 'border-border text-muted hover:text-text')}>
                {filtrando
                  ? `✓ ${noEdital.size === 1 ? 'Só a matéria' : `Só as ${noEdital.size} matérias`} de ${concurso.nome}`
                  : `Mostrar só as matérias de ${concurso.nome}`}
              </button>
            </div>
          )}
          <div>
            <Abas
              valor={atual}
              onChange={escolher}
              abas={visiveis.map((m) => {
                const qs = todas.filter((q) => q.disciplina === m)
                return { id: m, label: m, contador: `${qs.filter((q) => porQuestao[q.id]).length}/${qs.length}` }
              })}
            />
            <Card className="p-5">
              <div className="flex flex-col">
                {todas
                  .filter((q) => q.disciplina === atual)
                  .map((q) => {
                    const feito = porQuestao[q.id]
                    return (
                      <Link
                        key={q.id}
                        to={`/estudos/discursivas/${q.id}`}
                        className="flex items-start gap-3 py-3 border-t border-border first:border-t-0 hover:text-accent transition"
                      >
                        <span className={cx('mt-0.5', feito ? 'text-success' : 'text-muted')}>{feito ? '✓' : '○'}</span>
                        <span className="flex-1 min-w-0">
                          <span className="text-sm font-medium block">{q.titulo}</span>
                          <span className="text-xs text-muted">
                            {q.assunto} · até {q.linhas} linhas{q.tempo ? ` · ${q.tempo} min` : ''} · {fmt(q.pontos)} pontos
                          </span>
                        </span>
                        {q.oficial && <Badge cor="var(--accent)">Prova anterior</Badge>}
                        {q.tipo !== 'questao' && <Badge>{TIPOS[q.tipo]}</Badge>}
                        {feito && (
                          <span className="text-xs font-semibold whitespace-nowrap" style={{ color: corNota(feito.melhor) }} title={`${feito.vezes} resposta(s)`}>
                            {feito.melhor}%
                          </span>
                        )}
                        <span className="text-muted">›</span>
                      </Link>
                    )
                  })}
              </div>
            </Card>
          </div>

          {respostas.length > 0 && (
            <Card className="p-5">
              <CardTitulo acao={media != null && <span className="text-xs text-muted">média {media}% em {respostas.length} resposta(s)</span>}>Suas respostas</CardTitulo>
              <div className="flex flex-col">
                {respostas.slice(0, 15).map((r) => {
                  const p = pct(r.nota, r.maximo)
                  return (
                    <div key={r.id} className="flex items-center gap-3 py-2.5 border-t border-border first:border-t-0 text-sm">
                      <span className="text-xs text-muted w-16 flex-shrink-0">{dataCurta(r.data)}</span>
                      <Link to={`/estudos/discursivas/resposta/${r.id}`} className="flex-1 min-w-0 truncate hover:text-accent">
                        {r.titulo} <span className="text-muted">· {r.disciplina}</span>
                      </Link>
                      <span className="text-xs font-semibold whitespace-nowrap" style={{ color: corNota(p) }}>
                        {fmt(r.nota)}/{fmt(r.maximo)}
                      </span>
                      <button
                        className="text-muted hover:text-error text-xs"
                        title="Apagar esta resposta"
                        onClick={() => confirmar('Apagar esta resposta? O tempo lançado como sessão e a revisão ainda não feita também saem.') && remover(r.id)}
                      >
                        ✕
                      </button>
                    </div>
                  )
                })}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

/* ───────────── Responder e corrigir ───────────── */

function Enunciado({ q }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 flex-wrap mb-3 text-xs text-muted">
        <span className="font-semibold uppercase tracking-widest">{q.disciplina}</span>
        <span>· {q.assunto}</span>
        {q.banca && <Badge>{q.banca}</Badge>}
        {q.tipo !== 'questao' && <Badge cor="var(--accent)">{TIPOS[q.tipo]}</Badge>}
      </div>
      <Markdown className="text-[15px]">{q.enunciado}</Markdown>
      <p className="text-xs text-muted mt-4 border-t border-border pt-3">
        Extensão máxima: <strong>{q.linhas} linhas</strong>
        {q.tempo ? <> · tempo sugerido: <strong>{q.tempo} min</strong></> : null} · valor: <strong>{fmt(q.pontos)} pontos</strong>. O que passar do limite de linhas não é corrigido.
      </p>
      {q.fontes?.length > 0 && (
        <p className="text-xs text-muted mt-2">
          Questão de prova anterior:{' '}
          {q.fontes.map((f, i) => (
            <span key={f.url}>
              {i > 0 && ' · '}
              <a href={f.url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{f.rotulo}</a>
            </span>
          ))}
        </p>
      )}
    </Card>
  )
}

/** Nota de um quesito: 0, metade, total ou um valor digitado */
function NotaQuesito({ maximo, valor, onChange }) {
  const opcoes = [
    { v: 0, label: 'Não atendeu' },
    { v: maximo / 2, label: 'Em parte' },
    { v: maximo, label: 'Atendeu' },
  ]
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {opcoes.map((o) => (
        <button
          key={o.label}
          type="button"
          onClick={() => onChange(o.v)}
          className={cx('text-xs px-2.5 py-1 rounded-full border transition', valor === o.v ? 'border-accent text-accent' : 'border-border text-muted hover:text-text')}
        >
          {o.label} · {fmt(o.v)}
        </button>
      ))}
      <Input
        type="number"
        min={0}
        max={maximo}
        step={0.05}
        value={valor ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? null : Math.min(maximo, Math.max(0, Number(e.target.value))))}
        className="!w-20 !py-1 text-xs"
        aria-label="Nota do quesito"
      />
    </div>
  )
}

function Resolver() {
  const { id } = useParams()
  const navigate = useNavigate()
  const registrar = useEstudosStore((s) => s.registrarDiscursiva)
  const { dados, erro } = useCarregar('discursiva', { id }, [id])
  const q = dados?.discursiva

  const inicial = useRef(lerLocal(rascunhoChave(id), { texto: '', segundos: 0 }))
  const [texto, setTexto] = useState(inicial.current.texto)
  const [segundos, setSegundos] = useState(inicial.current.segundos)
  const [pausado, setPausado] = useState(false)
  const [corrigindo, setCorrigindo] = useState(false)
  const [notas, setNotas] = useState([])
  const [errosLingua, setErrosLingua] = useState('')

  // Cronômetro da resposta (para enquanto corrige ou pausado)
  useEffect(() => {
    if (!q || corrigindo || pausado) return
    const t = setInterval(() => setSegundos((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [q, corrigindo, pausado])

  // Rascunho salvo neste navegador
  useEffect(() => {
    if (q) gravarLocal(rascunhoChave(id), { texto, segundos })
  }, [id, q, texto, segundos])

  useEffect(() => {
    if (q) setNotas(q.quesitos.map(() => null))
  }, [q])

  if (erro) return <Card className="p-5 text-sm text-error">{erro} <Link to="/estudos/discursivas" className="text-accent hover:underline">Voltar</Link></Card>
  if (!q) return <Card className="p-5"><Carregando texto="Carregando a questão…" /></Card>

  const linhas = contarLinhas(texto)
  const passou = linhas > q.linhas
  const ne = Number(errosLingua) || 0
  // Fórmula de desconto usada pelo Cebraspe: NPD = NC − 2 × NE ÷ TL
  const desconto = ne > 0 && linhas > 0 ? Math.round(((2 * ne) / Math.min(linhas, q.linhas)) * 100) / 100 : 0
  const soma = notas.reduce((a, n) => a + (Number(n) || 0), 0)
  const final = Math.max(0, soma - desconto)
  const faltam = notas.filter((n) => n == null).length

  const salvar = () => {
    const r = registrar({ discursiva: q, texto, notas: notas.map((n) => Number(n) || 0), desconto, minutos: Math.round(segundos / 60), linhas })
    gravarLocal(rascunhoChave(id), null)
    navigate(`/estudos/discursivas/resposta/${r.id}`)
  }
  const recomecar = () => {
    if (!confirmar('Apagar o texto e zerar o tempo desta resposta?')) return
    setTexto('')
    setSegundos(0)
    setCorrigindo(false)
  }

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div className="flex items-center gap-3 text-sm">
        <Link to="/estudos/discursivas" className="text-muted hover:text-text">‹ Discursivas</Link>
        <h1 className="font-inter text-lg font-bold flex-1 min-w-0 truncate">{q.titulo}</h1>
      </div>
      <Enunciado q={q} />

      <Card className="p-5">
        <div className="flex items-center gap-3 flex-wrap mb-3">
          <CardTitulo>Sua resposta</CardTitulo>
          <span className="flex-1" />
          <span className={cx('text-xs font-mono', q.tempo && segundos > q.tempo * 60 ? 'text-error' : 'text-muted')} title="Tempo de escrita">
            ◷ {formatRelogio(segundos)}
          </span>
          {!corrigindo && (
            <Botao tamanho="sm" variante="fantasma" onClick={() => setPausado(!pausado)}>{pausado ? '▶ Continuar' : '❚❚ Pausar'}</Botao>
          )}
        </div>
        <Textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          readOnly={corrigindo}
          rows={Math.round(Math.min(28, Math.max(12, q.linhas / 1.5)))}
          placeholder="Escreva aqui como escreveria na folha de resposta: parágrafos separados por linha em branco, sem tópicos."
          className="text-[15px] leading-7"
          style={FONTE_FOLHA}
        />
        <div className="flex items-center gap-3 mt-2">
          <Barra pct={(100 * linhas) / q.linhas} cor={passou ? 'var(--error)' : 'var(--accent)'} />
          <span className={cx('text-xs whitespace-nowrap', passou ? 'text-error font-semibold' : 'text-muted')}>
            ≈ {linhas} de {q.linhas} linhas
          </span>
        </div>
        <p className="text-[11px] text-muted mt-1">
          Estimativa de {CARACTERES_POR_LINHA} caracteres por linha manuscrita. {texto.trim() ? `${texto.trim().split(/\s+/).length} palavras.` : ''}
        </p>
        {!corrigindo && (
          <div className="flex gap-2 mt-4 flex-wrap">
            <Botao onClick={() => setCorrigindo(true)} disabled={!texto.trim()}>Terminei · corrigir pelo espelho</Botao>
            {(texto || segundos > 0) && <Botao variante="fantasma" onClick={recomecar}>Recomeçar</Botao>}
          </div>
        )}
      </Card>

      {corrigindo && (
        <>
          <Card className="p-5">
            <CardTitulo>Padrão de resposta</CardTitulo>
            <Markdown className="text-[15px]">{q.padrao}</Markdown>
          </Card>

          <Card className="p-5">
            <CardTitulo acao={<span className="text-xs text-muted">compare com o seu texto e dê a nota de cada quesito</span>}>Espelho de correção</CardTitulo>
            <div className="flex flex-col gap-4">
              {q.quesitos.map((x, i) => (
                <div key={i} className="border-t border-border pt-4 first:border-t-0 first:pt-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-bold text-accent">{i + 1}</span>
                    <span className="text-sm font-semibold flex-1">{x.descricao}</span>
                    <span className="text-xs text-muted whitespace-nowrap">{fmt(x.pontos)} pts</span>
                  </div>
                  <p className="text-sm text-muted mt-1.5 mb-2.5">{x.esperado}</p>
                  <NotaQuesito maximo={Number(x.pontos)} valor={notas[i]} onChange={(v) => setNotas((ns) => ns.map((n, j) => (j === i ? v : n)))} />
                </div>
              ))}
              <div className="border-t border-border pt-4">
                <label className="flex items-center gap-3 flex-wrap text-sm">
                  <span className="flex-1 min-w-[12rem]">
                    Erros de língua portuguesa <span className="text-muted text-xs">(opcional: ortografia, acentuação, concordância, pontuação…)</span>
                  </span>
                  <Input type="number" min={0} value={errosLingua} onChange={(e) => setErrosLingua(e.target.value)} className="!w-20 !py-1 text-xs" />
                </label>
                {desconto > 0 && (
                  <p className="text-xs text-muted mt-1.5">
                    Desconto de {fmt(desconto)} ponto(s), pela fórmula do Cebraspe: 2 × erros ÷ linhas escritas.
                  </p>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-5 flex items-center gap-4 flex-wrap">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-muted">Nota</div>
              <div className="font-inter text-2xl font-bold" style={{ color: corNota(pct(final, q.pontos)) }}>
                {fmt(final)} <span className="text-base text-muted font-medium">de {fmt(q.pontos)}</span>
              </div>
            </div>
            <span className="flex-1" />
            <Botao variante="secundario" onClick={() => setCorrigindo(false)}>Voltar a editar</Botao>
            <Botao onClick={salvar} disabled={faltam > 0} title={faltam ? `Falta dar nota a ${faltam} quesito(s)` : undefined}>
              Salvar resposta e nota
            </Botao>
          </Card>
        </>
      )}
    </div>
  )
}

/* ───────────── Resposta salva ───────────── */

function VerResposta() {
  const { id } = useParams()
  const r = useEstudosStore((s) => s.respostasDiscursivas.find((x) => x.id === id))
  const { disciplinaPorId } = useConcurso()
  const remover = useEstudosStore((s) => s.removerRespostaDiscursiva)
  const navigate = useNavigate()
  const { dados } = useCarregar(r ? 'discursiva' : null, { id: r?.discursivaId }, [r?.discursivaId])
  const q = dados?.discursiva

  if (!r) return <Vazio titulo="Resposta não encontrada" acao={<Link to="/estudos/discursivas"><Botao variante="secundario">Voltar às discursivas</Botao></Link>} />
  const p = pct(r.nota, r.maximo)
  const disciplina = r.integracao?.disciplinaId ? disciplinaPorId[r.integracao.disciplinaId] : null

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div className="flex items-center gap-3 text-sm">
        <Link to="/estudos/discursivas" className="text-muted hover:text-text">‹ Discursivas</Link>
        <h1 className="font-inter text-lg font-bold flex-1 min-w-0 truncate">{r.titulo}</h1>
      </div>

      <Card className="p-5 flex flex-col gap-3">
        <div className="flex items-end gap-4 flex-wrap">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-muted">Nota · {dataCurta(r.data)}</div>
            <div className="font-inter text-3xl font-bold" style={{ color: corNota(p) }}>
              {fmt(r.nota)} <span className="text-base text-muted font-medium">de {fmt(r.maximo)} ({p}%)</span>
            </div>
          </div>
          <span className="flex-1" />
          <Link to={`/estudos/discursivas/${r.discursivaId}`}><Botao variante="secundario">Responder de novo</Botao></Link>
          <Botao
            variante="perigo"
            onClick={() => {
              if (!confirmar('Apagar esta resposta? O tempo lançado como sessão e a revisão ainda não feita também saem.')) return
              remover(r.id)
              navigate('/estudos/discursivas')
            }}
          >
            Apagar
          </Botao>
        </div>
        <p className="text-xs text-muted">
          {r.linhas} linha(s) · {r.minutos} min de escrita{r.desconto > 0 ? ` · desconto de ${fmt(r.desconto)} por erros de língua` : ''}
        </p>
        {disciplina ? (
          <p className="text-xs text-muted">
            Lançado em {disciplina.nome}:{r.integracao.sessao ? ` ${r.minutos} min como sessão de questões` : ' sem tempo lançado'}
            {r.integracao.revisao ? ' e revisão do tópico agendada para amanhã (nota abaixo de 60%).' : '.'}
          </p>
        ) : (
          r.integracao?.concursoId && <p className="text-xs text-muted">{r.disciplina} não está no edital do concurso ativo: a resposta fica só no histórico.</p>
        )}
      </Card>

      <Card className="p-5">
        <CardTitulo>Seu texto</CardTitulo>
        <div className="text-[15px] leading-7 whitespace-pre-wrap" style={FONTE_FOLHA}>{r.texto}</div>
      </Card>

      {!q ? (
        <Card className="p-5"><Carregando texto="Carregando o espelho…" /></Card>
      ) : (
        <>
          <Card className="p-5">
            <CardTitulo>Espelho de correção</CardTitulo>
            <div className="flex flex-col gap-3">
              {q.quesitos.map((x, i) => (
                <div key={i} className="border-t border-border pt-3 first:border-t-0 first:pt-0">
                  <div className="flex items-baseline gap-2 text-sm">
                    <span className="text-xs font-bold text-accent">{i + 1}</span>
                    <span className="flex-1 font-semibold">{x.descricao}</span>
                    <span className="text-xs font-semibold whitespace-nowrap">{fmt(r.notas[i] ?? 0)} / {fmt(x.pontos)}</span>
                  </div>
                  <p className="text-sm text-muted mt-1">{x.esperado}</p>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-5">
            <CardTitulo>Padrão de resposta</CardTitulo>
            <Markdown className="text-[15px]">{q.padrao}</Markdown>
          </Card>
        </>
      )}
    </div>
  )
}

/** Uma instância por questão: o rascunho e o cronômetro recomeçam ao trocar de questão */
function ResolverDaRota() {
  const { id } = useParams()
  return <Resolver key={id} />
}

export default function Discursivas() {
  return (
    <Routes>
      <Route index element={<Lista />} />
      <Route path="resposta/:id" element={<VerResposta />} />
      <Route path=":id" element={<ResolverDaRota />} />
    </Routes>
  )
}
