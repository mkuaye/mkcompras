import { diaKey, keyParaData, somaDias } from '../../../store/estudosStore'

/**
 * Motor da trilha gamificada: progresso, XP, ofensiva e cronograma.
 *
 * O progresso fica no store (coleção global `trilha`), um registro por id, para a sincronização com a conta
 * juntar item a item:
 *   "<trilha>:cfg"            { tipo: 'cfg', exam, hpd, off, goal, ordem ('pontos' | 'mundos') }
 *   "<trilha>:l:<lição>"      { tipo: 'licao', t, q, r, f (datas YYYY-MM-DD), qa: { n, a }, erradas: [chave], card: { lv, due }, part: { m, last, d } }
 *   "<trilha>:b:<mundo>"      { tipo: 'boss', s (% de acerto), d }
 *   "<trilha>:d:<dia>"        { tipo: 'dia', rv (revisões espaçadas), px (partes de teoria), sess (sessões completas) }
 * Lição comum tem três etapas (t = aprender, q = praticar, r = revisar em 24 h); a externa tem uma (f).
 */

export const XPS = { t: 10, q: 15, r: 10, f: 30 }
export const W = { t: 0.55, q: 0.35, r: 0.1 }
/** Intervalos (dias) da revisão espaçada de cada lição, por nível */
export const LAD = [1, 3, 7, 16, 35]
export const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
export const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
export const CFG_PADRAO = { hpd: 3, off: 0, goal: 30 }

export const ids = {
  cfg: (tid) => `${tid}:cfg`,
  licao: (tid, lid) => `${tid}:l:${lid}`,
  boss: (tid, mid) => `${tid}:b:${mid}`,
  dia: (tid, d) => `${tid}:d:${d}`,
}

export const fmtDia = (key) => {
  const d = keyParaData(key)
  return `${d.getDate()} ${MES[d.getMonth()]}`
}

/** 2.5 → "2h30"; 0.25 → "15 min" */
export const hm = (h) => {
  h = Math.max(0, h || 0)
  if (h < 1) return `${Math.round(h * 60)} min`
  const H = Math.floor(h)
  const M = Math.round((h - H) * 60)
  return M ? `${H}h${String(M).padStart(2, '0')}` : `${H}h`
}

export const diasAte = (key, de = diaKey()) => Math.round((keyParaData(key) - keyParaData(de)) / 86400000)

/** Lições, atividades externas e o simulado de cada mundo, na ordem da trilha */
export function montarNos(trilha) {
  const nos = []
  trilha.mundos.forEach((m, mi) => {
    m.licoes.forEach((l) => nos.push({ ...l, tipo: l.tipo || 'licao', teoriaInfo: l.teoriaInfo || [], mundo: m, mi }))
    nos.push({
      tipo: 'boss',
      id: m.id,
      d: 'SI',
      titulo: `Simulado do mundo ${mi + 1}`,
      horas: m.simulado?.horas || 1.5,
      questoes: m.simulado?.questoes || 20,
      mundo: m,
      mi,
    })
  })
  nos.forEach((n, i) => (n.o = i))
  return nos
}

/** A trilha traz os pontos de cada disciplina na prova (peso × questões do edital)? */
export const temPontos = (trilha) => Object.values(trilha.disciplinas || {}).some((d) => Number(d.pontos) > 0)

/**
 * Ordem de estudo das lições.
 * - 'mundos': a ordem do caminho, mundo a mundo.
 * - 'pontos': em duas voltas. Na primeira, todas as disciplinas cobrem a base (cerca de 40% das horas de cada uma),
 *   avançando num ritmo proporcional aos pontos que valem na prova, para nenhuma ficar zerada. Na segunda, o resto
 *   avança priorizando com força as disciplinas que rendem mais pontos por hora de estudo (peso ao cubo, ainda
 *   intercalando): se o tempo não der, o que fica para depois da prova são as lições que rendem menos pontos por hora. Dentro de cada disciplina a ordem do caminho se mantém; o simulado
 *   de cada mundo vem depois da última lição dele; as atividades da reta final, no fim.
 */
