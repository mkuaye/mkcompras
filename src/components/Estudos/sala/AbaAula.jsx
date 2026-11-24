import { useEffect, useRef, useState } from 'react'
import { useEstudosStore, formatDataHora, uid } from '../../../store/estudosStore'
import { salvarArquivo, useConteudo } from '../../../store/estudosArquivos'
import Markdown from '../Markdown'
import { Badge, Botao, Card, Textarea, Vazio } from '../ui'
import { BarraSelecao, Carregando, ModalNovoFlashcard, salvarNoCaderno, useSelecao } from './comum'

/** Aula do tópico escrita (ou colada) por você */
export default function AbaAula({ topico, materiais, onIrPara }) {
  const { add, update } = useEstudosStore()
  const iniciarTopico = useEstudosStore((s) => s.iniciarTopico)
  const aula = materiais.find((m) => m.tipo === 'aula')
  const { conteudo, carregando, salvar } = useConteudo(aula?.id || null)
  const [editando, setEditando] = useState(false)
  const [rascunho, setRascunho] = useState('')
  const [novoCard, setNovoCard] = useState(null)
  const [aviso, setAviso] = useState(null)
  const artigo = useRef(null)
  const [sel, limparSel] = useSelecao(artigo)

  useEffect(() => {
    setEditando(false)
  }, [topico.id])

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 2500)
    return () => clearTimeout(t)
  }, [aviso])

  const salvarEdicao = async () => {
    if (aula) {
      await salvar(rascunho)
      update('materiais', aula.id, { atualizadoEm: new Date().toISOString(), editada: true, tamanho: rascunho.length })
    } else {
      // O texto vai para o IndexedDB antes do registro existir, para a aula abrir já preenchida
      const id = uid()
      await salvarArquivo(id, rascunho)
      add('materiais', {
        id, tipo: 'aula', titulo: `Aula: ${topico.nome}`, disciplinaId: topico.disciplinaId, topicoId: topico.id,
        lido: false, atualizadoEm: new Date().toISOString(), tamanho: rascunho.length, origem: 'usuario',
      })
      iniciarTopico(topico.id)
    }
    setEditando(false)
  }

  if (aula && carregando) return <Card className="p-8"><Carregando texto="Abrindo aula…" /></Card>

  if (editando) {
    return (
      <Card className="p-5 flex flex-col gap-3">
        <Textarea
          rows={aula ? 24 : 18}
          autoFocus
          value={rascunho}
          onChange={(e) => setRascunho(e.target.value)}
          placeholder="Escreva ou cole o conteúdo. Aceita Markdown: ## títulos, **negrito**, listas com -, tabelas…"
          className="font-mono text-xs"
        />
        <div className="flex justify-end gap-2">
          <Botao variante="secundario" onClick={() => setEditando(false)}>Cancelar</Botao>
          <Botao disabled={!rascunho.trim()} onClick={salvarEdicao}>Salvar aula</Botao>
        </div>
      </Card>
    )
  }

  if (!aula) {
    return (
      <Vazio
        titulo="Nenhuma aula neste tópico"
        texto="Escreva ou cole seu resumo da teoria deste tópico. Para PDFs, vídeos e links, use a aba Materiais."
        acao={
          <div className="flex gap-2 flex-wrap justify-center">
            <Botao onClick={() => { setRascunho(''); setEditando(true) }}>Escrever aula</Botao>
            <Botao variante="secundario" onClick={() => onIrPara('questoes')}>Ir para as questões</Botao>
          </div>
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 flex-wrap text-xs text-muted">
        {aula.editada && <Badge>editada</Badge>}
        <span>atualizada {formatDataHora(aula.atualizadoEm || aula.criadoEm)}</span>
        <span className="hidden sm:inline">· selecione um trecho para salvar no caderno ou virar flashcard</span>
        <div className="ml-auto flex gap-1">
          <Botao tamanho="sm" variante="fantasma" onClick={() => { setRascunho(conteudo); setEditando(true) }}>Editar</Botao>
        </div>
      </div>

      <Card className="p-6 sm:p-10">
        <article ref={artigo} className="max-w-3xl mx-auto">
          <Markdown className="text-[15px]">{conteudo}</Markdown>
        </article>
      </Card>

      <Card className="p-5 flex flex-col sm:flex-row items-center gap-3 justify-between">
        <div className="text-sm">
          {aula.lido ? <span className="text-success font-semibold">✓ Aula lida.</span> : 'Terminou de ler?'} Fixe o conteúdo resolvendo questões.
        </div>
        <div className="flex gap-2">
          {!aula.lido && (
            <Botao variante="sucesso" onClick={() => { update('materiais', aula.id, { lido: true, lidoEm: new Date().toISOString() }); iniciarTopico(topico.id) }}>
              ✓ Marcar como lida
            </Botao>
          )}
          <Botao onClick={() => onIrPara('questoes')}>Praticar questões →</Botao>
        </div>
      </Card>

      <BarraSelecao
        sel={sel}
        onFechar={limparSel}
        acoes={[
          { label: '✎ Caderno', onClick: (t) => { salvarNoCaderno(add, topico, { conteudo: t }); setAviso('Trecho salvo no caderno.') } },
          { label: '▣ Flashcard', onClick: (t) => setNovoCard({ frente: '', verso: t }) },
        ]}
      />
      {novoCard && <ModalNovoFlashcard inicial={novoCard} topico={topico} onFechar={() => setNovoCard(null)} />}
      {aviso && <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-surface border border-success text-success text-sm rounded-xl px-4 py-2 shadow-2xl">{aviso}</div>}
    </div>
  )
}
