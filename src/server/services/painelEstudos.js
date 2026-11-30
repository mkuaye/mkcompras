/**
 * Indicadores do progresso de cada login, para a página de admin (só o master vê).
 * Calculados aqui a partir do JSON de progresso, para não mandar o progresso inteiro de todos para o navegador.
 * Dias contados no fuso de Brasília.
 */

const formatoDia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });

/** "YYYY-MM-DD" no fuso de Brasília (datas que já são só o dia ficam como estão) */
export function diaDe(valor) {
  if (!valor || (typeof valor !== 'string' && typeof valor !== 'number')) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return valor;
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? null : formatoDia.format(d);
}

const somaDias = (dia, n) => {
  const [y, m, d] = dia.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

const num = (v) => Number(v) || 0;
const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
// O progresso vem do navegador de cada aluno: itens nulos ou campos de tipo errado não podem derrubar o painel do master
const lista = (d, k) => (Array.isArray(d?.[k]) ? d[k].filter((x) => x != null) : []);
const txt = (v, max = 200) => (v == null || typeof v === 'object' ? '' : String(v).slice(0, max));
const de = (mapa, k) => (typeof k === 'string' && Object.hasOwn(mapa, k) ? mapa[k] : '');
const dataOuNulo = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, 40) : null);

/** Tópicos sem subtópicos (como no edital verticalizado) */
function folhas(topicos) {
  const comFilhos = new Set(topicos.map((t) => t.parentId).filter(Boolean));
  return topicos.filter((t) => !comFilhos.has(t.id));
}

function sequencia(diasComEstudo, hoje) {
  let d = diasComEstudo.has(hoje) ? hoje : somaDias(hoje, -1);
  let n = 0;
  while (diasComEstudo.has(d)) {
    n++;
    d = somaDias(d, -1);
  }
  return n;
}

const resumoTentativa = (t) => ({
  id: txt(t.id),
  titulo: txt(t.titulo || t.provaId),
  banca: txt(t.banca),
  data: dataOuNulo(t.data || t.inicio),
  refazer: !!t.numeros?.length,
  certos: num(t.resumo?.certos),
  errados: num(t.resumo?.errados),
  brancos: num(t.resumo?.brancos),
  validos: num(t.resumo?.validos),
  nota: num(t.resumo?.nota),
  pct: num(t.resumo?.pct),
  cebraspe: !!t.resumo?.cebraspe,
  duracaoMin: num(t.duracaoMin),
});

const totaisSimulado = (s) => {
  const r = Array.isArray(s.resultados) ? s.resultados.filter((x) => x != null) : [];
  const total = r.reduce((a, x) => a + num(x.total), 0);
  const acertos = r.reduce((a, x) => a + num(x.acertos), 0);
  return { total, acertos, pct: pct(acertos, total) };
};

/** Resumo de um login para o dashboard e a lista */
export function resumoProgresso(dados, hoje = diaDe(new Date().toISOString()), dias = 30) {
  const sessoes = lista(dados, 'sessoes');
  const questoes = lista(dados, 'questoes');
  const concursos = lista(dados, 'concursos');
  const topicos = lista(dados, 'topicos');
  const d7 = somaDias(hoje, -6);
  const dIni = somaDias(hoje, -(dias - 1));

  const porDia = {};
  const diasComEstudo = new Set();
  let ultima = null;
  const marcar = (valor) => {
    const v = dataOuNulo(valor);
    if (v && (!ultima || v > ultima)) ultima = v;
  };
  const min = { total: 0, d7: 0, d30: 0, hoje: 0 };
  for (const s of sessoes) {
    const d = diaDe(s.data);
    if (!d) continue;
    const m = num(s.minutos);
    diasComEstudo.add(d);
    marcar(s.data);
    min.total += m;
    if (d >= d7) min.d7 += m;
    if (d >= dIni) min.d30 += m;
    if (d === hoje) min.hoje += m;
    if (d >= dIni) (porDia[d] ||= { minutos: 0, questoes: 0, acertos: 0 }).minutos += m;
  }
  const q = { total: 0, acertos: 0, d7: 0, acertos7: 0, d30: 0, acertos30: 0 };
  for (const x of questoes) {
    const d = diaDe(x.data);
    const t = num(x.total);
    const a = num(x.acertos);
    q.total += t;
    q.acertos += a;
    if (!d) continue;
    diasComEstudo.add(d);
    marcar(x.data);
    if (d >= d7) {
      q.d7 += t;
      q.acertos7 += a;
    }
    if (d >= dIni) {
      q.d30 += t;
      q.acertos30 += a;
      const p = (porDia[d] ||= { minutos: 0, questoes: 0, acertos: 0 });
      p.questoes += t;
      p.acertos += a;
    }
  }
  const tentativas = lista(dados, 'tentativasProva');
  tentativas.forEach((t) => marcar(t.data));

  const ativo = concursos.find((c) => c.id === dados?.concursoAtivoId) || concursos[0] || null;
  const fila = lista(dados, 'itensRevisao');
  const revisoes = lista(dados, 'revisoes');
  const provasCompletas = tentativas.filter((t) => !t.numeros?.length);

  return {
    concursoAtivo: ativo ? { id: txt(ativo.id), nome: txt(ativo.nome), banca: txt(ativo.banca), dataProva: txt(ativo.dataProva, 20) } : null,
    concursos: concursos
      .filter((c) => !c.arquivado)
      .map((c) => {
        const f = folhas(topicos.filter((t) => t.concursoId === c.id));
        const feitos = f.filter((t) => t.status === 'concluido').length;
        return { id: txt(c.id), nome: txt(c.nome), banca: txt(c.banca), dataProva: txt(c.dataProva, 20), topicos: f.length, topicosFeitos: feitos, pct: pct(feitos, f.length) };
      }),
    minutos: min,
    questoes: { ...q, pct: pct(q.acertos, q.total), pct7: pct(q.acertos7, q.d7), pct30: pct(q.acertos30, q.d30) },
    diasAtivos7: [...diasComEstudo].filter((d) => d >= d7).length,
    diasAtivos30: [...diasComEstudo].filter((d) => d >= dIni).length,
    sequencia: sequencia(diasComEstudo, hoje),
    ultimaAtividade: ultima,
    porDia: Array.from({ length: dias }, (_, i) => {
      const d = somaDias(dIni, i);
      return { dia: d, ...(porDia[d] || { minutos: 0, questoes: 0, acertos: 0 }) };
    }),
    provas: {
      feitas: provasCompletas.length,
      mediaPct: provasCompletas.length ? Math.round(provasCompletas.reduce((a, t) => a + num(t.resumo?.pct), 0) / provasCompletas.length) : null,
      ultima: provasCompletas[0] ? resumoTentativa(provasCompletas[0]) : null,
    },
    simulados: lista(dados, 'simulados').length,
    revisoes: {
      pendentes: revisoes.filter((r) => !r.feita && r.dataPrevista && r.dataPrevista <= hoje).length,
      feitas: revisoes.filter((r) => r.feita).length,
    },
    filaErros: {
      ativos: fila.filter((x) => !x.dominado).length,
      hoje: fila.filter((x) => !x.dominado && x.proximaRevisao && x.proximaRevisao <= hoje).length,
      dominados: fila.filter((x) => x.dominado).length,
    },
    teoriaLidos: lista(dados, 'teoriaLidos').length,
    flashcards: lista(dados, 'flashcards').length,
    notas: lista(dados, 'notas').length,
  };
}