export function ordemDeEstudo(trilha, nos, modo = 'mundos') {
  if (modo !== 'pontos' || !temPontos(trilha)) return nos
  const licoes = nos.filter((n) => n.tipo === 'licao')
  const filas = {}
  licoes.forEach((n) => (filas[n.d] ||= []).push(n))
  const horasDe = Object.fromEntries(Object.entries(filas).map(([c, f]) => [c, f.reduce((a, n) => a + n.horas, 0)]))
  const comPontos = Object.keys(filas).map((c) => Number(trilha.disciplinas[c]?.pontos) || 0).filter((x) => x > 0).sort((a, b) => a - b)
  const mediana = comPontos[Math.floor(comPontos.length / 2)] || 1
  const pontosDe = (c) => Number(trilha.disciplinas[c]?.pontos) || mediana

  // divide cada disciplina em base (primeiros ~40% das horas, ao menos uma lição) e resto
  const base = {}
  const resto = {}
  for (const [c, f] of Object.entries(filas)) {
    let h = 0
    base[c] = []
    resto[c] = []
    for (const n of f) {
      if (!base[c].length || h + n.horas / 2 <= horasDe[c] * 0.4) {
        base[c].push(n)
        h += n.horas
      } else resto[c].push(n)
    }
  }

  // "stride scheduling": cada disciplina anda horas/peso a cada lição; a de menor passo estuda a seguir
  const intercalar = (grupos, peso) => {
    const passo = Object.fromEntries(Object.keys(grupos).map((c) => [c, 0]))
    const saida = []
    for (;;) {
      const c = Object.keys(grupos)
        .filter((x) => grupos[x].length)
        .sort((a, b) => passo[a] - passo[b] || peso(b) - peso(a))[0]
      if (!c) return saida
      const n = grupos[c].shift()
      passo[c] += n.horas / peso(c)
      saida.push(n)
    }
  }
  const sequencia = [...intercalar(base, pontosDe), ...intercalar(resto, (c) => (pontosDe(c) / horasDe[c]) ** 3)]

  const ordem = []
  const restantesNoMundo = {}
  licoes.forEach((n) => (restantesNoMundo[n.mi] = (restantesNoMundo[n.mi] || 0) + 1))
  const bossDo = Object.fromEntries(nos.filter((n) => n.tipo === 'boss').map((n) => [n.mi, n]))
  for (const n of sequencia) {
    ordem.push(n)
    if (--restantesNoMundo[n.mi] === 0 && bossDo[n.mi]) ordem.push(bossDo[n.mi])
  }
  // mundos sem lição comum (só atividades) e as atividades externas ficam no fim, na ordem do caminho
  const usados = new Set(ordem)
  nos.filter((n) => !usados.has(n)).forEach((n) => ordem.push(n))
  return ordem.map((n, o) => ({ ...n, o }))
}

/** Registros do store → progresso da trilha */
export function lerProgresso(registros, trilha) {
  const p = { cfg: { exam: trilha.provaEstimada || '', ...CFG_PADRAO, ordem: temPontos(trilha) ? 'pontos' : 'mundos' }, licoes: {}, boss: {}, dias: {} }
  for (const r of registros || []) {
    if (r.trilhaId !== trilha.id) continue
    if (r.tipo === 'cfg') Object.assign(p.cfg, Object.fromEntries(Object.entries(r).filter(([k, v]) => ['exam', 'hpd', 'off', 'goal', 'ordem'].includes(k) && v != null)))
    else if (r.tipo === 'licao') p.licoes[r.licaoId] = r
    else if (r.tipo === 'boss') p.boss[r.mundoId] = r
    else if (r.tipo === 'dia') p.dias[r.dia] = r
  }
  return p
}

export const recDe = (p, n) => (n.tipo === 'boss' ? p.boss[n.id] : p.licoes[n.id]) || {}
export const etapasFeitas = (p, n) => {
  const r = recDe(p, n)
  if (n.tipo === 'boss') return r.d ? 1 : 0
  if (n.tipo === 'externa') return r.f ? 1 : 0
  return (r.t ? 1 : 0) + (r.q ? 1 : 0) + (r.r ? 1 : 0)
}
export const totalEtapas = (n) => (n.tipo === 'licao' ? 3 : 1)
export const feito = (p, n) => etapasFeitas(p, n) === totalEtapas(n)

