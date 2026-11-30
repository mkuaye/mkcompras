import { useRef, useState } from 'react'
import Markdown from '../Markdown'
import { Badge, cx } from '../ui'

const LETRAS = 'ABCDEF'

/**
 * "Cebraspe · Polícia Federal (PF) 2021 · Agente de Polícia Federal · item 29"
 * "FGV · Receita Federal do Brasil (RFB) 2023 · Auditor-Fiscal… · Prova 2 · questão 26"
 * (`parte` distingue cadernos do mesmo cargo, que repetem a numeração)
 */
export const rotuloFonte = (prova, numero) =>
  [
    prova?.banca,
    [prova?.orgao, prova?.ano].filter(Boolean).join(' '),
    prova?.cargo,
    prova?.parte,
    numero != null ? `${prova?.estilo && prova.estilo !== 'certo_errado' ? 'questão' : 'item'} ${numero}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

/** Opções de resposta de um item: C/E ou as letras das alternativas */
export const opcoesDoItem = (item) =>
  item.alternativas?.length ? item.alternativas.map((texto, i) => ({ valor: LETRAS[i], texto })) : [{ valor: 'C', texto: 'Certo' }, { valor: 'E', texto: 'Errado' }]

const nomeGabarito = (item, g) => {
  if (g === 'X') return 'Anulado'
  if (g === 'C' && !item.alternativas?.length) return 'Certo'
  if (g === 'E' && !item.alternativas?.length) return 'Errado'
  return g
}

/** Texto de apoio, situação hipotética e comando que antecedem um grupo de itens */
export function ApoioDoGrupo({ textoApoio, contexto, comando, recolherTexto = false }) {
  const [aberto, setAberto] = useState(!recolherTexto)
  if (!textoApoio && !contexto && !comando) return null
  return (
    <div className="flex flex-col gap-3">
      {textoApoio && (
        <div className="bg-bg border border-border rounded-xl px-4 py-3">
          {recolherTexto && (
            <button className="text-xs font-semibold text-accent" onClick={() => setAberto(!aberto)}>
              {aberto ? '▾ Esconder o texto de apoio' : '▸ Ler o texto de apoio'}
            </button>
          )}
          {aberto && <Markdown className="text-sm">{textoApoio}</Markdown>}
        </div>
      )}
      {contexto && <Markdown className="text-sm">{contexto}</Markdown>}
      {comando && <p className="text-sm text-muted italic">{comando}</p>}
    </div>
  )
}

/**
 * Item de prova real.
 * - resposta/onResponder: resposta marcada (C, E ou letra)
 * - revelado: mostra gabarito oficial, comentário e justificativa da banca
 * - fonte: mostra de qual concurso é o item
 */
export function ItemProva({ item, prova, resposta, onResponder, revelado, fonte = false, className }) {
  const opcoes = opcoesDoItem(item)
  const anulado = item.gabarito === 'X'
  const acertou = resposta != null && !anulado && resposta === item.gabarito
  const certoErrado = !item.alternativas?.length

  return (
    <div className={cx('flex flex-col gap-3', className)}>
      <div className="flex items-start gap-3">
        <span className="font-inter font-bold text-accent text-lg leading-6 w-9 flex-shrink-0 text-right">{item.numero}</span>
        <div className="flex-1 min-w-0">
          {fonte && <div className="text-[11px] uppercase tracking-widest text-muted font-semibold mb-1">{rotuloFonte(prova || item.prova, item.numero)}</div>}
          <Markdown className="text-[15px]">{item.enunciado}</Markdown>
          {item.observacao && <p className="text-xs text-muted italic mt-1">{item.observacao}</p>}
        </div>
      </div>

      <div className={cx('pl-12 gap-2', certoErrado ? 'grid grid-cols-2 max-w-sm' : 'flex flex-col')}>
        {opcoes.map((o) => {
          const marcada = resposta === o.valor
          const correta = revelado && !anulado && o.valor === item.gabarito
          return (
            <button
              key={o.valor}
              disabled={!onResponder}
              onClick={() => onResponder?.(marcada ? null : o.valor)}
              className={cx(
                'text-left text-sm border rounded-xl px-4 py-2 transition flex gap-3 items-start',
                onResponder && 'hover:border-accent',
                !revelado && marcada && 'border-accent bg-bg font-semibold text-accent',
                !revelado && !marcada && 'border-border',
                correta && 'border-success text-success font-semibold bg-bg',
                revelado && marcada && !correta && !anulado && 'border-error text-error line-through',
                revelado && !marcada && !correta && 'border-border opacity-60',
                revelado && anulado && marcada && 'border-accent'
              )}
            >
              {!certoErrado && <span className="font-bold w-4 flex-shrink-0">{o.valor}</span>}
              {/* Alternativas com código (SQL, R) chegam com quebras de linha e recuo: mostradas em fonte monoespaçada */}
              <span className={cx('min-w-0', certoErrado && 'w-full text-center font-semibold', /\n/.test(o.texto) && 'font-mono text-[13px] whitespace-pre-wrap break-words')}>{o.texto}</span>
            </button>
          )
        })}
      </div>

      {revelado && (
        <div className="ml-12 border-t border-border pt-3 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <Badge cor={anulado ? '#fbbf24' : 'var(--success)'}>Gabarito oficial: {nomeGabarito(item, item.gabarito)}</Badge>
            {anulado ? (
              <span className="text-muted">Item anulado pela banca: não conta pontos.</span>
            ) : resposta == null ? (
              <Badge>em branco</Badge>
            ) : (
              <Badge cor={acertou ? 'var(--success)' : 'var(--error)'}>{acertou ? '✓ você acertou' : `✕ você marcou ${nomeGabarito(item, resposta)}`}</Badge>
            )}
            {item.assunto && <span className="text-muted">{item.assunto}</span>}
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-muted mb-1">Comentário</div>
            <Markdown className="text-sm">{item.explicacao}</Markdown>
          </div>
          {item.justificativaBanca && (
            <div className="bg-bg border border-border rounded-xl px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-muted mb-1">Justificativa oficial da banca</div>
              <p className="text-sm">{item.justificativaBanca}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Item de prova para praticar sozinho (teoria, revisão de erros): mostra a correção ao responder.
 * - onResponder(r): chamado só na primeira resposta (responder de novo depois de ver o gabarito não conta)
 * - acoes(resposta): atalhos mostrados depois da correção
 */
export function ItemProvaAvulso({ item, onResponder, acoes, recolherTexto = true }) {
  const [resposta, setResposta] = useState(null)
  const [revelado, setRevelado] = useState(false)
  const contou = useRef(false)
  return (
    <div className="flex flex-col gap-4">
      <ApoioDoGrupo textoApoio={item.textoApoio} contexto={item.contexto} comando={item.comando} recolherTexto={recolherTexto} />
      <ItemProva
        item={item}
        fonte
        resposta={resposta}
        revelado={revelado}
        onResponder={
          revelado
            ? null
            : (r) => {
                setResposta(r)
                if (!r) return
                setRevelado(true)
                if (!contou.current) {
                  contou.current = true
                  onResponder?.(r)
                }
              }
        }
      />
      {revelado && acoes && <div className="ml-12">{acoes(resposta)}</div>}
      {revelado ? (
        <button className="ml-12 text-xs text-muted hover:text-text self-start" onClick={() => { setResposta(null); setRevelado(false) }}>
          ↻ Responder de novo
        </button>
      ) : (
        <button className="ml-12 text-xs text-muted hover:text-text self-start" onClick={() => setRevelado(true)}>
          Ver gabarito sem responder
        </button>
      )}
    </div>
  )
}
