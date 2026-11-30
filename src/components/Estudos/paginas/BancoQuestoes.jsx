import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { banco } from '../banco'
import { useEstudosStore } from '../../../store/estudosStore'
import { Botao, Card, CardTitulo, PageHeader } from '../ui'
import { Carregando } from '../sala/comum'

export default function BancoQuestoes() {
  const [stats, setStats] = useState({ dados: null, carregando: true, erro: null })
  const ocultas = useEstudosStore((s) => s.questoesOcultas.length)

  useEffect(() => {
    banco('estatisticas')
      .then((dados) => setStats({ dados, carregando: false, erro: null }))
      .catch((e) => setStats({ dados: null, carregando: false, erro: e.message }))
  }, [])

  // Uma linha por disciplina, com as colunas de múltipla escolha e certo/errado
  const linhas = useMemo(() => {
    const m = {}
    for (const d of stats.dados?.porDisciplina || []) {
      const l = (m[d.disciplina] ||= { disciplina: d.disciplina, multipla: 0, certo_errado: 0 })
      l[d.estilo] = d.total
    }
    return Object.values(m).sort((a, b) => a.disciplina.localeCompare(b.disciplina, 'pt-BR'))
  }, [stats.dados])

  return (
    <div>
      <PageHeader
        titulo="Banco de questões"
        descricao="Questões prontas com gabarito comentado. Para resolvê-las, abra um tópico em Conteúdo (aba Questões) ou monte um simulado."
        acoes={
          <div className="flex gap-2">
            <Link to="/estudos/conteudo"><Botao variante="secundario">Conteúdo</Botao></Link>
            <Link to="/estudos/simulados"><Botao>Fazer simulado</Botao></Link>
          </div>
        }
      />
      <Card className="p-5 max-w-3xl">
        {stats.carregando ? (
          <Carregando texto="Lendo o banco…" />
        ) : stats.erro ? (
          <p className="text-sm text-error">{stats.erro}</p>
        ) : (
          <>
            <CardTitulo>{stats.dados.total} questões em {linhas.length} disciplinas</CardTitulo>
            <div className="grid grid-cols-[1fr_70px_70px_70px] gap-3 px-1 pb-2 text-[11px] text-muted font-semibold">
              <span>Disciplina</span>
              <span className="text-right">A–E</span>
              <span className="text-right">C/E</span>
              <span className="text-right">Total</span>
            </div>
            {linhas.map((l) => (
              <div key={l.disciplina} className="grid grid-cols-[1fr_70px_70px_70px] gap-3 px-1 py-1.5 border-t border-border text-sm">
                <span className="truncate">{l.disciplina}</span>
                <span className="text-right text-muted">{l.multipla || '—'}</span>
                <span className="text-right text-muted">{l.certo_errado || '—'}</span>
                <strong className="text-right">{l.multipla + l.certo_errado}</strong>
              </div>
            ))}
            <p className="text-xs text-muted mt-4 leading-relaxed">
              Uma disciplina do seu edital encontra as questões quando o nome é parecido com o daqui: "Noções de Informática" usa as de Informática, e
              "Raciocínio Lógico-Matemático" usa as de Raciocínio Lógico e de Matemática.
              {ocultas > 0 && ` Você escondeu ${ocultas} questão(ões) marcadas com erro; elas não aparecem nas salas nem nos simulados.`}
            </p>
          </>
        )}
      </Card>
    </div>
  )
}