/** XP, horas, dias com estudo, ofensiva atual e recorde, nível */
export function derivar(p, nos) {
  let xp = 0
  let h = 0
  const dias = {}
  const somar = (d, g) => {
    if (!d) return
    xp += g
    dias[d] = (dias[d] || 0) + g
  }
  for (const n of nos) {
    const r = recDe(p, n)
    if (n.tipo === 'boss') {
      if (r.d) {
        somar(r.d, 50 + (r.s >= 75 ? 25 : 0))
        h += n.horas
      }
    } else if (n.tipo === 'externa') {
      if (r.f) {
        somar(r.f, XPS.f)
        h += n.horas
      }
    } else {
      for (const k of ['t', 'q', 'r'])
        if (r[k]) {
          somar(r[k], XPS[k])
          h += n.horas * W[k]
        }
    }
  }
  for (const [d, r] of Object.entries(p.dias)) somar(d, 5 * ((r.rv || 0) + (r.px || 0)))
  const hoje = diaKey()
  // O dia de folga semanal sem estudo não interrompe a ofensiva (e, estudado, conta como os outros)
  const off = Number(p.cfg?.off)
  const folga = (k) => off >= 0 && keyParaData(k).getDay() === off
  let streak = 0
  let d = dias[hoje] ? hoje : somaDias(hoje, -1)
  for (;;) {
    if (dias[d]) streak++
    else if (!folga(d)) break
    d = somaDias(d, -1)
  }
  let best = 0
  let run = 0
  let prev = null
  for (const k of Object.keys(dias).sort()) {
    const seguido = prev && (somaDias(prev, 1) === k || (folga(somaDias(prev, 1)) && somaDias(prev, 2) === k))
    run = seguido ? run + 1 : 1
    best = Math.max(best, run)
    prev = k
  }
  const lv = Math.floor(Math.sqrt(xp / 40)) + 1
  return { xp, h, dias, streak, best, lv, tx: dias[hoje] || 0, proximoNivel: 40 * lv * lv }
}

export const totalHoras = (nos) => nos.reduce((a, n) => a + n.horas, 0)

/* ───────────── Cronograma ───────────── */

/** Minutos planejados de uma etapa */
export const minutos = (n, k) => (k === 'b' || k === 'f' ? Math.round(n.horas * 60) : Math.max(15, Math.round(n.horas * W[k] * 12) * 5))
const ORDEM_K = { s: 0, r: 1, t: 2, q: 3, f: 4, b: 5 }

/**
 * Distribui as etapas pendentes pelos dias, a partir de hoje, respeitando horas por dia e folga semanal.
 * Revisões de 24 h entram no dia seguinte à teoria; teorias longas são divididas em partes para encher o dia.
 * Devolve { dias: [{ date, off, tasks: [{ k, key, m, done?, part? }] }], completo }.
 */
