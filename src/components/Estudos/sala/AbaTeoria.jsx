import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useEstudosStore } from '../../../store/estudosStore'
import { topicosDaMateria, useTeoriaDoTopico } from '../integracao'
import { Card, Vazio } from '../ui'
import { Carregando } from './comum'

function LinhaTeoria({ t, lido }) {
  return (
    <Link to={`/estudos/teoria/${t.id}`} className="flex items-center gap-3 py-2.5 border-t border-border first:border-t-0 text-sm hover:text-accent transition">
      <span className={lido ? 'text-success' : 'text-muted'}>{lido ? '✓' : '○'}</span>
      <span className="flex-1 min-w-0">
        <span className="block truncate">{t.titulo}</span>
        <span className="block text-[11px] text-muted truncate">{t.disciplina} › {t.secao}</span>
      </span>
      {t.questoes > 0 && <span className="text-xs text-muted" title="Itens reais de prova anterior">📝 {t.questoes}</span>}
      <span className="text-muted">›</span>
    </Link>
  )
}

/** Teoria pronta ligada ao tópico do edital (por importação ou por semelhança de nome) */
export default function AbaTeoria({ topico }) {
  const { carregando, materias, topicos } = useTeoriaDoTopico(topico)
  const lidos = useEstudosStore((s) => s.teoriaLidos)
  const [verTudo, setVerTudo] = useState(false)

  if (carregando) return <Card className="p-5"><Carregando texto="Procurando a teoria deste tópico…" /></Card>
  if (!materias.length) {
    return (
      <Vazio
        titulo="Sem teoria pronta para esta disciplina"
        texto="A Teoria cobre as matérias mais cobradas em concursos. Use as abas Aula e Materiais para o seu próprio conteúdo deste tópico."
      />
    )
  }

  const todos = materias.flatMap(topicosDaMateria)
  return (
    <div className="flex flex-col gap-4">
      <Card className="p-5">
        <div className="text-[11px] uppercase tracking-widest text-muted font-semibold mb-2">
          {topicos.length ? 'Teoria deste tópico' : 'Nenhum tópico da Teoria com este nome'}
        </div>
        {topicos.length ? (
          topicos.map((t) => <LinhaTeoria key={t.id} t={t} lido={lidos.includes(t.id)} />)
        ) : (
          <p className="text-sm text-muted">
            Veja abaixo a matéria inteira. Para ligar os tópicos com exatidão, importe-os da Teoria no <Link to="/estudos/edital" className="text-accent hover:underline">Edital</Link>.
          </p>
        )}
        {topicos.length > 0 && (
          <p className="text-[11px] text-muted mt-3">
            Ler a teoria põe este tópico em "Estudando". As questões de prova de cada tópico contam nas suas estatísticas.
          </p>
        )}
      </Card>
      <Card className="p-5">
        <button className="text-xs font-semibold text-accent" onClick={() => setVerTudo(!verTudo)}>
          {verTudo ? '▾' : '▸'} Toda a teoria de {materias.map((m) => m.nome).join(' e ')} ({todos.filter((t) => lidos.includes(t.id)).length}/{todos.length} lidos)
        </button>
        {verTudo && <div className="mt-2">{todos.map((t) => <LinhaTeoria key={t.id} t={t} lido={lidos.includes(t.id)} />)}</div>}
      </Card>
    </div>
  )
}
