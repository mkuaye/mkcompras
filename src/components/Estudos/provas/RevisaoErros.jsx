import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { INTERVALOS_ERROS, formatDia, useEstudosStore } from '../../../store/estudosStore'
import { banco } from '../banco'
import { useFilaErros } from '../integracao'
import { Carregando } from '../sala/comum'
import { Abas, Badge, Botao, Card, PageHeader, Select, Vazio } from '../ui'
import { AcoesDoItem } from './AcoesDoItem'
import { ItemProvaAvulso } from './ItemProva'

const LOTE = 20

/**
 * Revisão espaçada dos itens de prova errados (nas provas anteriores, na teoria ou aqui mesmo).
 * Cada lote é fixado ao abrir: responder um item não o tira da tela, só move a fila.
 */
export default function RevisaoErros() {
  const fila = useFilaErros()
  const responderItemProva = useEstudosStore((s) => s.responderItemProva)
  const removerDaFila = useEstudosStore((s) => s.removerDaFila)
  const [params, setParams] = useSearchParams()
  const itemUnico = params.get('item')
  const [aba, setAba] = useState(itemUnico ? 'item' : 'hoje')
  const [materia, setMateria] = useState('')
  const [rodada, setRodada] = useState(0)
  const [lote, setLote] = useState({ ids: [], restantes: 0 })
  const [itens, setItens] = useState(null)
  const [erro, setErro] = useState(null)

  const listaDaAba = (a) => (a === 'hoje' ? fila.hoje : a === 'fila' ? fila.ativos : a === 'dominados' ? fila.dominados : [])
  const materias = useMemo(() => [...new Set(listaDaAba(aba).map((x) => x.disciplina))].sort(), [aba, fila]) // eslint-disable-line react-hooks/exhaustive-deps
  const porId = useMemo(() => Object.fromEntries([...fila.ativos, ...fila.dominados].map((x) => [x.id, x])), [fila])

  // Monta o lote quando muda a aba, a matéria ou o usuário pede o próximo
  useEffect(() => {
    const candidatos =
      aba === 'item'
        ? [{ id: itemUnico }]
        : listaDaAba(aba)
            .filter((x) => !materia || x.disciplina === materia)
            .sort((a, b) => (a.proximaRevisao || '').localeCompare(b.proximaRevisao || '') || a.id.localeCompare(b.id))
    const ids = candidatos.slice(0, LOTE).map((x) => x.id)
    setLote({ ids, restantes: Math.max(0, candidatos.length - LOTE) })
    setItens(null)
    setErro(null)
    if (!ids.length) return setItens([])
    banco('prova-itens', { ids })
      .then(({ itens: lista }) => setItens(lista))
      .catch((e) => setErro(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aba, materia, rodada, itemUnico])

  const trocarAba = (a) => {
    if (itemUnico) setParams({})
    setAba(a)
    setMateria('')
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        titulo="Revisão de erros"
        descricao={`Itens reais que você errou nas provas anteriores e na teoria. Cada acerto empurra o item para mais longe (${INTERVALOS_ERROS.join(', ')} dias); um erro o traz de volta para amanhã. Acertando na última etapa, ele sai da fila.`}
        acoes={<Link to="/estudos/provas"><Botao variante="secundario">← Provas</Botao></Link>}
      />

      <Abas
        valor={aba}
        onChange={trocarAba}
        abas={[
          ...(itemUnico ? [{ id: 'item', label: 'Item do caderno' }] : []),
          { id: 'hoje', label: 'Para hoje', contador: fila.hoje.length },
          { id: 'fila', label: 'Toda a fila', contador: fila.ativos.length },
          { id: 'dominados', label: 'Dominados', contador: fila.dominados.length },
        ]}
      />

      {aba !== 'item' && materias.length > 1 && (
        <div className="flex items-center gap-2 mb-4 text-sm">
          <span className="text-muted">Matéria</span>
          <Select value={materia} onChange={(e) => setMateria(e.target.value)} className="!w-auto !py-1.5 !text-xs">
            <option value="">Todas</option>
            {materias.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </Select>
        </div>
      )}

      {erro ? (
        <Card className="p-5 text-sm text-error">{erro}</Card>
      ) : !itens ? (
        <Card className="p-5"><Carregando texto="Separando os itens…" /></Card>
      ) : !itens.length ? (
        <Vazio
          titulo={aba === 'hoje' ? 'Nada para revisar hoje' : aba === 'dominados' ? 'Nenhum item dominado ainda' : 'A fila está vazia'}
          texto={
            fila.ativos.length && aba === 'hoje'
              ? `Há ${fila.ativos.length} item(ns) na fila, para os próximos dias. Se quiser adiantar, abra "Toda a fila".`
              : 'Os itens que você errar nas provas anteriores e nas questões da teoria aparecem aqui automaticamente.'
          }
          acao={<Link to="/estudos/provas"><Botao>Fazer uma prova</Botao></Link>}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {itens.map((item) => {
            const info = porId[item.id]
            return (
              <Card key={item.id} className="p-5 sm:p-6 flex flex-col gap-3">
                {info && (
                  <div className="flex items-center gap-2 flex-wrap text-[11px] text-muted">
                    {info.dominado ? <Badge cor="var(--success)">dominado</Badge> : <Badge cor="var(--accent2)">etapa {info.caixa} de {INTERVALOS_ERROS.length}</Badge>}
                    <span>errou {info.erros}× · acertou {info.acertos}×</span>
                    {!info.dominado && info.proximaRevisao && <span>· revisão prevista para {formatDia(info.proximaRevisao)}</span>}
                    <button className="ml-auto hover:text-error" onClick={() => removerDaFila(item.id)} title="Tirar este item da fila de erros">
                      tirar da fila
                    </button>
                  </div>
                )}
                <ItemProvaAvulso
                  item={item}
                  recolherTexto={false}
                  onResponder={(r) => responderItemProva(item, r, 'erros')}
                  acoes={(resposta) => <AcoesDoItem item={item} resposta={resposta} />}
                />
              </Card>
            )
          })}
          {aba !== 'item' && (
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <p className="text-xs text-muted">
                {lote.restantes ? `Mais ${lote.restantes} item(ns) neste filtro.` : 'Fim deste lote.'} Os itens respondidos já mudaram de etapa.
              </p>
              <Botao variante="secundario" onClick={() => { setRodada((r) => r + 1); window.scrollTo({ top: 0 }) }}>
                {lote.restantes ? 'Próximo lote →' : '↻ Atualizar'}
              </Botao>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
