import { Fragment, useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { useConcurso, useEstudosStore } from '../../../store/estudosStore'
import { acharDisciplina, acharTopico } from '../../../store/vinculos'
import { banco } from '../banco'
import { notaDeErro, useFilaErros } from '../integracao'
import { AcoesDoItem } from '../provas/AcoesDoItem'
import { ApoioDoGrupo, ItemProva } from '../provas/ItemProva'
import RevisaoErros from '../provas/RevisaoErros'
import { Abas, Badge, Botao, Card, CardTitulo, PageHeader, Select, Vazio, confirmar, cx } from '../ui'
import { Carregando } from '../sala/comum'
import { formatRelogio } from '../useTimer'

const CHAVE_ANDAMENTO = 'mk_prova_andamento'

/** Só os itens escolhidos (refazer erros) ou todos */
const filtrarNumeros = (itens, numeros) => (numeros?.length ? itens.filter((it) => numeros.includes(it.numero)) : itens)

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
    /* sem storage: o andamento só não sobrevive a um recarregamento */
  }
}

const dataHora = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

/** Corrige as respostas: itens anulados não entram na conta */
export function corrigir(prova, itens, respostas) {
  const porDisc = {}
  const resumo = { certos: 0, errados: 0, brancos: 0, anulados: 0 }
  for (const it of itens) {
    const d = (porDisc[it.disciplina] ||= { nome: it.disciplina, certos: 0, errados: 0, brancos: 0, anulados: 0 })
    const r = respostas[it.numero]
    const tipo = it.gabarito === 'X' ? 'anulados' : r == null ? 'brancos' : r === it.gabarito ? 'certos' : 'errados'
    resumo[tipo]++
    d[tipo]++
  }
  const validos = itens.length - resumo.anulados
  const cebraspe = prova.estilo === 'certo_errado'
  return {
    ...resumo,
    validos,
    // Cebraspe: cada erro anula um acerto; nas demais bancas, conta só os acertos
    nota: cebraspe ? resumo.certos - resumo.errados : resumo.certos,
    pct: validos ? Math.round((100 * resumo.certos) / validos) : 0,
    cebraspe,
    porDisciplina: Object.values(porDisc),
  }
}

const useProvas = () => {
  const [estado, setEstado] = useState({ provas: null, erro: null })
  useEffect(() => {
    banco('provas')
      .then(({ provas }) => setEstado({ provas, erro: null }))
      .catch((e) => setEstado({ provas: null, erro: e.message }))
  }, [])
  return estado
}

function Fontes({ prova }) {
  return (
    <div className="flex flex-col gap-1 text-xs">
      {prova.fontes?.map((f) => (
        <a key={f.url} href={f.url} target="_blank" rel="noreferrer noopener" className="text-accent hover:underline">
          ↗ {f.rotulo}
        </a>
      ))}
      {prova.direitos && <p className="text-[11px] text-muted mt-1">{prova.direitos}</p>}
    </div>
  )
}

/* ───────────── Lista ───────────── */

