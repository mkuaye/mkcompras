import { useEffect, useState } from 'react'
import { useEstudosStore, diaKey } from '../../../store/estudosStore'
import { Botao, Campo, Modal, Textarea } from '../ui'

/** Cria um flashcard do tópico (usado a partir de trechos da aula e de questões) */
export function ModalNovoFlashcard({ inicial, topico, onFechar }) {
  const { add } = useEstudosStore()
  const [f, setF] = useState({ frente: '', verso: '', ...inicial })
  if (!inicial) return null
  return (
    <Modal aberto onFechar={onFechar} titulo="Novo flashcard">
      <div className="flex flex-col gap-3">
        <Campo label="Frente (pergunta)">
          <Textarea autoFocus rows={3} value={f.frente} onChange={(e) => setF({ ...f, frente: e.target.value })} placeholder="Ex.: Qual o prazo do mandado de segurança?" />
        </Campo>
        <Campo label="Verso (resposta)">
          <Textarea rows={4} value={f.verso} onChange={(e) => setF({ ...f, verso: e.target.value })} />
        </Campo>
        <div className="flex justify-end gap-2">
          <Botao variante="secundario" onClick={onFechar}>Cancelar</Botao>
          <Botao
            disabled={!f.frente.trim() || !f.verso.trim()}
            onClick={() => {
              add('flashcards', { disciplinaId: topico.disciplinaId, topicoId: topico.id, frente: f.frente.trim(), verso: f.verso.trim(), caixa: 1, proximaRevisao: diaKey(), origem: 'sala' })
              onFechar()
            }}
          >
            Criar cartão
          </Botao>
        </div>
      </div>
    </Modal>
  )
}

/** Salva um trecho no caderno, vinculado ao tópico */
export function salvarNoCaderno(add, topico, { tipo = 'resumo', titulo, conteudo }) {
  const limpo = (titulo || conteudo || '').replace(/\s+/g, ' ').trim()
  return add('notas', {
    tipo,
    titulo: limpo.length > 70 ? `${limpo.slice(0, 67)}…` : limpo || 'Trecho',
    conteudo: conteudo || '',
    disciplinaId: topico.disciplinaId,
    topicoId: topico.id,
    tags: '',
    fixada: false,
    atualizadoEm: new Date().toISOString(),
  })
}

/** Barra flutuante que aparece ao selecionar texto dentro de um elemento */
export function useSelecao(ref) {
  const [sel, setSel] = useState(null)

  useEffect(() => {
    const atualizar = () =>
      setTimeout(() => {
        const s = window.getSelection()
        const texto = s?.toString().trim()
        if (!texto || !s.rangeCount || !ref.current?.contains(s.anchorNode)) return setSel(null)
        const r = s.getRangeAt(0).getBoundingClientRect()
        setSel({ texto, x: Math.min(window.innerWidth - 150, Math.max(150, r.left + r.width / 2)), y: Math.max(56, r.top) })
      }, 0)
    const limpar = () => setSel(null)
    document.addEventListener('mouseup', atualizar)
    document.addEventListener('touchend', atualizar)
    window.addEventListener('scroll', limpar, true)
    return () => {
      document.removeEventListener('mouseup', atualizar)
      document.removeEventListener('touchend', atualizar)
      window.removeEventListener('scroll', limpar, true)
    }
  }, [ref])

  return [sel, () => setSel(null)]
}

export function BarraSelecao({ sel, acoes, onFechar }) {
  if (!sel) return null
  return (
    <div
      className="fixed z-50 -translate-x-1/2 -translate-y-full flex gap-1 bg-surface border border-border rounded-xl shadow-2xl p-1"
      style={{ left: sel.x, top: sel.y - 8 }}
      onMouseDown={(e) => e.preventDefault()}
      onMouseUp={(e) => e.stopPropagation()}
    >
      {acoes.map((a) => (
        <button
          key={a.label}
          onClick={() => {
            a.onClick(sel.texto)
            window.getSelection()?.removeAllRanges()
            onFechar()
          }}
          className="text-xs font-semibold px-2.5 py-1.5 rounded-lg hover:bg-bg whitespace-nowrap"
        >
          {a.label}
        </button>
      ))}
    </div>
  )
}

export function Carregando({ texto = 'Gerando…' }) {
  return (
    <div className="flex items-center gap-2 text-sm text-muted">
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className="w-1.5 h-1.5 bg-accent rounded-full" style={{ animation: `bounce 1.2s infinite ${i * 0.2}s` }} />
        ))}
      </div>
      {texto}
    </div>
  )
}
