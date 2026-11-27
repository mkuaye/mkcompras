import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { banco } from '../banco'
import Markdown from '../Markdown'
import { ItemProvaAvulso } from '../provas/ItemProva'
import { Abas, Barra, Botao, Card, CardTitulo, PageHeader, Vazio } from '../ui'
import { Carregando } from '../sala/comum'

const CHAVE_LIDOS = 'mk_teoria_lidos'
const CHAVE_MATERIA = 'mk_teoria_materia'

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

/** Tópicos marcados como lidos (ficam neste navegador) */
function useLidos() {
  const [lidos, setLidos] = useState(() => new Set(lerLocal(CHAVE_LIDOS, [])))
  const alternar = useCallback((id, lido) => {
    setLidos((atual) => {
      const novo = new Set(atual)
      if (lido) novo.add(id)
      else novo.delete(id)
      gravarLocal(CHAVE_LIDOS, [...novo])
      return novo
    })
  }, [])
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
  const { disciplinas, erro } = useIndice()
  const [lidos] = useLidos()
  const [materia, setMateria] = useState(() => lerLocal(CHAVE_MATERIA, null))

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

function Topico() {
  const id = useParams()['*']
  const navigate = useNavigate()
  const [estado, setEstado] = useState({ topico: null, erro: null })
  const [lidos, alternar] = useLidos()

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

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-1.5 text-xs text-muted flex-wrap mb-2">
        <Link to="/estudos/teoria" className="hover:text-text">Teoria</Link>
        <span>›</span>
        <span>{topico.disciplina}</span>
        <span>›</span>
        <span>{topico.secao}</span>
      </div>
      <h1 className="font-syne text-2xl sm:text-3xl font-black leading-tight mb-5">{topico.titulo}</h1>

      <Card className="p-6 sm:p-8">
        <Markdown className="text-[15px]">{topico.conteudo}</Markdown>
      </Card>

      <h2 className="font-syne text-xl font-black mt-8 mb-1">Como caiu em concurso</h2>
      {topico.questoes.length ? (
        <>
          <p className="text-sm text-muted mb-4">
            {topico.questoes.length === 1 ? 'Item real' : 'Itens reais'} de prova anterior, com o texto do caderno oficial e o gabarito definitivo. Responda antes de ver o comentário.
          </p>
          <div className="flex flex-col gap-4">
            {topico.questoes.map((q) => (
              <Card key={q.id} className="p-5 sm:p-6">
                <ItemProvaAvulso item={q} />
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