export function planejar(p, nos, hpd = p.cfg.hpd, limite = 900) {
  const T = diaKey()
  const main = []
  const rq = []
  const tday = {}
  const porId = {}
  for (const n of nos) {
    porId[n.id] = n
    const r = recDe(p, n)
    if (n.tipo === 'boss') {
      if (!r.d) main.push({ k: 'b', key: n.id, m: minutos(n, 'b') })
    } else if (n.tipo === 'externa') {
      if (!r.f) main.push({ k: 'f', key: n.id, m: minutos(n, 'f') })
    } else {
      if (r.t) tday[n.id] = r.t < T ? -1 : 0
      if (!r.t) main.push({ k: 't', key: n.id, m: Math.max(15, minutos(n, 't') - (r.part?.m || 0)) })
      if (!r.q) main.push({ k: 'q', key: n.id, m: minutos(n, 'q') })
      if (!r.r) rq.push({ k: 'r', key: n.id, m: minutos(n, 'r') })
    }
  }
  // O que já foi feito hoje aparece no dia de hoje e consome as horas dele
  const done0 = []
  let used0 = 3 * (p.dias[T]?.rv || 0)
  for (const n of nos) {
    const r = recDe(p, n)
    const ks = n.tipo === 'boss' ? ['b'] : n.tipo === 'externa' ? ['f'] : ['t', 'q', 'r']
    for (const k of ks) {
      const data = k === 'b' ? r.d : r[k]
      if (data === T) {
        done0.push({ k, key: n.id, m: minutos(n, k), done: true })
        used0 += minutos(n, k)
      }
    }
    if (n.tipo === 'licao' && !r.t && r.part?.d === T) {
      done0.push({ k: 't', key: n.id, m: r.part.last, done: true, part: true })
      used0 += r.part.last
    }
  }
  done0.sort((a, b) => porId[a.key].o - porId[b.key].o || ORDEM_K[a.k] - ORDEM_K[b.k])

  const dias = []
  let mi = 0
  for (let d = 0; d < limite && (mi < main.length || rq.length || d === 0); d++) {
    const date = somaDias(T, d)
    const off = Number(p.cfg.off) === keyParaData(date).getDay()
    const dia = { date, off, tasks: d === 0 ? done0.slice() : [] }
    if (!off) {
      const B = hpd * 60
      let used = d === 0 ? used0 : 0
      for (let j = 0; j < rq.length; ) {
        const r = rq[j]
        if (tday[r.key] !== undefined && tday[r.key] < d) {
          dia.tasks.push(r)
          used += r.m
          rq.splice(j, 1)
        } else j++
      }
      while (mi < main.length) {
        const t = main[mi]
        const vazio = !dia.tasks.some((x) => !x.done && x.k !== 'r')
        if (used + t.m <= B * 1.15 || (vazio && used < B && t.k !== 't')) {
          dia.tasks.push(t)
          used += t.m
          if (t.k === 't') tday[t.key] = d
          mi++
        } else {
          const sobra = Math.floor((B - used) / 5) * 5
          if (t.k === 't' && sobra >= 30 && t.m - sobra >= 15) {
            dia.tasks.push({ ...t, m: sobra, part: true })
            t.m -= sobra
          } else if (vazio && used < B) {
            // teoria maior que o dia inteiro: vai toda de uma vez
            dia.tasks.push(t)
            used += t.m
            tday[t.key] = d
            mi++
          }
          break
        }
      }
    }
    dias.push(dia)
  }
  return { dias, completo: mi >= main.length && !rq.length }
}

export function terminoPrevisto(plano) {
  for (let i = plano.dias.length - 1; i >= 0; i--) if (plano.dias[i].tasks.some((t) => !t.done)) return plano.dias[i].date
  return null
}

/** "Termina em X", folga até a prova e, se não der, quantas horas por dia seriam necessárias */
export function projecao(p, nos, plano) {
  const f = terminoPrevisto(plano)
  if (!f) return { titulo: 'Trilha completa', texto: 'Todas as lições e simulados concluídos.', nivel: 'ok' }
  const folga = { 0: ', folga aos domingos', 6: ', folga aos sábados' }[p.cfg.off] || ', sem folga'
  const cfg = `${hm(p.cfg.hpd)} por dia${folga}`
  if (!plano.completo) return { titulo: 'Mais de 2 anos', texto: `Com ${cfg}, a trilha não termina a tempo. Aumente as horas diárias.`, nivel: 'ruim' }
  if (!p.cfg.exam) return { titulo: fmtDia(f), texto: `Com ${cfg}. Informe a data da prova para comparar.`, nivel: 'ok' }
  const gap = diasAte(p.cfg.exam, f)
  let precisa = ''
  if (gap < 7) {
    for (let h = p.cfg.hpd + 0.5; h <= 10; h += 0.5) {
      const fim = terminoPrevisto(planejar(p, nos, h))
      if (fim && diasAte(p.cfg.exam, fim) >= 7) {
        precisa = ` Para terminar uma semana antes, estude ${hm(h)} por dia.`
        break
      }
    }
  }
  const quando = gap > 0 ? `${gap} dias antes` : gap === 0 ? 'no dia' : `${-gap} dias depois`
  return { titulo: fmtDia(f), texto: `Com ${cfg}, você termina a trilha ${quando} da prova (${fmtDia(p.cfg.exam)}).${precisa}`, nivel: gap >= 7 ? 'ok' : gap >= 0 ? 'atencao' : 'ruim' }
}

