import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useEstudosStore, CORES, diaKey, diasEntre, formatDia, formatMinutos, progressoTopicos } from '../../../store/estudosStore'
import { carregarIndiceTeoria, itensDaTeoria, materiasDaDisciplina } from '../integracao'
import { Badge, Barra, Botao, Campo, Card, Input, Modal, PageHeader, Select, Vazio, confirmar, cx } from '../ui'
import { planoModelo } from '../modeloEdital'

const MODELOS = [
  { nome: 'Personalizado', disciplinas: [] },
  {
    nome: 'Base comum — nível médio',
    disciplinas: ['Língua Portuguesa', 'Raciocínio Lógico-Matemático', 'Noções de Informática', 'Ética no Serviço Público', 'Noções de Direito Constitucional', 'Noções de Direito Administrativo'],
  },
  {
    nome: 'Tribunais — Técnico / Analista',
    disciplinas: ['Língua Portuguesa', 'Raciocínio Lógico', 'Direito Constitucional', 'Direito Administrativo', 'Direito Civil', 'Direito Processual Civil', 'Direito Penal', 'Direito Processual Penal', 'Legislação Específica do Tribunal'],
  },
  {
    nome: 'TRT — Analista Judiciário (Área Judiciária)',
    disciplinas: ['Língua Portuguesa', 'Direito Constitucional', 'Direito Administrativo', 'Direitos Humanos', 'Administração Geral e Pública', 'Direito Civil', 'Direito Processual Civil', 'Direito do Trabalho', 'Direito Processual do Trabalho', 'Direito Previdenciário'],
  },
  {
    nome: 'Área policial',
    disciplinas: ['Língua Portuguesa', 'Raciocínio Lógico', 'Informática', 'Direito Constitucional', 'Direito Administrativo', 'Direito Penal', 'Direito Processual Penal', 'Legislação Penal Especial', 'Direitos Humanos'],
  },
  {
    nome: 'Área fiscal',
    disciplinas: ['Língua Portuguesa', 'Raciocínio Lógico', 'Direito Tributário', 'Direito Constitucional', 'Direito Administrativo', 'Contabilidade Geral', 'Auditoria', 'Legislação Tributária', 'Economia', 'Administração Pública'],
  },
  {
    // Edital nº 1/2026 (FGV, 18/12/2026): 60 básicas valendo 1 ponto e 80 específicas valendo 2
    nome: 'Receita Federal — Auditor-Fiscal (edital 2026)',
    dataProva: '2027-03-21',
    banca: 'FGV',
    orgao: 'Receita Federal',
    cargo: 'Auditor-Fiscal',
    // 50% dos pontos nas básicas e nas específicas, e nenhuma matéria zerada
    notaMinimaBloco: 50,
    eliminaZerada: true,
    disciplinas: [
      { nome: 'Língua Portuguesa', peso: 1, qtdQuestoes: 10 },
      { nome: 'Fluência de Dados', peso: 1, qtdQuestoes: 10 },
      { nome: 'Direito Constitucional', peso: 1, qtdQuestoes: 8 },
      { nome: 'Direito Administrativo', peso: 1, qtdQuestoes: 8 },
      { nome: 'Língua Inglesa', peso: 1, qtdQuestoes: 6 },
      { nome: 'Raciocínio Lógico e Estatística', peso: 1, qtdQuestoes: 6 },
      { nome: 'Economia e Finanças Públicas', peso: 1, qtdQuestoes: 6 },
      { nome: 'Administração Geral e Pública', peso: 1, qtdQuestoes: 6 },
      { nome: 'Contabilidade Geral e Avançada', peso: 2, qtdQuestoes: 12 },
      { nome: 'Direito Tributário', peso: 2, qtdQuestoes: 12 },
      { nome: 'Legislação Tributária', peso: 2, qtdQuestoes: 12 },
      { nome: 'Comércio Internacional', peso: 2, qtdQuestoes: 12 },
      { nome: 'Legislação Aduaneira', peso: 2, qtdQuestoes: 12 },
      { nome: 'Auditoria', peso: 2, qtdQuestoes: 10 },
      { nome: 'Direito Previdenciário', peso: 2, qtdQuestoes: 10 },
    ],
  },
  {
    nome: 'Receita Federal — Analista-Tributário',
    disciplinas: ['Língua Portuguesa', 'Língua Inglesa', 'Raciocínio Lógico', 'Estatística', 'Contabilidade Geral', 'Administração Geral e Pública', 'Fluência de Dados', 'Direito Constitucional', 'Direito Administrativo', 'Direito Tributário', 'Direito Previdenciário', 'Legislação Tributária', 'Legislação Aduaneira'],
  },
  {
    nome: 'Bancário — Banco do Brasil / Caixa',
    disciplinas: ['Língua Portuguesa', 'Língua Inglesa', 'Matemática', 'Matemática Financeira', 'Atualidades do Mercado Financeiro', 'Conhecimentos Bancários', 'Informática', 'Vendas e Negociação'],
  },
  {
    nome: 'INSS / Seguridade',
    disciplinas: ['Língua Portuguesa', 'Raciocínio Lógico', 'Informática', 'Ética no Serviço Público', 'Direito Constitucional', 'Direito Administrativo', 'Direito Previdenciário'],
  },
]

