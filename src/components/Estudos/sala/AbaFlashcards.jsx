import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useEstudosStore, diaKey, formatDia, INTERVALOS_LEITNER } from '../../../store/estudosStore'
import { Botao, Card, CardTitulo, Vazio, confirmar } from '../ui'
import { ModalNovoFlashcard } from './comum'

export default function AbaFlashcards({ topico, flashcards }) {
  const { remove } = useEstudosStore()
  const [novoCard, setNovoCard] = useState(null)
  const hoje = diaKey()
  const vencidos = flashcards.filter((f) => (f.proximaRevisao || hoje) <= hoje).length

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <Botao onClick={() => setNovoCard({ frente: '', verso: '' })}>+ Novo cartão</Botao>
          {flashcards.length > 0 && (
            <Link to="/estudos/flashcards" className="ml-auto text-xs text-accent self-center">
              {vencidos ? `${vencidos} para revisar hoje →` : 'Revisar na página de flashcards →'}
            </Link>
          )}
        </div>
        <p className="text-xs text-muted">
          Os cartões entram na revisão espaçada (Leitner) junto com os demais: aparecem hoje e voltam em {INTERVALOS_LEITNER.slice(1).join(', ')} dias conforme você acerta.
        </p>
      </Card>

      {flashcards.length === 0 ? (
        <Vazio titulo="Nenhum flashcard neste tópico" texto="Crie um cartão aqui, transforme uma questão em flashcard depois de respondê-la ou selecione um trecho da aula." />
      ) : (
        <Card className="p-5">
          <CardTitulo>{flashcards.length} cartões deste tópico</CardTitulo>
          {[...flashcards].reverse().map((c) => (
            <div key={c.id} className="group flex gap-3 py-3 border-t border-border first:border-t-0">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold">{c.frente}</div>
                <div className="text-xs text-muted mt-0.5 line-clamp-3 whitespace-pre-wrap">{c.verso}</div>
              </div>
              <div className="text-right text-[11px] text-muted flex-shrink-0">
                <div>caixa {c.caixa || 1}</div>
                <div className={(c.proximaRevisao || hoje) <= hoje ? 'text-accent' : ''}>{(c.proximaRevisao || hoje) <= hoje ? 'para hoje' : formatDia(c.proximaRevisao)}</div>
              </div>
              <button className="text-xs text-muted hover:text-error sm:opacity-0 group-hover:opacity-100" onClick={() => confirmar('Excluir cartão?') && remove('flashcards', c.id)} aria-label="Excluir">✕</button>
            </div>
          ))}
        </Card>
      )}

      {novoCard && <ModalNovoFlashcard inicial={novoCard} topico={topico} onFechar={() => setNovoCard(null)} />}
    </div>
  )
}
