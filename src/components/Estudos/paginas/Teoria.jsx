import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { INTERVALOS_REVISAO, STATUS_TOPICO, useConcurso, useEstudosStore } from '../../../store/estudosStore'
import { acharDisciplina } from '../../../store/vinculos'
import { banco } from '../banco'
import { useFilaErros, useVinculoEdital } from '../integracao'
import Markdown from '../Markdown'
import { leiPrincipal, leisCitadas, linkarLeis, separarPerguntas } from '../teoriaExtras'
import { AcoesDoItem } from '../provas/AcoesDoItem'
import { ItemProvaAvulso } from '../provas/ItemProva'
import { Abas, Barra, Botao, Card, CardTitulo, PageHeader, Ponto, Vazio, cx } from '../ui'
import { Carregando } from '../sala/comum'
import { useTimer } from '../useTimer'

const CHAVE_MATERIA = 'mk_teoria_materia'
const CHAVE_SO_EDITAL = 'mk_teoria_so_edital'

const lerLocal = (chave, padrao) => {
  try {
    return JSON.parse(localStorage.getItem(chave)) ?? padrao
  } catch {
    return padrao
  }
}
const gravarLocal = (chave, valor) => {
  try {
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    /* sem storage: o progresso só não fica salvo */
  }
}

/** Tópicos marcados como lidos (no store: entram no backup) */
function useLidos() {
  const lista = useEstudosStore((s) => s.teoriaLidos)
  const marcar = useEstudosStore((s) => s.marcarTeoriaLida)
  const lidos = useMemo(() => new Set(lista), [lista])
  const alternar = useCallback((id, lido) => marcar(id, lido), [marcar])
  return [lidos, alternar]
}

/** Índice da teoria: matérias → seções → tópicos */
function useIndice() {
  const [estado, setEstado] = useState({ disciplinas: null, erro: null })
  useEffect(() => {
    banco('teoria-indice')
      .then(({ disciplinas }) => setEstado({ disciplinas, erro: null }))
      .catch((e) => setEstado({ disciplinas: null, erro: e.message }))
  }, [])
  return estado
}