function Lista() {
  const { provas, erro } = useProvas()
  const andamento = lerLocal(CHAVE_ANDAMENTO, null)
  const tentativas = useEstudosStore((s) => s.tentativasProva)
  const fila = useFilaErros()
  const { concurso } = useConcurso()

  return (
    <div>
      <PageHeader
        titulo="Provas anteriores"
        descricao={`Provas reais de concursos, com o texto do caderno oficial e o gabarito definitivo da banca. Faça como simulado e, no fim, veja a correção comentada de cada item.${concurso ? ` O resultado entra nas questões, estatísticas e simulados de ${concurso.nome}, e os erros vão para a revisão.` : ''}`}
      />

      {(fila.ativos.length > 0 || fila.dominados.length > 0) && (
        <Link
          to="/estudos/provas/erros"
          className="bg-surface border border-border rounded-2xl px-5 py-4 mb-5 flex items-center gap-3 hover:border-accent transition max-w-3xl"
        >
          <span className="text-xl">⟲</span>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] uppercase tracking-widest text-muted font-semibold">Revisão de erros</div>
            <div className="text-sm">
              {fila.hoje.length ? <strong className="text-accent">{fila.hoje.length} item(ns) para refazer hoje</strong> : 'Nada para hoje'}
              <span className="text-muted"> · {fila.ativos.length} na fila · {fila.dominados.length} dominado(s)</span>
            </div>
          </div>
          <span className="text-xs text-accent whitespace-nowrap">{fila.hoje.length ? 'Refazer →' : 'Ver fila →'}</span>
        </Link>
      )}
      {erro ? (
        <Card className="p-5 text-sm text-error">{erro}</Card>
      ) : !provas ? (
        <Card className="p-5"><Carregando texto="Carregando as provas…" /></Card>
      ) : !provas.length ? (
        <Vazio titulo="Nenhuma prova cadastrada" texto="As provas ficam em data/provas/ (uma por arquivo)." />
      ) : (
        <div className="grid lg:grid-cols-2 gap-4 items-start">
          {provas.map((p) => (
            <Card key={p.id} className="p-5 flex flex-col gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-widest text-muted font-semibold">{p.banca} · {p.ano}</div>
                <h2 className="font-inter text-lg font-bold leading-tight mt-1">{p.titulo}</h2>
                <p className="text-xs text-muted mt-1">{p.edital}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {p.disciplinas.map((d) => (
                  <Badge key={d.nome}>{d.nome} · {d.total}</Badge>
                ))}
              </div>
              <div className="text-sm text-muted">
                {p.estilo === 'certo_errado' ? `${p.total} itens · certo ou errado (um erro anula um acerto)` : `${p.total} questões · múltipla escolha`}
              </div>
              <div className="flex gap-2 flex-wrap">
                {andamento?.provaId === p.id ? (
                  <Link to={`/estudos/provas/${p.id}/resolver`}><Botao>Continuar a prova</Botao></Link>
                ) : (
                  <Link to={`/estudos/provas/${p.id}`}><Botao>Fazer esta prova</Botao></Link>
                )}
              </div>
              <Fontes prova={p} />
            </Card>
          ))}
        </div>
      )}

      {tentativas.length > 0 && (
        <Card className="p-5 mt-6 max-w-3xl">
          <CardTitulo>Suas tentativas</CardTitulo>
          {tentativas.map((t) => (
            <Link key={t.id} to={`/estudos/provas/correcao/${t.id}`} className="flex items-center gap-3 py-2.5 border-t border-border first:border-t-0 text-sm hover:text-accent">
              <span className="text-xs text-muted w-32 flex-shrink-0">{dataHora(t.data)}</span>
              <span className="flex-1 truncate">
                {t.titulo}
                {t.numeros?.length ? ' · refazendo erros' : t.disciplinas?.length ? ` · ${t.disciplinas.join(', ')}` : ''}
              </span>
              <strong>{t.resumo.cebraspe ? `${t.resumo.nota} líq.` : `${t.resumo.nota} acertos`}</strong>
              <span className="text-xs text-muted w-12 text-right">{t.resumo.pct}%</span>
            </Link>
          ))}
          <p className="text-[11px] text-muted mt-2">As tentativas ficam salvas neste navegador e entram no backup (Configuração › Backup).</p>
        </Card>
      )}
    </div>
  )
}

/* ───────────── Configuração ───────────── */