/** Detalhe de um login: resumo + matérias de cada concurso, sessões recentes, provas e simulados */
export function detalheProgresso(dados, hoje = diaDe(new Date().toISOString())) {
  const resumo = resumoProgresso(dados, hoje, 60);
  const d30 = somaDias(hoje, -29);
  const concursos = lista(dados, 'concursos');
  const disciplinas = lista(dados, 'disciplinas');
  const topicos = lista(dados, 'topicos');
  const sessoes = lista(dados, 'sessoes');
  const questoes = lista(dados, 'questoes');
  const nomeConcurso = Object.fromEntries(concursos.map((c) => [c.id, txt(c.nome)]));
  const nomeDisc = Object.fromEntries(disciplinas.map((d) => [d.id, txt(d.nome)]));
  const nomeTopico = Object.fromEntries(topicos.map((t) => [t.id, txt(t.nome)]));

  const porConcurso = concursos.map((c) => {
    const discs = disciplinas
      .filter((d) => d.concursoId === c.id)
      .map((d) => {
        const ss = sessoes.filter((s) => s.disciplinaId === d.id);
        const qs = questoes.filter((x) => x.disciplinaId === d.id);
        const f = folhas(topicos.filter((t) => t.disciplinaId === d.id));
        const total = qs.reduce((a, x) => a + num(x.total), 0);
        const acertos = qs.reduce((a, x) => a + num(x.acertos), 0);
        return {
          id: txt(d.id),
          nome: txt(d.nome),
          cor: /^#[0-9a-f]{3,8}$/i.test(d.cor || '') ? d.cor : null,
          minutos: ss.reduce((a, s) => a + num(s.minutos), 0),
          minutos30: ss.filter((s) => (diaDe(s.data) || '') >= d30).reduce((a, s) => a + num(s.minutos), 0),
          questoes: total,
          acertos,
          pct: pct(acertos, total),
          topicos: f.length,
          topicosFeitos: f.filter((t) => t.status === 'concluido').length,
          topicosEstudando: f.filter((t) => t.status === 'estudando').length,
        };
      });
    return { id: txt(c.id), nome: txt(c.nome), banca: txt(c.banca), cargo: txt(c.cargo), dataProva: txt(c.dataProva, 20), arquivado: !!c.arquivado, ativo: c.id === dados?.concursoAtivoId, disciplinas: discs };
  });

  const recentes = [...sessoes]
    .sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')))
    .slice(0, 25)
    .map((s) => ({
      data: dataOuNulo(s.data),
      minutos: num(s.minutos),
      tipo: txt(s.tipo, 30),
      disciplina: de(nomeDisc, s.disciplinaId),
      topico: de(nomeTopico, s.topicoId),
      concurso: de(nomeConcurso, s.concursoId),
    }));

  return {
    ...resumo,
    porConcurso,
    sessoesRecentes: recentes,
    tentativas: lista(dados, 'tentativasProva').slice(0, 50).map(resumoTentativa),
    simuladosLista: [...lista(dados, 'simulados')]
      .sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')))
      .slice(0, 30)
      .map((s) => ({ nome: txt(s.nome), data: dataOuNulo(s.data), banca: txt(s.banca), concurso: de(nomeConcurso, s.concursoId), origem: txt(s.origem, 20), ...totaisSimulado(s) })),
  };
}
