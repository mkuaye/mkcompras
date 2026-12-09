import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { apagarArquivos, apagarTodosArquivos } from './estudosArquivos'
import { acharDisciplina, acharTopico } from './vinculos'

/* ───────────────────────── Helpers ───────────────────────── */

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

export const CORES = ['#4f8ef7', '#a78bfa', '#34d399', '#f87171', '#fbbf24', '#f472b6', '#22d3ee', '#fb923c', '#a3e635', '#e879f9']

/** Chave de dia local no formato YYYY-MM-DD */
export const diaKey = (d = new Date()) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

/** Converte YYYY-MM-DD em Date local (sem deslocamento de fuso) */
export const keyParaData = (key) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const somaDias = (key, n) => {
  const d = keyParaData(key)
  d.setDate(d.getDate() + n)
  return diaKey(d)
}

export const diasEntre = (deKey, ateKey) => Math.round((keyParaData(ateKey) - keyParaData(deKey)) / 86400000)

export const formatMinutos = (min) => {
  const total = Math.round(min || 0)
  const h = Math.floor(total / 60)
  const m = total % 60
  if (!h) return `${m}min`
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`
}

export const formatDataHora = (iso) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

export const formatDia = (key) =>
  keyParaData(key).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })

export const formatDiaCurto = (key) =>
  keyParaData(key).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })

export const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0)

export const corDesempenho = (p) => (p >= 70 ? 'var(--success)' : p >= 50 ? '#fbbf24' : 'var(--error)')

export const TIPOS_SESSAO = [
  { id: 'teoria', label: 'Teoria' },
  { id: 'questoes', label: 'Questões' },
  { id: 'revisao', label: 'Revisão' },
  { id: 'lei', label: 'Lei seca' },
  { id: 'video', label: 'Videoaula' },
  { id: 'resumo', label: 'Resumo / mapa' },
  { id: 'simulado', label: 'Simulado' },
]

export const STATUS_TOPICO = {
  pendente: { label: 'Não iniciado', cor: 'var(--muted)' },
  estudando: { label: 'Estudando', cor: '#fbbf24' },
  concluido: { label: 'Concluído', cor: 'var(--success)' },
}

export const TIPOS_NOTA = [
  { id: 'resumo', label: 'Resumo', cor: '#4f8ef7' },
  { id: 'erro', label: 'Caderno de erros', cor: '#f87171' },
  { id: 'lei', label: 'Lei seca', cor: '#fbbf24' },
  { id: 'mnemonico', label: 'Mnemônico', cor: '#a78bfa' },
  { id: 'dica', label: 'Dica / pegadinha', cor: '#34d399' },
]

export const DIFICULDADES = [
  { id: 1, label: 'Fácil' },
  { id: 2, label: 'Média' },
  { id: 3, label: 'Difícil' },
]

/** Intervalos (dias) das revisões espaçadas criadas ao concluir um tópico */
export const INTERVALOS_REVISAO = [1, 7, 30, 90]

/** Intervalos (dias) de cada caixa do sistema Leitner dos flashcards */
export const INTERVALOS_LEITNER = [0, 1, 3, 7, 15, 30]

/**
 * Fila de itens de prova errados: cada acerto leva o item para a caixa seguinte (volta em 1, 3, 7, 15 e 30 dias);
 * um erro devolve à caixa 1. Acertando na última caixa, o item é dado como dominado e sai da fila.
 */
export const INTERVALOS_ERROS = [1, 3, 7, 15, 30]

/** Situação de um item de prova diante da resposta: certo, errado, branco ou anulado */
export const situacaoItem = (item, resposta) =>
  item.gabarito === 'X' ? 'anulado' : resposta == null ? 'branco' : resposta === item.gabarito ? 'certo' : 'errado'

const ORIGENS_ITEM = {
  trilha: 'Trilha de estudos',
  teoria: 'Teoria · itens reais de prova',
  erros: 'Revisão de erros · itens reais de prova',
}

/* ───────────────────────── Árvore de tópicos ───────────────────────── */

export const filhosDe = (topicos, disciplinaId, parentId = null) =>
  topicos.filter((t) => t.disciplinaId === disciplinaId && (t.parentId || null) === parentId)

/** Lista a árvore em profundidade: [{ topico, nivel, numero }] */
export const achatarArvore = (topicos, disciplinaId) => {
  const out = []
  const visita = (parentId, nivel, prefixo) => {
    filhosDe(topicos, disciplinaId, parentId).forEach((t, i) => {
      const numero = prefixo ? `${prefixo}.${i + 1}` : `${i + 1}`
      out.push({ topico: t, nivel, numero })
      visita(t.id, nivel + 1, numero)
    })
  }
  visita(null, 0, '')
  return out
}

export const descendentesDe = (topicos, id) => {
  const ids = []
  const visita = (pid) =>
    topicos.forEach((t) => {
      if (t.parentId === pid) {
        ids.push(t.id)
        visita(t.id)
      }
    })
  visita(id)
  return ids
}

/** Progresso considerando apenas as folhas (tópicos sem subtópicos) */
export const progressoTopicos = (topicos) => {
  const comFilhos = new Set(topicos.map((t) => t.parentId).filter(Boolean))
  const folhas = topicos.filter((t) => !comFilhos.has(t.id))
  const feitas = folhas.filter((t) => t.status === 'concluido').length
  return { feitas, total: folhas.length, pct: pct(feitas, folhas.length) }
}

/**
 * Converte texto colado do edital em estrutura hierárquica.
 * - Linhas iniciando com "#" viram disciplinas (só na importação geral).
 * - Numeração "1.", "1.2", "1.2.3" ou recuo (2 espaços / tab) define o nível.
 */
export const parseEdital = (texto, permitirDisciplinas = false) => {
  const disciplinas = []
  let atual = { nome: null, itens: [] }
  let recuoPorNivel = [] // recuo (em espaços) usado em cada nível, para linhas sem numeração
  texto.split(/\r?\n/).forEach((linhaBruta) => {
    if (!linhaBruta.trim()) return
    if (permitirDisciplinas && linhaBruta.trim().startsWith('#')) {
      if (atual.nome || atual.itens.length) disciplinas.push(atual)
      atual = { nome: linhaBruta.trim().replace(/^#+\s*/, ''), itens: [] }
      recuoPorNivel = []
      return
    }
    const recuo = linhaBruta.match(/^[\t ]*/)[0].replace(/\t/g, '  ').length
    let linha = linhaBruta.trim().replace(/^[-•*–]\s*/, '')
    let nivel
    const num = linha.match(/^(\d+(?:\.\d+)*)[.)]?\s+(.*)$/)
    if (num) {
      nivel = num[1].split('.').length - 1
      linha = num[2]
    } else if (!recuoPorNivel.length) {
      nivel = 0
    } else {
      // Recuo relativo ao item anterior: mais recuado = filho; menos = sobe até o nível compatível
      nivel = recuoPorNivel.length - 1
      if (recuo > recuoPorNivel[nivel]) nivel += 1
      else while (nivel > 0 && recuoPorNivel[nivel] > recuo) nivel--
    }
    recuoPorNivel[nivel] = recuo
    recuoPorNivel.length = nivel + 1
    if (linha) atual.itens.push({ nome: linha.replace(/[;.]$/, ''), nivel })
  })
  if (atual.nome || atual.itens.length) disciplinas.push(atual)
  return disciplinas
}

/* ───────────────────────── Estado inicial ───────────────────────── */

/**
 * materiais:  aulas, textos, PDFs, vídeos e links de cada tópico — o conteúdo pesado fica no IndexedDB
 * exercicios: questões do banco resolvidas dentro da sala de estudo
 * duvidas:    perguntas ao antigo tutor de IA (mantidas só para não perder o histórico dos backups)
 */
export const COLECOES = ['disciplinas', 'topicos', 'sessoes', 'questoes', 'revisoes', 'simulados', 'flashcards', 'notas', 'materiais', 'exercicios', 'duvidas']

/**
 * Dados que não pertencem a um concurso (a teoria e as provas anteriores são as mesmas para todos):
 * tentativasProva:  provas anteriores feitas, com as respostas (para rever a correção)
 * teoriaLidos:      ids dos tópicos de teoria marcados como lidos
 * itensRevisao:     itens de prova errados, na fila de revisão espaçada
 * questoesOcultas:  ids de questões do banco marcadas com erro (não voltam nas salas nem nos simulados)
 * respostasDiscursivas: respostas escritas às questões discursivas, com a nota da autocorreção
 * trilha:           progresso das trilhas gamificadas, um registro por id ("<trilha>:cfg", "<trilha>:l:<lição>",
 *                   "<trilha>:b:<mundo>", "<trilha>:d:<dia>"), para a sincronização juntar item a item
 */
export const GLOBAIS = ['tentativasProva', 'teoriaLidos', 'itensRevisao', 'questoesOcultas', 'respostasDiscursivas', 'trilha']

/** Antes ficavam soltos no localStorage; são trazidos para o store (e para o backup e a conta) uma única vez */
const LEGADO = { tentativasProva: 'mk_provas_tentativas', teoriaLidos: 'mk_teoria_lidos', questoesOcultas: 'mk_questoes_ocultas' }
const LEGADO_IDS = new Set(['teoriaLidos', 'questoesOcultas']) // listas de ids (texto), não de objetos

export const TIPOS_MATERIAL = {
  aula: { label: 'Aula', icone: '📖' },
  texto: { label: 'Texto', icone: '📝' },
  pdf: { label: 'PDF', icone: '📄' },
  video: { label: 'Vídeo', icone: '▶' },
  link: { label: 'Link', icone: '🔗' },
}

/** Apaga do IndexedDB o conteúdo dos materiais removidos (sem bloquear a interface) */
const limparConteudos = (materiais) => {
  const ids = materiais.map((m) => m.id)
  if (ids.length) apagarArquivos(ids).catch(() => {})
}

const TIMER_INICIAL = { inicio: null, acumulado: 0, disciplinaId: '', topicoId: '', tipo: 'teoria', metaMin: 50 }

const estadoInicial = () => ({
  concursos: [],
  concursoAtivoId: null,
  ...Object.fromEntries(COLECOES.map((c) => [c, []])),
  ...Object.fromEntries(GLOBAIS.map((c) => [c, []])),
  timer: { ...TIMER_INICIAL },
})

/** Disciplinas e tópicos do concurso ativo, e o tópico do edital ligado a um item de prova */
const vinculosDoConcurso = (s) => {
  const cid = s.concursoAtivoId
  const disciplinas = cid ? s.disciplinas.filter((d) => d.concursoId === cid) : []
  const topicos = cid ? s.topicos.filter((t) => t.concursoId === cid) : []
  const cacheDisc = {}
  const disciplinaDe = (nome) => (nome in cacheDisc ? cacheDisc[nome] : (cacheDisc[nome] = acharDisciplina(nome, disciplinas)))
  return {
    cid,
    disciplinaDe,
    /** { disciplina, topico } do edital para um item (topico pode ser null) */
    doItem: (item) => {
      const d = disciplinaDe(item.disciplina)
      if (!d) return { disciplina: null, topico: null }
      return { disciplina: d, topico: acharTopico(item, topicos.filter((t) => t.disciplinaId === d.id)) }
    },
  }
}

/** Resumo de um item guardado na fila de erros (o texto completo vem do servidor quando for refeito) */
const itemDaFila = (item, prova) => ({
  id: item.id,
  provaId: prova?.id || item.prova?.id || item.id.split('#')[0],
  numero: item.numero,
  titulo: prova?.titulo || item.prova?.titulo || '',
  disciplina: item.disciplina,
  assunto: item.assunto || '',
  teoria: (item.teoria || []).map((t) => ({ id: t.id, titulo: t.titulo })),
})

export const novoConcurso = (dados = {}) => ({
  id: uid(),
  nome: 'Novo concurso',
  orgao: '',
  banca: '',
  cargo: '',
  dataProva: '',
  metaHorasSemana: 20,
  metaQuestoesSemana: 200,
  cor: CORES[0],
  arquivado: false,
  criadoEm: new Date().toISOString(),
  ciclo: { itens: [], rodadaInicio: new Date().toISOString(), rodadas: 0 },
  semana: [[], [], [], [], [], [], []], // dom..sáb → [{ id, disciplinaId, minutos }]
  ...dados,
})

/* ───────────────────────── Store ───────────────────────── */

export const useEstudosStore = create(
  persist(
    (set, get) => ({
      ...estadoInicial(),

      /* Genéricos — preenchem concursoId com o concurso ativo */
      add: (colecao, item) => {
        const novo = { id: uid(), criadoEm: new Date().toISOString(), concursoId: get().concursoAtivoId, ...item }
        set((s) => ({ [colecao]: [...s[colecao], novo] }))
        return novo
      },
      addMuitos: (colecao, itens) => {
        const novos = itens.map((item) => ({ id: uid(), criadoEm: new Date().toISOString(), concursoId: get().concursoAtivoId, ...item }))
        set((s) => ({ [colecao]: [...s[colecao], ...novos] }))
        return novos
      },
      update: (colecao, id, patch) =>
        set((s) => ({ [colecao]: s[colecao].map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      remove: (colecao, id) => set((s) => ({ [colecao]: s[colecao].filter((x) => x.id !== id) })),

      /* Concursos */
      addConcurso: (dados) => {
        const c = novoConcurso({ cor: CORES[get().concursos.length % CORES.length], ...dados })
        set((s) => ({ concursos: [...s.concursos, c], concursoAtivoId: c.id }))
        return c
      },
      updateConcurso: (id, patch) =>
        set((s) => ({ concursos: s.concursos.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      removeConcurso: (id) =>
        set((s) => {
          limparConteudos(s.materiais.filter((m) => m.concursoId === id))
          const concursos = s.concursos.filter((c) => c.id !== id)
          const limpo = Object.fromEntries(COLECOES.map((col) => [col, s[col].filter((x) => x.concursoId !== id)]))
          return {
            ...limpo,
            concursos,
            concursoAtivoId: s.concursoAtivoId === id ? concursos[0]?.id || null : s.concursoAtivoId,
            timer: s.concursoAtivoId === id ? { ...TIMER_INICIAL } : s.timer,
          }
        }),
      setConcursoAtivo: (id) => set({ concursoAtivoId: id, timer: { ...TIMER_INICIAL } }),

      /* Disciplinas */
      addDisciplina: (dados) => {
        const qtd = get().disciplinas.filter((d) => d.concursoId === get().concursoAtivoId).length
        return get().add('disciplinas', { nome: '', peso: 1, dificuldade: 2, qtdQuestoes: 0, cor: CORES[qtd % CORES.length], ...dados })
      },
      removeDisciplina: (id) =>
        set((s) => (limparConteudos(s.materiais.filter((m) => m.disciplinaId === id)), {
          disciplinas: s.disciplinas.filter((d) => d.id !== id),
          ...Object.fromEntries(
            COLECOES.filter((c) => c !== 'disciplinas' && c !== 'simulados').map((c) => [c, s[c].filter((x) => x.disciplinaId !== id)])
          ),
          concursos: s.concursos.map((c) => ({
            ...c,
            ciclo: { ...c.ciclo, itens: c.ciclo.itens.filter((i) => i.disciplinaId !== id) },
            semana: c.semana.map((dia) => dia.filter((i) => i.disciplinaId !== id)),
          })),
          timer: s.timer.disciplinaId === id ? { ...TIMER_INICIAL } : s.timer,
        })),

      /* Tópicos */
      addTopico: (disciplinaId, nome, parentId = null) =>
        get().add('topicos', { disciplinaId, parentId, nome, status: 'pendente', notas: '' }),

      /** Importa itens [{ nome, nivel, teoriaId? }] respeitando a hierarquia (teoriaId liga o tópico à Teoria) */
      importarTopicos: (disciplinaId, itens, parentRaiz = null) => {
        const pilha = [] // pilha[nivel] = id do último tópico naquele nível
        const novos = itens.map((it) => {
          const nivel = Math.min(it.nivel, pilha.length)
          const parentId = nivel === 0 ? parentRaiz : pilha[nivel - 1]
          const id = uid()
          pilha[nivel] = id
          pilha.length = nivel + 1
          return {
            id, disciplinaId, parentId, nome: it.nome, status: 'pendente', notas: '',
            concursoId: get().concursoAtivoId, criadoEm: new Date().toISOString(),
            ...(it.teoriaId ? { teoriaId: it.teoriaId } : {}),
          }
        })
        set((s) => ({ topicos: [...s.topicos, ...novos] }))
      },

      removeTopico: (id) =>
        set((s) => {
          const ids = new Set([id, ...descendentesDe(s.topicos, id)])
          limparConteudos(s.materiais.filter((m) => ids.has(m.topicoId)))
          return {
            topicos: s.topicos.filter((t) => !ids.has(t.id)),
            revisoes: s.revisoes.filter((r) => !ids.has(r.topicoId)),
            materiais: s.materiais.filter((m) => !ids.has(m.topicoId)),
            exercicios: s.exercicios.filter((e) => !ids.has(e.topicoId)),
            duvidas: s.duvidas.filter((d) => !ids.has(d.topicoId)),
          }
        }),

      removeMaterial: (id) => {
        apagarArquivos([id]).catch(() => {})
        get().remove('materiais', id)
      },

      /** Ao estudar um tópico ainda não iniciado, ele passa para "estudando" */
      iniciarTopico: (id) => {
        const t = get().topicos.find((x) => x.id === id)
        if (t?.status === 'pendente') get().setStatusTopico(id, 'estudando')
      },

      /** Responde uma questão da sala de estudo e soma no lançamento de questões do dia (um por tópico/dia) */
      responderExercicio: (id, resposta) => {
        const ex = get().exercicios.find((e) => e.id === id)
        if (!ex || ex.resposta != null) return
        const acertou = resposta === ex.correta
        const agora = new Date().toISOString()
        get().update('exercicios', id, { resposta, acertou, respondidaEm: agora, tentativas: (ex.tentativas || 0) + 1 })
        const hoje = diaKey()
        const log = get().questoes.find((q) => q.origem === 'sala' && q.topicoId === ex.topicoId && diaKey(q.data) === hoje)
        if (log) get().update('questoes', log.id, { total: log.total + 1, acertos: log.acertos + (acertou ? 1 : 0), data: agora })
        else
          get().add('questoes', {
            concursoId: ex.concursoId, disciplinaId: ex.disciplinaId, topicoId: ex.topicoId,
            total: 1, acertos: acertou ? 1 : 0, fonte: 'Sala de estudo', origem: 'sala', data: agora,
          })
        get().iniciarTopico(ex.topicoId)
      },

      setStatusTopico: (id, status) => {
        get().update('topicos', id, { status, concluidoEm: status === 'concluido' ? new Date().toISOString() : null })
        if (status === 'concluido') get().agendarRevisoes(id)
      },

      /* Revisões espaçadas */
      agendarRevisoes: (topicoId, intervalos = INTERVALOS_REVISAO) => {
        const s = get()
        const topico = s.topicos.find((t) => t.id === topicoId)
        if (!topico) return
        if (s.revisoes.some((r) => r.topicoId === topicoId && !r.feita)) return
        const hoje = diaKey()
        get().addMuitos(
          'revisoes',
          intervalos.map((dias, i) => ({
            topicoId,
            disciplinaId: topico.disciplinaId,
            concursoId: topico.concursoId,
            dataPrevista: somaDias(hoje, dias),
            etapa: i + 1,
            feita: false,
          }))
        )
      },

      /* Flashcards (Leitner) */
      responderFlashcard: (id, resultado) => {
        const card = get().flashcards.find((f) => f.id === id)
        if (!card) return
        const max = INTERVALOS_LEITNER.length - 1
        const caixa = resultado === 'errei' ? 1 : Math.min(max, card.caixa + (resultado === 'facil' ? 2 : 1))
        get().update('flashcards', id, {
          caixa,
          proximaRevisao: somaDias(diaKey(), INTERVALOS_LEITNER[caixa]),
          acertos: (card.acertos || 0) + (resultado === 'errei' ? 0 : 1),
          erros: (card.erros || 0) + (resultado === 'errei' ? 1 : 0),
        })
      },

      /* ───── Teoria e provas anteriores ligadas ao resto da plataforma ───── */

      /** Traz para o store (uma vez) as tentativas e os tópicos lidos que ficavam soltos no localStorage */
      absorverLegado: () => {
        const patch = {}
        for (const [col, chave] of Object.entries(LEGADO)) {
          let antigo = null
          try {
            antigo = JSON.parse(localStorage.getItem(chave))
            localStorage.removeItem(chave)
          } catch {
            /* sem storage */
          }
          if (!Array.isArray(antigo) || !antigo.length) continue
          const atual = get()[col]
          patch[col] = LEGADO_IDS.has(col) ? [...new Set([...atual, ...antigo])] : [...atual, ...antigo.filter((a) => !atual.some((x) => x.id === a.id))]
        }
        if (Object.keys(patch).length) set(patch)
      },

      marcarTeoriaLida: (id, lido) =>
        set((s) => ({ teoriaLidos: lido ? [...new Set([...s.teoriaLidos, id])] : s.teoriaLidos.filter((x) => x !== id) })),

      ocultarQuestao: (id) => set((s) => ({ questoesOcultas: [...new Set([...s.questoesOcultas, id])] })),

      /**
       * Resposta a uma questão discursiva, já corrigida pelo espelho (nota = soma dos quesitos − desconto de língua).
       * Se a matéria está no edital do concurso ativo:
       * - o tempo de escrita vira sessão de questões (horas, ciclo, meta da semana);
       * - nota abaixo de 60% agenda revisão do tópico do edital para amanhã (se não houver uma pendente).
       */
      registrarDiscursiva: ({ discursiva, texto, notas, desconto = 0, minutos = 0, linhas = 0 }) => {
        const v = vinculosDoConcurso(get())
        const agora = new Date().toISOString()
        const bruto = notas.reduce((a, n) => a + (Number(n) || 0), 0)
        const nota = Math.max(0, Math.round((bruto - desconto) * 100) / 100)
        const resposta = {
          id: uid(),
          discursivaId: discursiva.id,
          titulo: discursiva.titulo,
          disciplina: discursiva.disciplina,
          assunto: discursiva.assunto || '',
          tipo: discursiva.tipo,
          texto,
          notas,
          desconto,
          nota,
          maximo: discursiva.pontos,
          linhas,
          minutos,
          data: agora,
          integracao: { concursoId: v.cid, disciplinaId: null, sessao: false, revisao: false },
        }
        const { disciplina, topico } = v.cid ? v.doItem(discursiva) : { disciplina: null, topico: null }
        if (disciplina) {
          const marca = { origem: 'discursiva', respostaId: resposta.id }
          resposta.integracao.disciplinaId = disciplina.id
          if (minutos > 0) {
            get().add('sessoes', { disciplinaId: disciplina.id, topicoId: topico?.id || null, tipo: 'questoes', minutos, data: agora, obs: `Discursiva: ${discursiva.titulo}`, ...marca })
            resposta.integracao.sessao = true
          }
          const pendente = topico && get().revisoes.some((r) => r.topicoId === topico.id && !r.feita)
          if (topico && !pendente && discursiva.pontos > 0 && nota / discursiva.pontos < 0.6) {
            get().add('revisoes', {
              disciplinaId: disciplina.id,
              topicoId: topico.id,
              dataPrevista: somaDias(diaKey(), 1),
              etapa: null,
              feita: false,
              motivo: `Discursiva com ${Math.round((100 * nota) / discursiva.pontos)}%: ${discursiva.titulo}`,
              ...marca,
            })
            resposta.integracao.revisao = true
          }
        }
        set((s) => ({ respostasDiscursivas: [resposta, ...s.respostasDiscursivas].slice(0, 300) }))
        return resposta
      },

      /** Apaga uma resposta discursiva e o que ela lançou (sessão e revisão ainda não feita) */
      removerRespostaDiscursiva: (id) =>
        set((s) => ({
          respostasDiscursivas: s.respostasDiscursivas.filter((r) => r.id !== id),
          sessoes: s.sessoes.filter((x) => x.respostaId !== id),
          revisoes: s.revisoes.filter((x) => x.respostaId !== id || x.feita),
        })),

      /**
       * Põe um item errado na fila de revisão (caixa 1) ou move um item que já está nela:
       * acerto → próxima caixa (ou dominado, se estava na última); erro → volta à caixa 1.
       */
      registrarNaFila: (item, acertou, prova = null) => {
        const hoje = diaKey()
        const agora = new Date().toISOString()
        const atual = get().itensRevisao.find((x) => x.id === item.id)
        if (!atual) {
          if (acertou) return
          const novo = { ...itemDaFila(item, prova), caixa: 1, proximaRevisao: somaDias(hoje, INTERVALOS_ERROS[0]), erros: 1, acertos: 0, dominado: false, criadoEm: agora, ultimaEm: agora }
          set((s) => ({ itensRevisao: [...s.itensRevisao, novo] }))
          return
        }
        const max = INTERVALOS_ERROS.length
        const patch = !acertou
          ? { caixa: 1, proximaRevisao: somaDias(hoje, INTERVALOS_ERROS[0]), erros: (atual.erros || 0) + 1, dominado: false }
          : atual.caixa >= max
            ? { dominado: true, proximaRevisao: null, acertos: (atual.acertos || 0) + 1 }
            : { caixa: atual.caixa + 1, proximaRevisao: somaDias(hoje, INTERVALOS_ERROS[atual.caixa]), acertos: (atual.acertos || 0) + 1 }
        set((s) => ({ itensRevisao: s.itensRevisao.map((x) => (x.id === item.id ? { ...x, ...patch, ultimaEm: agora } : x)) }))
      },

      removerDaFila: (id) => set((s) => ({ itensRevisao: s.itensRevisao.filter((x) => x.id !== id) })),

      /* ───── Trilha gamificada ───── */

      /** Cria ou altera um registro da trilha (patch raso; null apaga o registro) */
      trilhaSalvar: (id, patch) =>
        set((s) => {
          const atual = s.trilha.find((x) => x.id === id)
          if (patch === null) return { trilha: s.trilha.filter((x) => x.id !== id) }
          const novo = { ...(atual || { id }), ...(typeof patch === 'function' ? patch(atual || { id }) : patch), atualizadoEm: new Date().toISOString() }
          return { trilha: atual ? s.trilha.map((x) => (x.id === id ? novo : x)) : [...s.trilha, novo] }
        }),

      /** Apaga todo o progresso de uma trilha */
      trilhaZerar: (trilhaId) => set((s) => ({ trilha: s.trilha.filter((x) => x.trilhaId !== trilhaId) })),

      /**
       * Questão do banco respondida numa lição da trilha: soma no lançamento de questões do dia
       * (disciplina e tópico do edital do concurso ativo, quando a matéria está nele).
       * alvo: { disciplina, assunto, teoria: [{ id, titulo }] }
       */
      responderQuestaoTrilha: (alvo, acertou) => {
        const s = get()
        const v = vinculosDoConcurso(s)
        if (!v.cid) return
        const { disciplina, topico } = v.doItem(alvo)
        if (!disciplina) return
        const hoje = diaKey()
        const agora = new Date().toISOString()
        const topicoId = topico?.id || null
        const log = s.questoes.find(
          (q) => q.concursoId === v.cid && q.origem === 'trilha' && q.disciplinaId === disciplina.id && (q.topicoId || null) === topicoId && diaKey(q.data) === hoje
        )
        if (log) get().update('questoes', log.id, { total: log.total + 1, acertos: log.acertos + (acertou ? 1 : 0), data: agora })
        else get().add('questoes', { disciplinaId: disciplina.id, topicoId, total: 1, acertos: acertou ? 1 : 0, fonte: ORIGENS_ITEM.trilha, origem: 'trilha', data: agora })
        if (topicoId) get().iniciarTopico(topicoId)
      },

      /** Tempo de uma etapa da trilha vira sessão de estudo (horas, ciclo, meta da semana) */
      registrarTempoTrilha: (alvo, minutos, tipo = 'teoria') => {
        if (!(minutos >= 1)) return
        const v = vinculosDoConcurso(get())
        if (!v.cid) return
        const { disciplina, topico } = v.doItem(alvo)
        if (!disciplina) return
        get().add('sessoes', { disciplinaId: disciplina.id, topicoId: topico?.id || null, tipo, minutos: Math.round(minutos), data: new Date().toISOString(), obs: `Trilha: ${alvo.assunto}`, origem: 'trilha' })
      },

      /**
       * Situação do tópico do edital ligado a uma lição: 'estudando' ao começar a teoria; 'concluido' ao fechar
       * as três etapas (sem agendar as revisões do edital: a trilha tem a revisão espaçada dela)
       */
      marcarEditalTrilha: (alvo, status) => {
        const v = vinculosDoConcurso(get())
        if (!v.cid) return
        const { topico } = v.doItem(alvo)
        if (!topico || topico.status === 'concluido' || topico.status === status) return
        get().update('topicos', topico.id, { status, concluidoEm: status === 'concluido' ? new Date().toISOString() : null })
      },

      /**
       * Item real respondido fora de uma prova completa (na teoria ou na revisão de erros):
       * move a fila de erros e soma no lançamento de questões do dia (um por origem/tópico/dia).
       */
      responderItemProva: (item, resposta, origem = 'teoria') => {
        const situacao = situacaoItem(item, resposta)
        if (situacao !== 'certo' && situacao !== 'errado') return
        const acertou = situacao === 'certo'
        get().registrarNaFila(item, acertou)
        const s = get()
        const v = vinculosDoConcurso(s)
        const { disciplina, topico } = v.doItem(item)
        if (!disciplina) return
        const hoje = diaKey()
        const agora = new Date().toISOString()
        const topicoId = topico?.id || null
        const log = s.questoes.find(
          (q) => q.concursoId === v.cid && q.origem === origem && q.disciplinaId === disciplina.id && (q.topicoId || null) === topicoId && diaKey(q.data) === hoje
        )
        if (log) get().update('questoes', log.id, { total: log.total + 1, acertos: log.acertos + (acertou ? 1 : 0), data: agora })
        else get().add('questoes', { disciplinaId: disciplina.id, topicoId, total: 1, acertos: acertou ? 1 : 0, fonte: ORIGENS_ITEM[origem] || origem, origem, data: agora })
        if (topicoId) get().iniciarTopico(topicoId)
      },

      /**
       * Prova anterior finalizada. Além de guardar a tentativa:
       * - lança as questões por disciplina/tópico do edital (Questões e Estatísticas);
       * - registra um simulado (Simulados e Painel) e o tempo de prova como sessão (Cronômetro e ciclo);
       * - agenda revisão para amanhã dos tópicos do edital em que houve erro;
       * - põe os itens errados na fila de revisão de erros.
       * Matérias que não estão no edital do concurso ativo só entram na fila de erros.
       */
      registrarTentativaProva: ({ tentativa, prova }) => {
        const v = vinculosDoConcurso(get())
        const agora = new Date().toISOString()
        const hoje = diaKey()
        const itens = prova.itens.map((it) => ({ it, situacao: situacaoItem(it, tentativa.respostas[it.numero]) }))
        const integracao = { concursoId: v.cid, questoes: 0, foraDoEdital: [], fila: 0, revisoes: 0, simuladoId: null, minutos: 0 }

        if (v.cid) {
          const grupos = {}
          const porDisc = {}
          const fora = new Set()
          for (const { it, situacao } of itens) {
            if (situacao === 'anulado') continue
            const { disciplina, topico } = v.doItem(it)
            if (!disciplina) {
              fora.add(it.disciplina)
              continue
            }
            const r = (porDisc[disciplina.id] ||= { disciplinaId: disciplina.id, total: 0, acertos: 0, brancos: 0 })
            r.total++
            if (situacao === 'certo') r.acertos++
            if (situacao === 'branco') {
              r.brancos++
              continue
            }
            const g = (grupos[`${disciplina.id}|${topico?.id || ''}`] ||= { disciplinaId: disciplina.id, topicoId: topico?.id || null, total: 0, acertos: 0, erros: 0 })
            g.total++
            if (situacao === 'certo') g.acertos++
            else g.erros++
          }
          integracao.foraDoEdital = [...fora]

          const fonte = `Prova anterior: ${prova.titulo}`
          const lancamentos = Object.values(grupos)
          get().addMuitos('questoes', lancamentos.map(({ erros, ...g }) => ({ ...g, fonte, origem: 'prova', tentativaId: tentativa.id, data: agora })))
          integracao.questoes = lancamentos.reduce((a, g) => a + g.total, 0)

          const resultados = Object.values(porDisc)
          // "Refazer só os erros" não é simulado: entra nas questões, no tempo e na fila, mas não no histórico de simulados
          if (resultados.length && !tentativa.numeros?.length) {
            const sim = get().add('simulados', {
              nome: prova.titulo,
              data: hoje,
              banca: prova.banca || '',
              modo: prova.estilo === 'certo_errado' ? 'cebraspe' : 'normal',
              duracaoMin: tentativa.duracaoMin || 0,
              obs: 'Prova anterior real, feita em Provas anteriores.',
              resultados,
              origem: 'prova',
              tentativaId: tentativa.id,
              provaId: prova.id,
            })
            integracao.simuladoId = sim.id
          }
          if (resultados.length) {
            // O tempo de prova vira sessão (tipo simulado), dividida entre as matérias; pausas longas não contam
            const total = resultados.reduce((a, r) => a + r.total, 0)
            const respondidos = resultados.reduce((a, r) => a + r.total - r.brancos, 0)
            const minutos = Math.min(tentativa.duracaoMin || 0, respondidos * 3)
            if (minutos >= 1) {
              const sessoes = resultados
                .map((r) => ({ disciplinaId: r.disciplinaId, topicoId: null, tipo: 'simulado', minutos: Math.round((minutos * r.total) / total), data: agora, obs: fonte, origem: 'prova', tentativaId: tentativa.id }))
                .filter((x) => x.minutos >= 1)
              get().addMuitos('sessoes', sessoes)
              integracao.minutos = sessoes.reduce((a, x) => a + x.minutos, 0)
            }
          }

          for (const g of lancamentos) {
            if (!g.erros || !g.topicoId) continue
            if (get().revisoes.some((r) => r.topicoId === g.topicoId && !r.feita)) continue
            get().add('revisoes', { disciplinaId: g.disciplinaId, topicoId: g.topicoId, dataPrevista: somaDias(hoje, 1), etapa: null, feita: false, motivo: `${g.erros} erro(s) em ${prova.titulo}` })
            integracao.revisoes++
          }
        }

        for (const { it, situacao } of itens) {
          if (situacao === 'errado') {
            get().registrarNaFila(it, false, prova)
            integracao.fila++
          } else if (situacao === 'certo') {
            get().registrarNaFila(it, true, prova)
          }
        }

        const salva = { ...tentativa, integracao }
        set((st) => ({ tentativasProva: [salva, ...st.tentativasProva.filter((t) => t.id !== salva.id)].slice(0, 100) }))
        return salva
      },

      /**
       * Simulado do banco (questoesFeitas = as questões com a resposta dada) ou registrado de fora (só os resultados).
       * Além do histórico de simulados:
       * - lança as questões por disciplina e, no do banco, por tópico do edital (Questões, Estatísticas, pontos fracos);
       * - a duração vira sessão do tipo simulado, dividida entre as matérias (horas, ciclo, sequência, meta da semana);
       * - no do banco, agenda revisão para amanhã dos tópicos do edital em que houve erro.
       * Os lançamentos ficam marcados com simuladoId: editar ou excluir o simulado refaz ou apaga junto.
       */
      registrarSimulado: (dados, questoesFeitas = null) => {
        const sim = get().add('simulados', dados)
        get().lancarSimulado(sim, questoesFeitas)
        return get().simulados.find((s) => s.id === sim.id) || sim
      },

      /** Simulado externo editado: os lançamentos antigos dão lugar aos do resultado novo */
      atualizarSimulado: (id, patch) => {
        get().update('simulados', id, patch)
        get().limparLancamentosSimulado(id)
        const sim = get().simulados.find((s) => s.id === id)
        if (sim) get().lancarSimulado(sim)
      },

      removerSimulado: (id) => {
        get().limparLancamentosSimulado(id)
        get().remove('simulados', id)
      },

      limparLancamentosSimulado: (id) =>
        set((s) => ({
          questoes: s.questoes.filter((q) => q.simuladoId !== id),
          sessoes: s.sessoes.filter((x) => x.simuladoId !== id),
          revisoes: s.revisoes.filter((r) => r.simuladoId !== id || r.feita),
        })),

      lancarSimulado: (sim, questoesFeitas = null) => {
        const hoje = diaKey()
        // Externo com data passada: os lançamentos ficam no dia do simulado
        const data = sim.data && sim.data !== hoje ? new Date(`${sim.data}T12:00`).toISOString() : new Date().toISOString()
        const fonte = `Simulado: ${sim.nome}`
        const marca = { origem: 'simulado', simuladoId: sim.id, concursoId: sim.concursoId }
        const resultados = (sim.resultados || []).filter((r) => Number(r.total) > 0)

        let lancamentos
        if (questoesFeitas) {
          const topicosDe = {}
          const grupos = {}
          for (const q of questoesFeitas) {
            if (q.resposta == null || !q.disciplinaId) continue
            topicosDe[q.disciplinaId] ||= get().topicos.filter((t) => t.disciplinaId === q.disciplinaId)
            const topico = q.assunto ? acharTopico({ assunto: q.assunto }, topicosDe[q.disciplinaId]) : null
            const g = (grupos[`${q.disciplinaId}|${topico?.id || ''}`] ||= { disciplinaId: q.disciplinaId, topicoId: topico?.id || null, total: 0, acertos: 0, erros: 0 })
            g.total++
            if (q.resposta === q.correta) g.acertos++
            else g.erros++
          }
          lancamentos = Object.values(grupos)
        } else {
          lancamentos = resultados
            .map((r) => ({ disciplinaId: r.disciplinaId, topicoId: null, total: Number(r.total) - (Number(r.brancos) || 0), acertos: Number(r.acertos) || 0, erros: 0 }))
            .filter((g) => g.total > 0)
        }
        get().addMuitos('questoes', lancamentos.map(({ erros, ...g }) => ({ ...g, ...marca, fonte, data })))

        // Tempo: no do banco, no máximo 5 min por questão respondida (um simulado esquecido aberto não vira horas de estudo)
        const total = resultados.reduce((a, r) => a + Number(r.total), 0)
        const respondidas = lancamentos.reduce((a, g) => a + g.total, 0)
        const minutos = Math.min(Number(sim.duracaoMin) || 0, questoesFeitas ? respondidas * 5 : Infinity)
        if (minutos >= 1 && total) {
          get().addMuitos(
            'sessoes',
            resultados
              .map((r) => ({ disciplinaId: r.disciplinaId, topicoId: null, tipo: 'simulado', minutos: Math.round((minutos * Number(r.total)) / total), data, obs: fonte, ...marca }))
              .filter((x) => x.minutos >= 1)
          )
        }

        for (const g of lancamentos) {
          if (!g.erros || !g.topicoId) continue
          if (get().revisoes.some((r) => r.topicoId === g.topicoId && !r.feita)) continue
          get().add('revisoes', { disciplinaId: g.disciplinaId, topicoId: g.topicoId, dataPrevista: somaDias(hoje, 1), etapa: null, feita: false, motivo: `${g.erros} erro(s) em ${sim.nome}`, ...marca })
        }
      },

      /* Cronômetro global (persiste entre páginas e recarregamentos) */
      timerConfig: (patch) => set((s) => ({ timer: { ...s.timer, ...patch } })),
      timerIniciar: () => set((s) => ({ timer: { ...s.timer, inicio: Date.now() } })),
      timerPausar: () =>
        set((s) => (s.timer.inicio ? { timer: { ...s.timer, acumulado: s.timer.acumulado + Date.now() - s.timer.inicio, inicio: null } } : {})),
      timerZerar: () => set((s) => ({ timer: { ...s.timer, inicio: null, acumulado: 0 } })),

      /* Ciclo de estudos */
      completarRodadaCiclo: () => {
        const c = get().concursos.find((x) => x.id === get().concursoAtivoId)
        if (!c) return
        get().updateConcurso(c.id, { ciclo: { ...c.ciclo, rodadas: (c.ciclo.rodadas || 0) + 1, rodadaInicio: new Date().toISOString() } })
      },

      /* Backup */
      exportar: () => {
        const s = get()
        return {
          versao: 2,
          exportadoEm: new Date().toISOString(),
          concursos: s.concursos,
          concursoAtivoId: s.concursoAtivoId,
          ...Object.fromEntries([...COLECOES, ...GLOBAIS].map((c) => [c, s[c]])),
        }
      },
      importar: (dados) => {
        if (!dados || !Array.isArray(dados.concursos)) throw new Error('Arquivo inválido')
        const s = get()
        set({
          ...estadoInicial(),
          timer: s.timer, // o cronômetro é deste aparelho: importar não o interrompe
          concursos: dados.concursos,
          concursoAtivoId: dados.concursoAtivoId || dados.concursos[0]?.id || null,
          ...Object.fromEntries(COLECOES.map((c) => [c, Array.isArray(dados[c]) ? dados[c] : []])),
          // Backups antigos não têm teoria/provas: mantém o que já existe neste navegador
          ...Object.fromEntries(GLOBAIS.map((c) => [c, Array.isArray(dados[c]) ? dados[c] : s[c]])),
        })
      },
      resetar: () => {
        apagarTodosArquivos().catch(() => {})
        set(estadoInicial())
      },
      /** Ao sair da conta: esvazia o store deste navegador (os dados continuam na conta; PDFs ficam no IndexedDB) */
      limparLocal: () => set(estadoInicial()),
    }),
    {
      name: 'mk_estudos',
      version: 2,
      // Migra a versão simples anterior (matérias + tópicos planos)
      migrate: (antigo, versao) => {
        if (versao >= 2 || !antigo) return antigo
        const base = estadoInicial()
        if (!antigo.materias?.length) return base
        const concurso = novoConcurso({ nome: 'Meu concurso' })
        const cid = concurso.id
        return {
          ...base,
          concursos: [concurso],
          concursoAtivoId: cid,
          disciplinas: antigo.materias.map((m) => ({ id: m.id, concursoId: cid, nome: m.nome, cor: m.cor, peso: 1, dificuldade: 2, qtdQuestoes: 0 })),
          topicos: antigo.materias.flatMap((m) =>
            m.topicos.map((t) => ({ id: t.id, concursoId: cid, disciplinaId: m.id, parentId: null, nome: t.nome, status: t.feito ? 'concluido' : 'pendente', notas: '' }))
          ),
          sessoes: (antigo.sessoes || []).map((s) => ({ id: s.id, concursoId: cid, disciplinaId: s.materiaId, minutos: s.minutos, data: s.data, tipo: 'teoria' })),
          questoes: (antigo.questoes || []).map((q) => ({ id: q.id, concursoId: cid, disciplinaId: q.materiaId, total: q.total, acertos: q.acertos, data: q.data })),
        }
      },
      partialize: (s) => ({
        concursos: s.concursos,
        concursoAtivoId: s.concursoAtivoId,
        timer: s.timer,
        ...Object.fromEntries([...COLECOES, ...GLOBAIS].map((c) => [c, s[c]])),
      }),
    }
  )
)

/** Dados já filtrados pelo concurso ativo */
export function useConcurso() {
  const s = useEstudosStore()
  return useMemo(() => {
    const id = s.concursoAtivoId
    const f = (arr) => arr.filter((x) => x.concursoId === id)
    const disciplinas = f(s.disciplinas)
    return {
      concurso: s.concursos.find((c) => c.id === id) || null,
      disciplinas,
      disciplinaPorId: Object.fromEntries(disciplinas.map((d) => [d.id, d])),
      topicos: f(s.topicos),
      topicoPorId: Object.fromEntries(f(s.topicos).map((t) => [t.id, t])),
      sessoes: f(s.sessoes),
      questoes: f(s.questoes),
      revisoes: f(s.revisoes),
      simulados: f(s.simulados),
      flashcards: f(s.flashcards),
      notas: f(s.notas),
      materiais: f(s.materiais),
      exercicios: f(s.exercicios),
      duvidas: f(s.duvidas),
    }
  }, [s])
}
