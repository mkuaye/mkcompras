import { useEffect, useMemo, useState } from 'react'
import { useEstudosStore, pct, corDesempenho } from '../../../store/estudosStore'
import { banco, estiloPadrao, exercicioDoBanco, ocultarQuestao } from '../banco'
import Markdown from '../Markdown'
import { Abas, Badge, Botao, Card, Select, Vazio, confirmar, cx } from '../ui'
import { ModalNovoFlashcard, salvarNoCaderno } from './comum'

const LETRAS = 'ABCDE'
const DIFS = { facil: { label: 'Fácil', cor: 'var(--success)' }, media: { label: 'Média', cor: '#fbbf24' }, dificil: { label: 'Difícil', cor: 'var(--error)' } }

function Questao({ q, numero, topico, onAviso, onNovoCard }) {
  const { responderExercicio, update, add, remove } = useEstudosStore()
  const respondida = q.resposta != null
  const certoErrado = q.estilo === 'certo_errado'

  const paraCaderno = () => {
    salvarNoCaderno(add, topico, {
      tipo: 'erro',
      titulo: q.enunciado,
      conteudo: `${q.enunciado}\n\n${q.alternativas.map((a, i) => `${certoErrado ? '' : `${LETRAS[i]}) `}${a}`).join('\n')}\n\nMinha resposta: ${q.alternativas[q.resposta]}\nGabarito: ${q.alternativas[q.correta]}\n\n${q.explicacao}`,
    })
    update('exercicios', q.id, { noCaderno: true })
    onAviso('Questão salva no caderno de erros.')
  }

  return (
    <Card className={cx('p-5 sm:p-6', respondida && (q.acertou ? 'border-success' : 'border-error'))}>
      <div className="flex items-center gap-2 mb-3 text-xs text-muted">
        <span className="font-bold text-text">Questão {numero}</span>
        {q.dificuldade && DIFS[q.dificuldade] && <Badge cor={DIFS[q.dificuldade].cor}>{DIFS[q.dificuldade].label}</Badge>}
        {respondida && <Badge cor={q.acertou ? 'var(--success)' : 'var(--error)'}>{q.acertou ? '✓ acertou' : '✕ errou'}</Badge>}
        <button className="ml-auto hover:text-error" onClick={() => confirmar('Excluir esta questão?') && remove('exercicios', q.id)} aria-label="Excluir questão">✕</button>
      </div>
      <p className="text-[15px] leading-relaxed whitespace-pre-wrap mb-4">{q.enunciado}</p>

      <div className={cx('gap-2', certoErrado ? 'grid grid-cols-2' : 'flex flex-col')}>
        {q.alternativas.map((alt, i) => {
          const correta = i === q.correta
          const escolhida = i === q.resposta
          return (
            <button
              key={i}
              disabled={respondida}
              onClick={() => responderExercicio(q.id, i)}
              className={cx(
                'text-left text-sm border rounded-xl px-4 py-2.5 transition flex gap-3 items-start',
                !respondida && 'border-border hover:border-accent hover:bg-bg',
                respondida && correta && 'border-success bg-bg text-success font-semibold',
                respondida && escolhida && !correta && 'border-error text-error line-through',
                respondida && !correta && !escolhida && 'border-border opacity-60'
              )}
            >
              {!certoErrado && <span className="font-bold w-4 flex-shrink-0">{LETRAS[i]}</span>}
              <span className={cx(certoErrado && 'w-full text-center font-semibold')}>{alt}</span>
            </button>
          )
        })}
      </div>

      {respondida && (
        <div className="mt-4 pt-4 border-t border-border flex flex-col gap-3">
          <div className="text-xs font-semibold uppercase tracking-widest text-muted">Comentário</div>
          <Markdown className="text-sm">{q.explicacao}</Markdown>
          <div className="flex gap-2 flex-wrap">
            {!q.acertou && !q.noCaderno && <Botao tamanho="sm" variante="perigo" onClick={paraCaderno}>✎ Caderno de erros</Botao>}
            {q.noCaderno && <span className="text-xs text-muted self-center">✓ no caderno de erros</span>}
            <Botao tamanho="sm" variante="secundario" onClick={() => onNovoCard({ frente: q.enunciado, verso: `${q.alternativas[q.correta]}\n\n${q.explicacao}` })}>▣ Virar flashcard</Botao>
            <Botao tamanho="sm" variante="fantasma" onClick={() => update('exercicios', q.id, { resposta: null, acertou: null })}>↻ Refazer</Botao>
            {q.bancoId && (
              <Botao
                tamanho="sm"
                variante="fantasma"
                className="hover:!text-error ml-auto"
                title="Esconde a questão neste navegador: ela não volta nas salas nem nos simulados"
                onClick={() => {
                  if (!confirmar('Esta questão tem erro (gabarito ou explicação)? Ela será escondida e não aparecerá mais para você.')) return
                  ocultarQuestao(q.bancoId)
                  remove('exercicios', q.id)
                  onAviso('Questão escondida. Para corrigi-la de vez, edite o arquivo em data/questoes.')
                }}
              >
                ⚑ Tem erro
              </Botao>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}

export default function AbaQuestoes({ topico, ctx, concurso, exercicios }) {
  const { addMuitos } = useEstudosStore()
  const iniciarTopico = useEstudosStore((s) => s.iniciarTopico)
  const [qtd, setQtd] = useState(10)
  const [estilo, setEstilo] = useState(estiloPadrao(concurso?.banca))
  const [erro, setErro] = useState(null)
  const [filtro, setFiltro] = useState('todas')
  const [aviso, setAviso] = useState(null)
  const [novoCard, setNovoCard] = useState(null)
  const [disponiveis, setDisponiveis] = useState(null) // questões no banco que você ainda não tem
  const [puxando, setPuxando] = useState(false)
  const idsBanco = exercicios.map((e) => e.bancoId).filter(Boolean)
  const chaveIds = idsBanco.join(',')

  // Quantas questões do banco servem para este tópico
  useEffect(() => {
    const ctl = new AbortController()
    setErro(null)
    banco('contar', { disciplina: ctx.disciplina, caminho: ctx.caminho, estilo, excluir: idsBanco }, ctl.signal)
      .then((r) => setDisponiveis(r.total ?? null))
      .catch((e) => {
        if (e.name === 'AbortError') return
        setDisponiveis(null)
        setErro(e.message)
      })
    return () => ctl.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estilo, chaveIds, ctx.disciplina, ctx.caminho.join('›')])

  const puxarDoBanco = async () => {
    setErro(null)
    setPuxando(true)
    try {
      const { questoes } = await banco('buscar', { disciplina: ctx.disciplina, caminho: ctx.caminho, estilo, excluir: idsBanco, quantidade: qtd })
      if (!questoes.length) throw new Error('Não há mais questões deste tópico no banco neste formato.')
      addMuitos('exercicios', questoes.map((q) => exercicioDoBanco(q, topico)))
      iniciarTopico(topico.id)
      setFiltro('pendentes')
    } catch (e) {
      setErro(e.message)
    } finally {
      setPuxando(false)
    }
  }
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 2500)
    return () => clearTimeout(t)
  }, [aviso])

  const respondidas = exercicios.filter((e) => e.resposta != null)
  const acertos = respondidas.filter((e) => e.acertou).length
  const p = pct(acertos, respondidas.length)
  const numeradas = exercicios.map((q, i) => ({ q, n: i + 1 }))
  // A lista do filtro só é recalculada ao trocar de filtro ou gerar questões, para a questão
  // recém-respondida continuar na tela com o comentário
  const idsFiltro = useMemo(
    () =>
      new Set(
        exercicios
          .filter((q) =>
            filtro === 'pendentes' ? q.resposta == null : filtro === 'erradas' ? q.resposta != null && !q.acertou : filtro === 'certas' ? q.acertou : true
          )
          .map((q) => q.id)
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filtro, exercicios.length, topico.id]
  )
  const visiveis = numeradas.filter(({ q }) => idsFiltro.has(q.id))

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-muted">Quantidade</span>
            <Select value={qtd} onChange={(e) => setQtd(Number(e.target.value))} className="!w-auto">
              {[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n} questões</option>)}
            </Select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-muted">Formato</span>
            <Select value={estilo} onChange={(e) => setEstilo(e.target.value)} className="!w-auto">
              <option value="multipla">Múltipla escolha (A–E)</option>
              <option value="certo_errado">Certo ou errado</option>
            </Select>
          </label>
          <Botao onClick={puxarDoBanco} disabled={puxando || !disponiveis}>
            📚 {puxando ? 'Buscando…' : `Puxar ${Math.min(qtd, disponiveis || qtd)} questões`}
          </Botao>
        </div>
        {disponiveis !== null && (
          <p className="text-xs text-muted -mt-1">
            {disponiveis > 0
              ? `${disponiveis} questões deste tópico no banco que você ainda não fez.`
              : exercicios.length
                ? 'Você já puxou todas as questões deste tópico neste formato. Troque o formato ou use "Refazer" nas questões abaixo.'
                : 'O banco não tem questões deste tópico neste formato. Troque o formato ou confira se o nome da disciplina no edital é parecido com o do banco (veja em Banco de questões).'}
          </p>
        )}
        {erro && <p className="text-sm text-error">{erro}</p>}
        {respondidas.length > 0 && (
          <div className="flex items-center gap-4 text-sm pt-3 border-t border-border">
            <span className="font-inter text-2xl font-bold" style={{ color: corDesempenho(p) }}>{p}%</span>
            <span className="text-muted">
              {acertos} de {respondidas.length} respondidas · {exercicios.length - respondidas.length} pendentes. Cada resposta entra nas suas estatísticas de questões.
            </span>
          </div>
        )}
      </Card>

      {exercicios.length === 0 ? (
        <Vazio titulo="Nenhuma questão ainda" texto="Puxe questões do banco para resolver. Cada uma tem gabarito comentado." />
      ) : (
        <>
          <Abas
            valor={filtro}
            onChange={setFiltro}
            abas={[
              { id: 'todas', label: 'Todas', contador: exercicios.length },
              { id: 'pendentes', label: 'Pendentes', contador: exercicios.length - respondidas.length },
              { id: 'erradas', label: 'Erradas', contador: respondidas.length - acertos },
              { id: 'certas', label: 'Certas', contador: acertos },
            ]}
          />
          {visiveis.length === 0 ? (
            <p className="text-sm text-muted">Nenhuma questão neste filtro.</p>
          ) : (
            visiveis.map(({ q, n }) => <Questao key={q.id} q={q} numero={n} topico={topico} onAviso={setAviso} onNovoCard={setNovoCard} />)
          )}
        </>
      )}

      {novoCard && <ModalNovoFlashcard inicial={novoCard} topico={topico} onFechar={() => setNovoCard(null)} />}
      {aviso && <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-surface border border-success text-success text-sm rounded-xl px-4 py-2 shadow-2xl">{aviso}</div>}
    </div>
  )
}