function Indice() {
  const { disciplinas: todas, erro } = useIndice()
  const [lidos] = useLidos()
  const [materia, setMateria] = useState(() => lerLocal(CHAVE_MATERIA, null))
  const { concurso, disciplinas: doEdital } = useConcurso()
  const [soEdital, setSoEdital] = useState(() => lerLocal(CHAVE_SO_EDITAL, true))
  const fila = useFilaErros()

  // Matérias da teoria que estão no edital do concurso ativo
  const noEdital = useMemo(() => new Set((todas || []).filter((d) => acharDisciplina(d.nome, doEdital)).map((d) => d.nome)), [todas, doEdital])
  const filtrando = soEdital && noEdital.size > 0
  const disciplinas = todas && filtrando ? todas.filter((d) => noEdital.has(d.nome)) : todas
  const alternarEdital = () => {
    setSoEdital(!soEdital)
    gravarLocal(CHAVE_SO_EDITAL, !soEdital)
  }

  const atual = disciplinas?.find((d) => d.nome === materia) || disciplinas?.[0]
  const progresso = useMemo(() => {
    if (!disciplinas) return {}
    return Object.fromEntries(
      disciplinas.map((d) => {
        const ids = d.secoes.flatMap((s) => s.topicos.map((t) => t.id))
        return [d.nome, { total: ids.length, lidos: ids.filter((id) => lidos.has(id)).length }]
      })
    )
  }, [disciplinas, lidos])

  const escolher = (nome) => {
    setMateria(nome)
    gravarLocal(CHAVE_MATERIA, nome)
  }

  return (
    <div>
      <PageHeader
        titulo="Teoria"
        descricao="Conteúdo explicado por matéria e assunto, com exemplos, pegadinhas de prova e resumo. Nos tópicos marcados com 📝, há questões reais de concursos anteriores sobre o tema, com o gabarito oficial."
      />
      {erro ? (
        <Card className="p-5 text-sm text-error">{erro}</Card>
      ) : !disciplinas ? (
        <Card className="p-5"><Carregando texto="Carregando a teoria…" /></Card>
      ) : !disciplinas.length ? (
        <Vazio titulo="Nenhuma teoria cadastrada" texto="Os textos ficam em data/teoria/ (um arquivo Markdown por matéria)." />
      ) : (
        <>
          {(noEdital.size > 0 || fila.hoje.length > 0) && (
            <div className="flex items-center gap-3 flex-wrap mb-3 text-xs">
              {noEdital.size > 0 && (
                <button onClick={alternarEdital} className={cx('border rounded-full px-3 py-1 transition', filtrando ? 'border-accent text-accent' : 'border-border text-muted hover:text-text')}>
                  {filtrando ? `✓ Só as ${noEdital.size} matérias de ${concurso.nome}` : `Mostrar só as matérias de ${concurso.nome}`}
                </button>
              )}
              {fila.hoje.length > 0 && (
                <Link to="/estudos/provas/erros" className="text-accent hover:underline">⟲ {fila.hoje.length} item(ns) errado(s) para refazer hoje</Link>
              )}
            </div>
          )}
          <Abas
            valor={atual.nome}
            onChange={escolher}
            abas={disciplinas.map((d) => ({ id: d.nome, label: d.nome, contador: `${progresso[d.nome].lidos}/${progresso[d.nome].total}` }))}
          />
          <div className="flex items-center gap-3 mb-5 max-w-3xl">
            <Barra pct={Math.round((100 * progresso[atual.nome].lidos) / progresso[atual.nome].total)} />
            <span className="text-xs text-muted whitespace-nowrap">{progresso[atual.nome].lidos} de {progresso[atual.nome].total} tópicos lidos</span>
          </div>
          <div className="flex flex-col gap-4 max-w-3xl">
            {atual.secoes.map((s) => (
              <Card key={s.nome} className="p-5">
                <CardTitulo>{s.nome}</CardTitulo>
                <div className="flex flex-col">
                  {s.topicos.map((t) => (
                    <Link
                      key={t.id}
                      to={`/estudos/teoria/${t.id}`}
                      className="flex items-center gap-3 py-2.5 border-t border-border first:border-t-0 text-sm hover:text-accent transition"
                    >
                      <span className={lidos.has(t.id) ? 'text-success' : 'text-muted'}>{lidos.has(t.id) ? '✓' : '○'}</span>
                      <span className="flex-1">{t.titulo}</span>
                      {t.questoes > 0 && <span title="Tem questão de concurso anterior" className="text-xs text-muted">📝 {t.questoes}</span>}
                      <span className="text-muted">›</span>
                    </Link>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

/** Onde este tópico de teoria está no edital do concurso ativo, com status, sala e cronômetro */
function NoEdital({ topico, vinculo }) {
  const { concurso, disciplina, topico: doEdital } = vinculo
  const { setStatusTopico, timerConfig, timerIniciar } = useEstudosStore()
  const { timer, segundos, rodando } = useTimer()
  if (!concurso) return null
  if (!disciplina) {
    return (
      <p className="text-xs text-muted mb-4">
        {topico.disciplina} não está no edital de {concurso.nome}. <Link to="/estudos/edital" className="text-accent hover:underline">Adicionar no edital</Link>
      </p>
    )
  }
  const contandoEste = segundos > 0 && timer.disciplinaId === disciplina.id && (timer.topicoId || '') === (doEdital?.id || '')
  const contandoOutro = segundos > 0 && !contandoEste
  const cronometrar = () => {
    timerConfig({ disciplinaId: disciplina.id, topicoId: doEdital?.id || '', tipo: 'teoria' })
    timerIniciar()
  }

  return (
    <Card className="p-4 mb-5 flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm flex-wrap">
        <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">No edital de {concurso.nome}</span>
      </div>
      <div className="flex items-center gap-2 text-sm min-w-0">
        <Ponto cor={disciplina.cor} />
        <span className="truncate">
          {disciplina.nome}
          {doEdital ? <strong> › {doEdital.nome}</strong> : <span className="text-muted"> · nenhum tópico do edital com este assunto</span>}
        </span>
      </div>
      {doEdital && (
        <div className="flex gap-1.5 flex-wrap">
          {Object.entries(STATUS_TOPICO).map(([id, s]) => (
            <button
              key={id}
              onClick={() => setStatusTopico(doEdital.id, id)}
              title={id === 'concluido' ? `Concluir agenda revisões em ${INTERVALOS_REVISAO.join(', ')} dias` : undefined}
              className={cx('text-[11px] font-semibold px-2.5 py-1 rounded-full border transition', doEdital.status === id ? '' : 'border-border text-muted hover:text-text')}
              style={doEdital.status === id ? { color: s.cor, borderColor: s.cor } : undefined}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2 flex-wrap">
        {contandoEste ? (
          <Link to="/estudos/cronometro"><Botao tamanho="sm" variante="secundario">◷ {rodando ? 'Cronômetro contando' : 'Cronômetro pausado'} · finalizar lá</Botao></Link>
        ) : (
          <Botao tamanho="sm" variante="secundario" disabled={contandoOutro} onClick={cronometrar} title={contandoOutro ? 'O cronômetro está contando outra matéria' : 'Registrar o tempo desta leitura'}>
            ◷ Cronometrar a leitura
          </Botao>
        )}
        {doEdital ? (
          <Link to={`/estudos/conteudo/${doEdital.id}`}><Botao tamanho="sm" variante="secundario">✦ Sala do tópico</Botao></Link>
        ) : (
          <Link to="/estudos/edital"><Botao tamanho="sm" variante="secundario">☰ Importar tópicos da Teoria no edital</Botao></Link>
        )}
      </div>
    </Card>
  )
}

function Topico() {
  const id = useParams()['*']
  const navigate = useNavigate()
  const [estado, setEstado] = useState({ topico: null, erro: null })
  const [lidos, marcarLido] = useLidos()
  const { responderItemProva, iniciarTopico } = useEstudosStore()
  const alvo = useMemo(
    () => (estado.topico ? { disciplina: estado.topico.disciplina, teoria: [{ id: estado.topico.id, titulo: estado.topico.titulo }], assunto: estado.topico.titulo } : null),
    [estado.topico]
  )
  const vinculo = useVinculoEdital(alvo)
  // Itens citados em vários tópicos de teoria: aqui, o tópico aberto vem primeiro (é nele que a resposta conta)
  const questoes = useMemo(
    () =>
      (estado.topico?.questoes || []).map((q) => ({
        ...q,
        teoria: [{ id: estado.topico.id, titulo: estado.topico.titulo }, ...(q.teoria || []).filter((t) => t.id !== estado.topico.id)],
      })),
    [estado.topico]
  )
  // Ler a teoria põe o tópico do edital em "estudando"
  const alternar = (topicoId, lido) => {
    marcarLido(topicoId, lido)
    if (lido && vinculo.topico) iniciarTopico(vinculo.topico.id)
  }

  useEffect(() => {
    setEstado({ topico: null, erro: null })
    window.scrollTo({ top: 0 })
    banco('teoria-topico', { id })
      .then(({ topico }) => setEstado({ topico, erro: null }))
      .catch((e) => setEstado({ topico: null, erro: e.message }))
  }, [id])

  const { topico, erro } = estado
  if (erro) return <Vazio titulo="Tópico não encontrado" texto={erro} acao={<Link to="/estudos/teoria"><Botao>Voltar à teoria</Botao></Link>} />
  if (!topico) return <Card className="p-8"><Carregando texto="Abrindo o tópico…" /></Card>
  const lido = lidos.has(topico.id)
  const { md: textoLimpo, perguntas } = separarPerguntas(topico.conteudo)
  const texto = linkarLeis(textoLimpo, leiPrincipal(textoLimpo))
  const leis = leisCitadas(texto)

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-1.5 text-xs text-muted flex-wrap mb-2">
        <Link to="/estudos/teoria" className="hover:text-text">Teoria</Link>
        <span>›</span>
        <span>{topico.disciplina}</span>
        <span>›</span>
        <span>{topico.secao}</span>
      </div>
      <h1 className="font-inter text-2xl sm:text-3xl font-bold leading-tight mb-5">{topico.titulo}</h1>
      <NoEdital topico={topico} vinculo={vinculo} />

      <Card className="p-6 sm:p-8">
        <Markdown className="text-[15px]">{texto}</Markdown>
        {leis.length > 0 && (
          <div className="mt-6 pt-4 border-t border-border flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold mr-1">Ler na lei:</span>
            {leis.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="px-2.5 py-1 rounded-full border border-border text-accent hover:border-accent">
                {l.rotulo} ↗
              </a>
            ))}
          </div>
        )}
      </Card>

      {perguntas.length > 0 && (
        <>
          <h2 className="font-inter text-xl font-bold mt-8 mb-1">Teste rápido</h2>
          <p className="text-sm text-muted mb-4">Perguntas curtas sobre este texto, escritas para fixar. Não contam nas estatísticas.</p>
          <div className="flex flex-col gap-4">
            {perguntas.map((q, k) => (
              <Card key={k} className="p-5 sm:p-6">
                <PerguntaRapida q={q} n={k + 1} />
              </Card>
            ))}
          </div>
        </>
      )}

      <h2 className="font-inter text-xl font-bold mt-8 mb-1">Como caiu em concurso</h2>
      {topico.questoes.length ? (
        <>
          <p className="text-sm text-muted mb-4">
            {topico.questoes.length === 1 ? 'Item real' : 'Itens reais'} de prova anterior, com o texto do caderno oficial e o gabarito definitivo. Responda antes de ver o comentário: a resposta conta nas suas estatísticas e, se errar, o item entra na revisão de erros.
          </p>
          <div className="flex flex-col gap-4">
            {questoes.map((q) => (
              <Card key={q.id} className="p-5 sm:p-6">
                <ItemProvaAvulso
                  item={q}
                  onResponder={(r) => responderItemProva(q, r, 'teoria')}
                  acoes={(r) => <AcoesDoItem item={q} resposta={r} mostrarTeoria={false} />}
                />
              </Card>
            ))}
          </div>
          <p className="text-[11px] text-muted mt-3">{topico.questoes[0].prova?.direitos}</p>
        </>
      ) : (
        <p className="text-sm text-muted">
          Ainda não há item de prova anterior cadastrado para este tema. Os itens são adicionados conforme novas provas oficiais entram em Provas anteriores.
        </p>
      )}

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mt-8 pt-5 border-t border-border">
        <Botao variante={lido ? 'secundario' : 'sucesso'} onClick={() => alternar(topico.id, !lido)}>
          {lido ? '✓ Lido (desmarcar)' : '✓ Marcar como lido'}
        </Botao>
        <div className="flex gap-2">
          <Botao variante="secundario" disabled={!topico.anterior} onClick={() => navigate(`/estudos/teoria/${topico.anterior.id}`)} title={topico.anterior?.titulo}>
            ← Anterior
          </Botao>
          <Botao
            disabled={!topico.proximo}
            onClick={() => {
              alternar(topico.id, true)
              navigate(`/estudos/teoria/${topico.proximo.id}`)
            }}
            title={topico.proximo?.titulo}
          >
            Próximo →
          </Botao>
        </div>
      </div>
      {topico.proximo && <p className="text-[11px] text-muted mt-2 text-right">a seguir: {topico.proximo.titulo}</p>}
    </div>
  )
}

export default function Teoria() {
  return (
    <Routes>
      <Route index element={<Indice />} />
      <Route path="*" element={<Topico />} />
    </Routes>
  )
}

/** Pergunta curta escrita junto com a teoria (bloco ```pergunta): confere na hora, sem contar nas estatísticas */
function PerguntaRapida({ q, n }) {
  const [esc, setEsc] = useState(null)
  const respondeu = esc != null
  return (
    <div>
      <div className="text-xs text-muted mb-1">Pergunta {n}</div>
      <Markdown className="text-[15px] font-semibold">{q.enunciado}</Markdown>
      <div className="flex flex-col gap-2 mt-3">
        {q.opcoes.map((o) => {
          const cor = respondeu ? (o.valor === q.correta ? 'border-success text-success' : o.valor === esc ? 'border-error text-error' : 'border-border') : 'border-border hover:border-accent'
          return (
            <button key={o.valor} type="button" disabled={respondeu} onClick={() => setEsc(o.valor)} className={cx('text-left rounded-lg border px-3 py-2 text-sm', cor)}>
              <b className="mr-2">{'ABCDEF'[o.valor]})</b>
              {o.texto}
            </button>
          )
        })}
      </div>
      {respondeu && (
        <div className="mt-3 text-sm">
          <b className={esc === q.correta ? 'text-success' : 'text-error'}>{esc === q.correta ? 'Isso!' : `Não: a resposta é ${'ABCDEF'[q.correta]}.`}</b>
          {q.explicacao && <Markdown className="mt-1 text-sm">{q.explicacao}</Markdown>}
        </div>
      )}
    </div>
  )
}
