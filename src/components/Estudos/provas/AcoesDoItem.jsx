import { Link } from 'react-router-dom'
import { diaKey, useEstudosStore } from '../../../store/estudosStore'
import { cardDeItem, notaDeErro, useVinculoEdital } from '../integracao'
import { cx } from '../ui'

const botao = 'text-xs border border-border rounded-lg px-2.5 py-1 transition hover:border-accent hover:text-accent disabled:opacity-60 disabled:hover:border-border disabled:hover:text-current'

/**
 * Atalhos de um item de prova já corrigido, ligando-o ao resto da plataforma:
 * caderno de erros, flashcard, teoria do assunto e sala de estudo do tópico do edital.
 */
export function AcoesDoItem({ item, resposta, prova, mostrarTeoria = true, className }) {
  const { concurso, disciplina, topico } = useVinculoEdital(item)
  const add = useEstudosStore((s) => s.add)
  const naNota = useEstudosStore((s) => s.notas.some((n) => n.itemProvaId === item.id && n.concursoId === s.concursoAtivoId))
  const noCard = useEstudosStore((s) => s.flashcards.some((f) => f.itemProvaId === item.id && f.concursoId === s.concursoAtivoId))
  const naFila = useEstudosStore((s) => s.itensRevisao.find((x) => x.id === item.id))
  const errou = resposta != null && item.gabarito !== 'X' && resposta !== item.gabarito

  const comum = { disciplinaId: disciplina?.id || null, topicoId: topico?.id || null }

  return (
    <div className={cx('flex flex-wrap items-center gap-1.5', className)}>
      {concurso && (
        <>
          <button
            className={botao}
            disabled={naNota}
            onClick={() => add('notas', { ...notaDeErro(item, resposta, prova), ...comum, fixada: false, atualizadoEm: new Date().toISOString() })}
            title={naNota ? 'Já está no caderno' : 'Guardar o item, sua resposta e o comentário no caderno de erros'}
          >
            {naNota ? '✓ No caderno' : errou ? '✎ Caderno de erros' : '✎ Caderno'}
          </button>
          <button
            className={botao}
            disabled={noCard}
            onClick={() => add('flashcards', { ...cardDeItem(item), ...comum, caixa: 1, proximaRevisao: diaKey() })}
            title={noCard ? 'Flashcard já criado' : 'Criar um flashcard com o enunciado na frente e o gabarito comentado no verso'}
          >
            {noCard ? '✓ Flashcard' : '▣ Flashcard'}
          </button>
        </>
      )}
      {mostrarTeoria &&
        (item.teoria || []).map((t) => (
          <Link key={t.id} to={`/estudos/teoria/${t.id}`} className={botao} title="Ler a teoria deste assunto">
            ❖ Teoria: {t.titulo}
          </Link>
        ))}
      {topico && (
        <Link to={`/estudos/conteudo/${topico.id}`} className={botao} title={`Sala de estudo do tópico "${topico.nome}" no edital de ${concurso.nome}`}>
          ✦ Sala do tópico
          {!(item.teoria || []).some((t) => t.titulo === topico.nome) && `: ${topico.nome.length > 36 ? `${topico.nome.slice(0, 34)}…` : topico.nome}`}
        </Link>
      )}
      {naFila && !naFila.dominado && (
        <span className="text-[11px] text-muted" title="Fila de revisão de erros">
          ⟲ na fila de erros · volta {naFila.proximaRevisao <= diaKey() ? 'hoje' : `em ${new Date(`${naFila.proximaRevisao}T12:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`}
        </span>
      )}
    </div>
  )
}