/** Lições cuja etapa de aprender ou praticar só cabe depois da prova, com as horas e as disciplinas delas */
export function foraDoPrazo(p, nos, plano, trilha) {
  if (!p.cfg.exam) return null
  const porId = Object.fromEntries(nos.map((n) => [n.id, n]))
  const ids = new Set()
  for (const d of plano.dias) {
    if (d.date < p.cfg.exam) continue
    for (const t of d.tasks) if (!t.done && (t.k === 't' || t.k === 'q') && porId[t.key]) ids.add(t.key)
  }
  if (!ids.size) return null
  const lista = [...ids].map((id) => porId[id])
  const porDisc = {}
  lista.forEach((n) => (porDisc[n.d] = (porDisc[n.d] || 0) + n.horas))
  const disciplinas = Object.entries(porDisc)
    .sort((a, b) => b[1] - a[1])
    .map(([c]) => trilha.disciplinas[c]?.rotulo || c)
  return { licoes: lista.length, horas: lista.reduce((a, n) => a + n.horas, 0), disciplinas }
}

/** Lições com revisão espaçada vencida (hoje ou antes) */
export function revisoesVencidas(p, nos, limite = 6) {
  const T = diaKey()
  return nos
    .filter((n) => n.tipo === 'licao' && p.licoes[n.id]?.card?.due && p.licoes[n.id].card.due <= T)
    .sort((a, b) => (p.licoes[a.id].card.due < p.licoes[b.id].card.due ? -1 : 1))
    .slice(0, limite)
    .map((n) => ({ k: 's', key: n.id, m: 6 }))
}

export const nomeEtapa = (t) =>
  ({ t: 'Aprender', q: 'Praticar', r: 'Revisão de 24h', s: 'Revisão espaçada', b: 'Simulado', f: 'Atividade', l: 'Reler a teoria', e: 'Refazer as erradas' })[t.k] +
  (t.bloco || t.curta ? ' (10 min)' : t.part ? ' (parte)' : '')

// Sessão de 10 minutos (funções puras, sem o store, para os testes rodarem no Node)
export { PALAVRAS_10MIN, QUESTOES_CURTA, fimDoBloco, tarefaDe10Min } from './sessao10.js'

/** Conquistas: [sigla, nome, conquistada] */
export function conquistas(p, nos, D) {
  const daDisc = (c) => nos.filter((n) => n.d === c && n.tipo === 'licao')
  const tudo = (lista) => lista.length > 0 && lista.every((n) => feito(p, n))
  const mundo = (i) => tudo(nos.filter((n) => n.mi === i))
  const sessoes = Object.values(p.dias).reduce((a, d) => a + (d.sess || 0), 0)
  return [
    ['1º', 'Primeiro passo', D.xp > 0],
    ['S1', 'Primeira sessão completa', sessoes >= 1],
    ['7d', 'Ofensiva de 7 dias', D.best >= 7],
    ['30d', 'Ofensiva de 30 dias', D.best >= 30],
    ['M1', 'Mundo 1 completo', mundo(0)],
    ['CTN', 'CTN dominado', tudo(daDisc('DT'))],
    ['CO', 'Contador de elite', tudo(daDisc('CO'))],
    ['ADU', 'Aduana zerada', tudo([...daDisc('CI'), ...daDisc('LA')])],
    ['75%', 'Simulado acima de 75%', Object.values(p.boss).some((b) => b.s >= 75)],
    ['1k', '1.000 XP', D.xp >= 1000],
    ['AF', 'Trilha completa', nos.every((n) => feito(p, n))],
  ]
}