const vazio = { nome: '', orgao: '', banca: '', cargo: '', dataProva: '', metaHorasSemana: 20, metaQuestoesSemana: 200, notaMinimaBloco: 0, eliminaZerada: false, cor: CORES[0] }

// Dados do concurso que um modelo com edital publicado traz
const CAMPOS_MODELO = ['orgao', 'banca', 'cargo', 'dataProva', 'notaMinimaBloco', 'eliminaZerada']
const MODELOS_COM_EDITAL = MODELOS.filter((m) => m.disciplinas.some((d) => typeof d === 'object'))

/** Aplica o peso e o número de questões de um modelo a um concurso que já existe, sem perder o que foi estudado */
function AtualizarPeloModelo({ concurso, onAplicar }) {
  const disciplinas = useEstudosStore((s) => s.disciplinas)
  const [escolhido, setEscolhido] = useState(0)
  const [aberto, setAberto] = useState(false)
  if (!MODELOS_COM_EDITAL.length || !concurso?.id) return null
  const modelo = MODELOS_COM_EDITAL[escolhido]
  const existentes = disciplinas.filter((d) => d.concursoId === concurso.id)
  const plano = planoModelo(modelo.disciplinas.filter((d) => typeof d === 'object'), existentes)

  return (
    <div className="border border-border rounded-xl p-3 flex flex-col gap-3">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-semibold flex-1">Atualizar pesos e questões pelo edital</span>
        <Botao tamanho="sm" variante="secundario" onClick={() => setAberto(!aberto)}>
          {aberto ? 'Fechar' : 'Ver mudanças'}
        </Botao>
      </div>
      {aberto && (
        <>
          {MODELOS_COM_EDITAL.length > 1 && (
            <Select value={escolhido} onChange={(e) => setEscolhido(Number(e.target.value))}>
              {MODELOS_COM_EDITAL.map((m, i) => (
                <option key={m.nome} value={i}>{m.nome}</option>
              ))}
            </Select>
          )}
          <p className="text-[11px] text-muted">
            Muda só o peso e o número de questões de cada disciplina{modelo.dataProva ? `, a data da prova (${formatDia(modelo.dataProva)})` : ''} e as regras de nota mínima. Tópicos, tempo, questões e simulados ficam como estão.
          </p>
          <div className="flex flex-col gap-1 text-xs">
            {plano.itens.map((it) => (
              <div key={it.modelo.nome} className="flex items-center gap-2">
                <span className="flex-1 truncate">
                  {it.criar ? <span className="text-accent">+ criar {it.modelo.nome}</span> : it.alvos.map((a) => `${a.disciplina.nome} (${a.qtdQuestoes})`).join(' + ')}
                </span>
                <span className="text-muted whitespace-nowrap">
                  {it.modelo.qtdQuestoes} questões · peso {it.modelo.peso}
                </span>
              </div>
            ))}
            {plano.sobras.length > 0 && (
              <p className="text-muted mt-1">Ficam como estão: {plano.sobras.map((d) => d.nome).join(', ')}.</p>
            )}
          </div>
          <div className="flex justify-end">
            <Botao tamanho="sm" onClick={() => onAplicar(concurso, modelo, plano)}>
              Aplicar ao concurso
            </Botao>
          </div>
        </>
      )}
    </div>
  )
}