function Configurar() {
  const { provaId } = useParams()
  const navigate = useNavigate()
  const { provas, erro } = useProvas()
  const prova = provas?.find((p) => p.id === provaId)
  const [marcadas, setMarcadas] = useState(null)
  const [minPorItem, setMinPorItem] = useState(0)
  const andamento = lerLocal(CHAVE_ANDAMENTO, null)

  useEffect(() => {
    if (prova && !marcadas) setMarcadas(Object.fromEntries(prova.disciplinas.map((d) => [d.nome, true])))
  }, [prova, marcadas])

  if (erro) return <Card className="p-5 text-sm text-error">{erro}</Card>
  if (!provas) return <Card className="p-5"><Carregando texto="Carregando a prova…" /></Card>
  if (!prova) return <Vazio titulo="Prova não encontrada" texto="Ela pode ter sido removida." acao={<Link to="/estudos/provas"><Botao>Voltar</Botao></Link>} />
  if (!marcadas) return null

  const escolhidas = prova.disciplinas.filter((d) => marcadas[d.nome])
  const total = escolhidas.reduce((a, d) => a + d.total, 0)
  const todas = escolhidas.length === prova.disciplinas.length

  const comecar = () => {
    if (andamento && !confirmar('Há outra prova em andamento. Descartar e começar esta?')) return
    gravarLocal(CHAVE_ANDAMENTO, {
      provaId: prova.id,
      disciplinas: todas ? [] : escolhidas.map((d) => d.nome),
      inicio: new Date().toISOString(),
      limiteMin: Math.round(total * minPorItem),
      respostas: {},
    })
    navigate(`/estudos/provas/${prova.id}/resolver`)
  }

  return (
    <div className="max-w-2xl">
      <PageHeader titulo={prova.titulo} descricao={`${prova.banca} · ${prova.edital}`} acoes={<Link to="/estudos/provas"><Botao variante="secundario">← Provas</Botao></Link>} />
      {andamento?.provaId === prova.id && (
        <Card className="p-4 mb-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <p className="text-sm flex-1">Você tem esta prova em andamento, com {Object.keys(andamento.respostas).length} item(ns) respondido(s).</p>
          <Link to={`/estudos/provas/${prova.id}/resolver`}><Botao>Continuar</Botao></Link>
        </Card>
      )}
      <Card className="p-6 flex flex-col gap-5">
        <div>
          <CardTitulo
            acao={
              <button className="text-xs text-accent" onClick={() => setMarcadas(Object.fromEntries(prova.disciplinas.map((d) => [d.nome, !todas])))}>
                {todas ? 'Desmarcar todas' : 'Marcar todas'}
              </button>
            }
          >
            Matérias
          </CardTitulo>
          <div className="border border-border rounded-xl overflow-hidden">
            {prova.disciplinas.map((d) => (
              <label key={d.nome} className="flex items-center gap-3 px-3 py-2 border-t border-border first:border-t-0 cursor-pointer text-sm">
                <input type="checkbox" checked={!!marcadas[d.nome]} onChange={(e) => setMarcadas({ ...marcadas, [d.nome]: e.target.checked })} className="w-4 h-4 accent-[var(--accent)]" />
                <span className="flex-1">{d.nome}</span>
                <span className="text-xs text-muted">{d.total} itens</span>
              </label>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-3 text-sm flex-wrap">
          <span className="text-muted">Tempo</span>
          <Select value={minPorItem} onChange={(e) => setMinPorItem(Number(e.target.value))} className="!w-auto">
            <option value={0}>Sem limite</option>
            <option value={1.5}>1,5 min por item</option>
            <option value={2}>2 min por item</option>
            <option value={3}>3 min por item</option>
          </Select>
          <span className="text-xs text-muted">{total} itens{minPorItem ? ` · ${Math.round(total * minPorItem)} min` : ''}</span>
        </label>
        <p className="text-xs text-muted">{prova.correcao}</p>
        <div className="flex justify-end">
          <Botao disabled={!total} onClick={comecar}>Começar ({total} itens)</Botao>
        </div>
        <Fontes prova={prova} />
      </Card>
    </div>
  )
}

/* ───────────── Resolução ───────────── */

/** Itens agrupados como no caderno: texto de apoio, situação e comando aparecem uma vez por grupo */
function GruposDeItens({ prova, itens, render, recolherTextos }) {
  const vistos = new Set()
  return itens.map((it, i) => {
    const novoGrupo = i === 0 || itens[i - 1].grupo !== it.grupo
    const textoApoio = it.texto && !vistos.has(it.texto) ? prova.textos?.[it.texto] : null
    if (it.texto && novoGrupo) vistos.add(it.texto)
    return (
      <Fragment key={it.numero}>
        {novoGrupo && (
          <div className={cx('pt-2', i > 0 && 'mt-4 border-t border-border pt-6')}>
            <div className="text-[11px] uppercase tracking-widest text-muted font-semibold mb-2">{it.disciplina}</div>
            <ApoioDoGrupo
              textoApoio={novoGrupo ? textoApoio : null}
              contexto={it.contexto}
              comando={it.comando}
              recolherTexto={recolherTextos}
            />
            {it.texto && !textoApoio && <p className="text-xs text-muted mt-2">Texto de apoio: {it.texto} (acima).</p>}
          </div>
        )}
        {render(it)}
      </Fragment>
    )
  })
}

function Resolver() {
  const { provaId } = useParams()
  const navigate = useNavigate()
  const [andamento, setAndamento] = useState(() => lerLocal(CHAVE_ANDAMENTO, null))
  const [prova, setProva] = useState(null)
  const [erro, setErro] = useState(null)
  const [agora, setAgora] = useState(Date.now())
  const valido = andamento?.provaId === provaId
  const registrarTentativaProva = useEstudosStore((s) => s.registrarTentativaProva)

  useEffect(() => {
    if (!valido) return
    banco('prova', { id: provaId, disciplinas: andamento.disciplinas })
      .then(({ prova: p }) => setProva({ ...p, itens: filtrarNumeros(p.itens, andamento.numeros) }))
      .catch((e) => setErro(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provaId, valido])

  useEffect(() => {
    if (!andamento?.limiteMin) return
    const t = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [andamento?.limiteMin])

  const restante = andamento?.limiteMin ? Math.max(0, Math.round((new Date(andamento.inicio).getTime() + andamento.limiteMin * 60000 - agora) / 1000)) : null

  const finalizar = (perguntar = true) => {
    const brancos = prova.itens.filter((i) => i.gabarito !== 'X' && andamento.respostas[i.numero] == null).length
    if (perguntar && !confirmar(brancos ? `Finalizar com ${brancos} item(ns) em branco?` : 'Finalizar e ver a correção?')) return
    const resumo = corrigir(prova, prova.itens, andamento.respostas)
    const tentativa = {
      id: Date.now().toString(36),
      provaId: prova.id,
      titulo: prova.titulo,
      banca: prova.banca,
      data: new Date().toISOString(),
      disciplinas: andamento.disciplinas,
      numeros: andamento.numeros || null,
      respostas: andamento.respostas,
      duracaoMin: Math.round((Date.now() - new Date(andamento.inicio).getTime()) / 60000),
      resumo,
    }
    // Lança questões, simulado, sessão, revisões e fila de erros (ver registrarTentativaProva no store)
    registrarTentativaProva({ tentativa, prova })
    gravarLocal(CHAVE_ANDAMENTO, null)
    navigate(`/estudos/provas/correcao/${tentativa.id}`, { replace: true })
  }

  // Tempo esgotado: corrige com o que foi respondido
  useEffect(() => {
    if (restante === 0 && prova) finalizar(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restante === 0, prova])

  if (!valido) return <Navigate to={`/estudos/provas/${provaId}`} replace />
  if (erro) return <Card className="p-5 text-sm text-error">{erro}</Card>
  if (!prova) return <Card className="p-5"><Carregando texto="Abrindo o caderno…" /></Card>

  const responder = (numero, valor) => {
    const respostas = { ...andamento.respostas }
    if (valor == null) delete respostas[numero]
    else respostas[numero] = valor
    const novo = { ...andamento, respostas }
    setAndamento(novo)
    gravarLocal(CHAVE_ANDAMENTO, novo)
  }
  const respondidas = Object.keys(andamento.respostas).length

  return (
    <div className="max-w-3xl">
      <div className="sticky top-0 z-30 -mx-2 px-2 py-3 mb-4 bg-bg border-b border-border flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm truncate">{prova.titulo}</div>
          <div className="text-xs text-muted">{respondidas} de {prova.itens.length} respondidos</div>
        </div>
        {restante != null && (
          <div className={cx('font-inter font-bold tabular-nums text-lg', restante < 300 && 'text-error')}>{formatRelogio(restante)}</div>
        )}
        <Botao variante="secundario" tamanho="sm" onClick={() => navigate('/estudos/provas')}>Pausar</Botao>
        <Botao tamanho="sm" onClick={() => finalizar()}>Finalizar</Botao>
      </div>

      <Card className="p-5 sm:p-6 flex flex-col gap-5">
        <GruposDeItens
          prova={prova}
          itens={prova.itens}
          render={(it) => (
            <div id={`item-${it.numero}`} className="scroll-mt-24">
              <ItemProva item={it} resposta={andamento.respostas[it.numero] ?? null} onResponder={(v) => responder(it.numero, v)} />
            </div>
          )}
        />
      </Card>

      <Card className="p-5 mt-4">
        <CardTitulo>Folha de respostas</CardTitulo>
        <div className="grid grid-cols-8 sm:grid-cols-12 gap-1.5">
          {prova.itens.map((it) => (
            <a
              key={it.numero}
              href={`#item-${it.numero}`}
              className={cx(
                'text-[11px] text-center rounded-lg py-1.5 border',
                andamento.respostas[it.numero] ? 'border-accent text-accent font-semibold' : 'border-border text-muted'
              )}
            >
              {it.numero}
              {andamento.respostas[it.numero] ? <span className="block">{andamento.respostas[it.numero]}</span> : <span className="block">·</span>}
            </a>
          ))}
        </div>
        <div className="flex justify-end mt-4">
          <Botao onClick={() => finalizar()}>Finalizar e ver a correção</Botao>
        </div>
      </Card>
    </div>
  )
}

/* ───────────── Correção ───────────── */

/** O que a prova movimentou no resto da plataforma */
function ResumoIntegracao({ integracao }) {
  const { concurso } = useConcurso()
  if (!integracao) return null
  const doConcurso = integracao.concursoId && integracao.concursoId === concurso?.id
  const partes = [
    integracao.questoes > 0 && <Link key="q" to="/estudos/questoes" className="text-accent hover:underline">{integracao.questoes} questões lançadas</Link>,
    integracao.simuladoId && <Link key="s" to="/estudos/simulados" className="text-accent hover:underline">simulado registrado</Link>,
    integracao.minutos > 0 && <Link key="m" to="/estudos/estatisticas" className="text-accent hover:underline">{integracao.minutos} min de estudo</Link>,
    integracao.revisoes > 0 && <Link key="r" to="/estudos/revisoes" className="text-accent hover:underline">{integracao.revisoes} revisão(ões) de tópico para amanhã</Link>,
    integracao.fila > 0 && <Link key="f" to="/estudos/provas/erros" className="text-accent hover:underline">{integracao.fila} item(ns) na revisão de erros</Link>,
  ].filter(Boolean)
  return (
    <Card className="p-4 mb-4 text-sm flex flex-col gap-1.5">
      <div className="text-[11px] uppercase tracking-widest text-muted font-semibold">Ligado ao seu estudo</div>
      {integracao.concursoId ? (
        <p>
          {doConcurso ? `Em ${concurso.nome}: ` : 'No concurso que estava ativo: '}
          {partes.length ? partes.reduce((acc, p, i) => [...acc, i ? (i === partes.length - 1 ? ' e ' : ', ') : '', p], []) : 'nada a lançar'}.
        </p>
      ) : (
        <p>
          {integracao.fila > 0 && <><Link to="/estudos/provas/erros" className="text-accent hover:underline">{integracao.fila} item(ns) na revisão de erros</Link>. </>}
          Sem concurso cadastrado, a prova não entrou em questões, simulados e estatísticas. <Link to="/estudos/concursos?novo=1" className="text-accent hover:underline">Cadastrar concurso</Link>
        </p>
      )}
      {integracao.foraDoEdital?.length > 0 && (
        <p className="text-xs text-muted">
          Fora do edital (só foram para a revisão de erros): {integracao.foraDoEdital.join(', ')}. Para contar essas matérias, adicione-as em <Link to="/estudos/edital" className="text-accent hover:underline">Edital</Link>.
        </p>
      )}
    </Card>
  )
}

function Correcao() {
  const { tentativaId } = useParams()
  const navigate = useNavigate()
  const tentativa = useEstudosStore((s) => s.tentativasProva.find((t) => t.id === tentativaId))
  const add = useEstudosStore((s) => s.add)
  const notasDoConcurso = useEstudosStore((s) => s.notas.filter((n) => n.concursoId === s.concursoAtivoId && n.itemProvaId))
  const { concurso, disciplinas, topicos } = useConcurso()
  const [prova, setProva] = useState(null)
  const [erro, setErro] = useState(null)
  const [filtro, setFiltro] = useState('erradas')

  useEffect(() => {
    if (!tentativa) return
    banco('prova', { id: tentativa.provaId, disciplinas: tentativa.disciplinas })
      .then(({ prova: p }) => setProva({ ...p, itens: filtrarNumeros(p.itens, tentativa.numeros) }))
      .catch((e) => setErro(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tentativa?.id])

  if (!tentativa) return <Vazio titulo="Tentativa não encontrada" texto="As tentativas ficam salvas só no navegador em que a prova foi feita." acao={<Link to="/estudos/provas"><Botao>Voltar</Botao></Link>} />
  if (erro) return <Card className="p-5 text-sm text-error">{erro}</Card>
  if (!prova) return <Card className="p-5"><Carregando texto="Carregando a correção…" /></Card>

  const r = corrigir(prova, prova.itens, tentativa.respostas)
  const situacao = (it) => {
    const resp = tentativa.respostas[it.numero]
    return it.gabarito === 'X' ? 'anuladas' : resp == null ? 'branco' : resp === it.gabarito ? 'certas' : 'erradas'
  }
  const lista = prova.itens.filter((it) => filtro === 'todas' || situacao(it) === filtro)
  const paraRefazer = prova.itens.filter((it) => ['erradas', 'branco'].includes(situacao(it))).map((it) => it.numero)
  const erradas = prova.itens.filter((it) => situacao(it) === 'erradas')
  const jaNoCaderno = new Set(notasDoConcurso.map((n) => n.itemProvaId))
  const faltamNoCaderno = erradas.filter((it) => !jaNoCaderno.has(it.id))

  const refazerErros = () => {
    const andamento = lerLocal(CHAVE_ANDAMENTO, null)
    if (andamento && !confirmar('Há outra prova em andamento. Descartar e refazer os erros desta?')) return
    gravarLocal(CHAVE_ANDAMENTO, {
      provaId: prova.id,
      disciplinas: tentativa.disciplinas || [],
      numeros: paraRefazer,
      inicio: new Date().toISOString(),
      limiteMin: 0,
      respostas: {},
    })
    navigate(`/estudos/provas/${prova.id}/resolver`)
  }

  const errosParaCaderno = () => {
    for (const it of faltamNoCaderno) {
      const d = acharDisciplina(it.disciplina, disciplinas)
      const t = d ? acharTopico(it, topicos.filter((x) => x.disciplinaId === d.id)) : null
      add('notas', { ...notaDeErro(it, tentativa.respostas[it.numero], prova), disciplinaId: d?.id || null, topicoId: t?.id || null, fixada: false, atualizadoEm: new Date().toISOString() })
    }
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        titulo={`Correção · ${prova.titulo}`}
        descricao={`${dataHora(tentativa.data)}${tentativa.duracaoMin ? ` · ${tentativa.duracaoMin} min` : ''}${tentativa.numeros?.length ? ' · refazendo os erros' : tentativa.disciplinas?.length ? ` · ${tentativa.disciplinas.join(', ')}` : ''}`}
        acoes={
          <div className="flex gap-2 flex-wrap">
            <Botao variante="secundario" onClick={() => navigate('/estudos/provas')}>← Provas</Botao>
            {paraRefazer.length > 0 && <Botao variante="secundario" onClick={refazerErros}>Refazer só erros e brancos ({paraRefazer.length})</Botao>}
            <Link to={`/estudos/provas/${prova.id}`}><Botao>Refazer</Botao></Link>
          </div>
        }
      />

      <ResumoIntegracao integracao={tentativa.integracao} />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <Card className="p-4">
          <div className="text-[11px] uppercase tracking-widest text-muted font-semibold">{r.cebraspe ? 'Nota líquida' : 'Acertos'}</div>
          <div className="font-inter text-2xl font-bold mt-1">{r.nota}<span className="text-sm text-muted font-semibold"> / {r.validos}</span></div>
          <div className="text-[11px] text-muted">{r.pct}% de acertos</div>
        </Card>
        <Card className="p-4"><div className="text-[11px] uppercase tracking-widest text-muted font-semibold">Certos</div><div className="font-inter text-2xl font-bold mt-1 text-success">{r.certos}</div></Card>
        <Card className="p-4"><div className="text-[11px] uppercase tracking-widest text-muted font-semibold">Errados</div><div className="font-inter text-2xl font-bold mt-1 text-error">{r.errados}</div></Card>
        <Card className="p-4"><div className="text-[11px] uppercase tracking-widest text-muted font-semibold">Em branco</div><div className="font-inter text-2xl font-bold mt-1">{r.brancos}</div>{r.anulados > 0 && <div className="text-[11px] text-muted">{r.anulados} anulados</div>}</Card>
      </div>

      <Card className="p-5 mb-5">
        <CardTitulo>Por matéria</CardTitulo>
        <div className="grid grid-cols-[1fr_50px_50px_50px_60px] gap-2 text-[11px] text-muted font-semibold pb-1">
          <span>Matéria</span><span className="text-right">Certos</span><span className="text-right">Errados</span><span className="text-right">Branco</span><span className="text-right">{r.cebraspe ? 'Líquido' : '%'}</span>
        </div>
        {r.porDisciplina.map((d) => {
          const validos = d.certos + d.errados + d.brancos
          return (
            <div key={d.nome} className="grid grid-cols-[1fr_50px_50px_50px_60px] gap-2 text-sm py-1.5 border-t border-border">
              <span className="truncate">{d.nome}</span>
              <span className="text-right text-success">{d.certos}</span>
              <span className="text-right text-error">{d.errados}</span>
              <span className="text-right text-muted">{d.brancos}</span>
              <strong className="text-right">{r.cebraspe ? d.certos - d.errados : `${validos ? Math.round((100 * d.certos) / validos) : 0}%`}</strong>
            </div>
          )
        })}
      </Card>

      <Abas
        valor={filtro}
        onChange={setFiltro}
        abas={[
          { id: 'erradas', label: 'Erradas', contador: r.errados },
          { id: 'branco', label: 'Em branco', contador: r.brancos },
          { id: 'certas', label: 'Certas', contador: r.certos },
          { id: 'anuladas', label: 'Anuladas', contador: r.anulados },
          { id: 'todas', label: 'Todas', contador: prova.itens.length },
        ]}
      />
      {filtro === 'erradas' && concurso && erradas.length > 0 && (
        <div className="flex items-center gap-3 flex-wrap mb-3 text-xs text-muted">
          {faltamNoCaderno.length ? (
            <Botao tamanho="sm" variante="secundario" onClick={errosParaCaderno}>✎ Mandar os {faltamNoCaderno.length} erros para o caderno</Botao>
          ) : (
            <span>✓ Todos os erros já estão no caderno de erros.</span>
          )}
          <span>Os erros já estão na <Link to="/estudos/provas/erros" className="text-accent hover:underline">revisão de erros</Link>.</span>
        </div>
      )}
      {lista.length === 0 ? (
        <p className="text-sm text-muted">Nenhum item neste filtro.</p>
      ) : (
        <Card className="p-5 sm:p-6 flex flex-col gap-5">
          <GruposDeItens
            prova={prova}
            itens={lista}
            recolherTextos
            render={(it) => (
              <div className="flex flex-col gap-2">
                <ItemProva item={it} resposta={tentativa.respostas[it.numero] ?? null} revelado />
                <AcoesDoItem item={it} prova={prova} resposta={tentativa.respostas[it.numero] ?? null} className="ml-12" />
              </div>
            )}
          />
        </Card>
      )}
      <div className="mt-4"><Fontes prova={prova} /></div>
    </div>
  )
}

export default function Provas() {
  return (
    <Routes>
      <Route index element={<Lista />} />
      <Route path="erros" element={<RevisaoErros />} />
      <Route path="correcao/:tentativaId" element={<Correcao />} />
      <Route path=":provaId/resolver" element={<Resolver />} />
      <Route path=":provaId" element={<Configurar />} />
    </Routes>
  )
}