function FormConcurso({ inicial, onSalvar, onCancelar, comModelo, onAplicarModelo }) {
  const [f, setF] = useState({ ...vazio, ...inicial })
  const [modelo, setModelo] = useState(0)
  const [comTeoria, setComTeoria] = useState(true)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const salvar = (e) => {
    e.preventDefault()
    if (!f.nome.trim()) return
    onSalvar(
      {
        ...f,
        nome: f.nome.trim(),
        metaHorasSemana: Number(f.metaHorasSemana) || 0,
        metaQuestoesSemana: Number(f.metaQuestoesSemana) || 0,
        notaMinimaBloco: Math.min(100, Math.max(0, Number(f.notaMinimaBloco) || 0)),
        eliminaZerada: !!f.eliminaZerada,
      },
      MODELOS[modelo].disciplinas,
      comTeoria
    )
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-4">
      <Campo label="Nome do concurso *">
        <Input autoFocus value={f.nome} onChange={set('nome')} placeholder="Ex.: TRF 1ª Região 2027" />
      </Campo>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Campo label="Órgão">
          <Input value={f.orgao} onChange={set('orgao')} placeholder="TRF1" />
        </Campo>
        <Campo label="Banca">
          <Input value={f.banca} onChange={set('banca')} placeholder="FGV, Cebraspe…" />
        </Campo>
        <Campo label="Cargo">
          <Input value={f.cargo} onChange={set('cargo')} placeholder="Técnico Judiciário" />
        </Campo>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Campo label="Data da prova">
          <Input type="date" value={f.dataProva} onChange={set('dataProva')} />
        </Campo>
        <Campo label="Meta horas/semana">
          <Input type="number" min="0" value={f.metaHorasSemana} onChange={set('metaHorasSemana')} />
        </Campo>
        <Campo label="Meta questões/semana">
          <Input type="number" min="0" value={f.metaQuestoesSemana} onChange={set('metaQuestoesSemana')} />
        </Campo>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Campo label="Nota mínima por bloco de peso (%)">
          <Input type="number" min="0" max="100" value={f.notaMinimaBloco} onChange={set('notaMinimaBloco')} placeholder="0 = sem mínimo" />
        </Campo>
        <label className="flex items-center gap-2 text-sm sm:pt-6">
          <input type="checkbox" checked={!!f.eliminaZerada} onChange={(e) => setF({ ...f, eliminaZerada: e.target.checked })} className="w-4 h-4 accent-[var(--accent)]" />
          Zerar uma disciplina elimina
        </label>
      </div>
      <p className="text-[11px] text-muted -mt-2">Usadas na correção dos simulados: a nota de cada bloco de peso (ex.: básicas e específicas) é comparada com o mínimo.</p>
      {!comModelo && <AtualizarPeloModelo concurso={inicial} onAplicar={onAplicarModelo} />}
      <Campo label="Cor">
        <div className="flex gap-2 flex-wrap">
          {CORES.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setF({ ...f, cor: c })}
              className={cx('w-7 h-7 rounded-full border-2', f.cor === c ? 'border-text' : 'border-transparent')}
              style={{ background: c }}
              aria-label={c}
            />
          ))}
        </div>
      </Campo>
      {comModelo && (
        <Campo label="Começar com disciplinas de um modelo">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {MODELOS.map((m, i) => (
              <button
                type="button"
                key={m.nome}
                onClick={() => {
                  setModelo(i)
                  // Modelos com edital publicado preenchem banca, cargo e data que ainda estiverem em branco
                  const extra = Object.fromEntries(CAMPOS_MODELO.filter((k) => m[k] && !f[k]).map((k) => [k, m[k]]))
                  if (Object.keys(extra).length) setF({ ...f, ...extra })
                }}
                className={cx('text-left text-sm px-3 py-2 rounded-xl border', modelo === i ? 'border-accent text-text' : 'border-border text-muted hover:text-text')}
              >
                <div className="font-semibold">{m.nome}</div>
                <div className="text-[11px] opacity-70">{m.disciplinas.length ? `${m.disciplinas.length} disciplinas` : 'Começar do zero'}</div>
              </button>
            ))}
          </div>
          {MODELOS[modelo].disciplinas.length > 0 && (
            <label className="flex items-start gap-2 text-sm mt-3">
              <input type="checkbox" checked={comTeoria} onChange={(e) => setComTeoria(e.target.checked)} className="w-4 h-4 mt-0.5 accent-[var(--accent)]" />
              <span>
                Preencher os tópicos com os da Teoria
                <span className="block text-[11px] text-muted">Cada tópico já vem ligado ao texto pronto e aos itens de provas anteriores. Depois você ajusta ao seu edital.</span>
              </span>
            </label>
          )}
        </Campo>
      )}
      <div className="flex gap-2 justify-end pt-2">
        {onCancelar && (
          <Botao variante="secundario" onClick={onCancelar}>
            Cancelar
          </Botao>
        )}
        <Botao type="submit" disabled={!f.nome.trim()}>
          Salvar
        </Botao>
      </div>
    </form>
  )
}

export default function Concursos() {
  const store = useEstudosStore()
  const { concursos, concursoAtivoId, addConcurso, updateConcurso, removeConcurso, setConcursoAtivo, addDisciplina } = store
  const [params, setParams] = useSearchParams()
  const [editando, setEditando] = useState(null) // 'novo' | concurso
  const [mostrarArquivados, setMostrarArquivados] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (params.get('novo')) {
      setEditando('novo')
      setParams({}, { replace: true })
    }
  }, [params, setParams])

  const fechar = () => setEditando(null)
  const salvar = (dados, disciplinasModelo, comTeoria) => {
    if (editando === 'novo') {
      const concurso = addConcurso(dados)
      // Um modelo pode trazer só o nome ou também peso e número de questões do edital
      const criadas = disciplinasModelo.map((d) => addDisciplina(typeof d === 'string' ? { nome: d } : d))
      fechar()
      navigate('/estudos/edital')
      // Tópicos prontos da Teoria (ligados por teoriaId); se a teoria não carregar, o edital fica só com as disciplinas
      if (comTeoria && criadas.length) {
        carregarIndiceTeoria()
          .then((indice) => {
            if (useEstudosStore.getState().concursoAtivoId !== concurso.id) return
            criadas.forEach((d) => {
              const itens = itensDaTeoria(materiasDaDisciplina(d.nome, indice))
              if (itens.length) store.importarTopicos(d.id, itens)
            })
          })
          .catch(() => {})
      }
    } else {
      updateConcurso(editando.id, dados)
      fechar()
    }
  }

  const aplicarModelo = (concurso, modelo, plano) => {
    const criadas = []
    plano.itens.forEach((it) => {
      const { nome, peso, qtdQuestoes } = it.modelo
      if (it.criar) {
        const qtd = store.disciplinas.filter((d) => d.concursoId === concurso.id).length + criadas.length
        criadas.push(store.add('disciplinas', { nome, peso, qtdQuestoes, dificuldade: 2, cor: CORES[qtd % CORES.length], concursoId: concurso.id }))
      } else {
        it.alvos.forEach((a) => store.update('disciplinas', a.disciplina.id, { peso, qtdQuestoes: a.qtdQuestoes }))
      }
    })
    updateConcurso(concurso.id, Object.fromEntries(CAMPOS_MODELO.filter((k) => modelo[k] != null && modelo[k] !== '').map((k) => [k, modelo[k]])))
    fechar()
    // Os tópicos da Teoria entram no concurso ativo, então só quando é ele que está sendo atualizado
    if (criadas.length && useEstudosStore.getState().concursoAtivoId === concurso.id) {
      carregarIndiceTeoria()
        .then((indice) =>
          criadas.forEach((d) => {
            const itens = itensDaTeoria(materiasDaDisciplina(d.nome, indice))
            if (itens.length) store.importarTopicos(d.id, itens)
          })
        )
        .catch(() => {})
    }
  }

  const lista = concursos.filter((c) => mostrarArquivados || !c.arquivado)
  const hoje = diaKey()

  const resumo = (c) => {
    const tops = store.topicos.filter((t) => t.concursoId === c.id)
    const min = store.sessoes.filter((s) => s.concursoId === c.id).reduce((a, s) => a + s.minutos, 0)
    const discs = store.disciplinas.filter((d) => d.concursoId === c.id).length
    return { prog: progressoTopicos(tops), min, discs }
  }

  return (
    <div>
      <PageHeader
        titulo="Concursos"
        descricao="Cada concurso tem seu próprio edital, ciclo, histórico, questões, simulados e anotações. Troque o concurso ativo no seletor do menu."
        acoes={<Botao onClick={() => setEditando('novo')}>+ Novo concurso</Botao>}
      />

      {concursos.length === 0 ? (
        <Vazio
          titulo="Bem-vindo à sua central de estudos"
          texto="Comece cadastrando o concurso que você vai prestar. Você pode partir de um modelo com as disciplinas mais comuns e depois ajustar pelo edital."
          acao={<Botao onClick={() => setEditando('novo')}>Cadastrar meu primeiro concurso</Botao>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {lista.map((c) => {
              const r = resumo(c)
              const dias = c.dataProva ? diasEntre(hoje, c.dataProva) : null
              const ativo = c.id === concursoAtivoId
              return (
                <Card key={c.id} className={cx('p-5 flex flex-col gap-4', ativo && 'border-accent')}>
                  <div className="flex items-start gap-3">
                    <span className="w-1.5 self-stretch rounded-full" style={{ background: c.cor }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-inter font-bold text-lg truncate">{c.nome}</h3>
                        {ativo && <Badge cor="var(--accent)">Ativo</Badge>}
                        {c.arquivado && <Badge>Arquivado</Badge>}
                      </div>
                      <p className="text-muted text-xs mt-0.5">{[c.orgao, c.banca, c.cargo].filter(Boolean).join(' · ') || 'Sem detalhes'}</p>
                    </div>
                    {dias !== null && (
                      <div className="text-right">
                        <div className={cx('font-inter text-xl font-bold', dias <= 30 && dias >= 0 ? 'text-error' : '')}>{dias >= 0 ? dias : '—'}</div>
                        <div className="text-[10px] text-muted">{dias >= 0 ? `dias · ${formatDia(c.dataProva)}` : 'prova realizada'}</div>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <div className="font-bold">{r.discs}</div>
                      <div className="text-[10px] text-muted">disciplinas</div>
                    </div>
                    <div>
                      <div className="font-bold">{formatMinutos(r.min)}</div>
                      <div className="text-[10px] text-muted">estudadas</div>
                    </div>
                    <div>
                      <div className="font-bold">{r.prog.pct}%</div>
                      <div className="text-[10px] text-muted">do edital</div>
                    </div>
                  </div>
                  <Barra pct={r.prog.pct} cor={c.cor} />
                  <div className="flex gap-2 flex-wrap">
                    {!ativo && (
                      <Botao tamanho="sm" onClick={() => { setConcursoAtivo(c.id); navigate('/estudos') }}>
                        Ativar
                      </Botao>
                    )}
                    <Botao tamanho="sm" variante="secundario" onClick={() => setEditando(c)}>
                      Editar
                    </Botao>
                    <Botao tamanho="sm" variante="secundario" onClick={() => updateConcurso(c.id, { arquivado: !c.arquivado })}>
                      {c.arquivado ? 'Desarquivar' : 'Arquivar'}
                    </Botao>
                    <Botao
                      tamanho="sm"
                      variante="fantasma"
                      className="ml-auto hover:!text-error"
                      onClick={() => confirmar(`Excluir "${c.nome}" e TODOS os dados dele? Isso não pode ser desfeito.`) && removeConcurso(c.id)}
                    >
                      Excluir
                    </Botao>
                  </div>
                </Card>
              )
            })}
          </div>
          {concursos.some((c) => c.arquivado) && (
            <button className="text-xs text-muted hover:text-text mt-4" onClick={() => setMostrarArquivados(!mostrarArquivados)}>
              {mostrarArquivados ? 'Ocultar arquivados' : 'Mostrar arquivados'}
            </button>
          )}
        </>
      )}

      <Modal aberto={!!editando} onFechar={fechar} titulo={editando === 'novo' ? 'Novo concurso' : 'Editar concurso'} largura="max-w-2xl">
        {editando && (
          <FormConcurso inicial={editando === 'novo' ? {} : editando} comModelo={editando === 'novo'} onSalvar={salvar} onCancelar={fechar} onAplicarModelo={aplicarModelo} />
        )}
      </Modal>
    </div>
  )
}
