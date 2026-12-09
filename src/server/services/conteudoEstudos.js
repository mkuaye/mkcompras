import { createHash } from 'crypto';
import { readdir, readFile } from 'fs/promises';
import { join } from 'path';

/**
 * Teoria e provas anteriores do módulo de Estudos.
 *
 * - data/teoria/*.md: uma matéria por arquivo, em Markdown:
 *     # Matéria
 *     ## Seção
 *     ### Tópico
 *     questoes: pf-2021-agente#29, pf-2021-agente#30   (opcional, logo abaixo do título)
 *     texto do tópico (Markdown; use #### para subtítulos dentro do tópico)
 * - data/provas/*.json: provas reais, com o texto do caderno oficial, o gabarito definitivo e comentários.
 * - data/discursivas/*.json: questões discursivas, com quesitos de correção e padrão de resposta.
 * - data/trilhas/*.json: trilhas gamificadas (mundos → lições), cada lição ligada a tópicos de teoria e a assuntos do banco.
 *
 * Os arquivos são carregados no banco na primeira conexão e recarregados sempre que mudam.
 */

export const SCHEMA_CONTEUDO = [
  `create table if not exists teoria_topicos (
    id text primary key,
    disciplina text not null,
    disciplina_ordem integer not null,
    secao text not null,
    ordem integer not null,
    titulo text not null,
    conteudo text not null,
    questoes jsonb not null default '[]'
  )`,
  `create table if not exists provas (id text primary key, dados jsonb not null)`,
  `create table if not exists provas_itens (
    id text primary key,
    prova_id text not null,
    numero integer not null,
    disciplina text not null,
    assunto text not null,
    dados jsonb not null
  )`,
  `create index if not exists provas_itens_prova_idx on provas_itens (prova_id, numero)`,
  `create table if not exists discursivas (
    id text primary key,
    disciplina text not null,
    disciplina_ordem integer not null,
    ordem integer not null,
    dados jsonb not null
  )`,
  `create table if not exists trilhas (id text primary key, ordem integer not null, dados jsonb not null)`,
];

const dirDados = (pasta) => join(process.env.BANCO_CONTEUDO_DIR || join(process.cwd(), 'data'), pasta);

const slug = (texto) =>
  String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

async function lerPasta(pasta, extensao) {
  let nomes = [];
  try {
    nomes = (await readdir(dirDados(pasta))).filter((n) => n.endsWith(extensao)).sort();
  } catch {
    return [];
  }
  return Promise.all(nomes.map(async (nome) => ({ nome, texto: await readFile(join(dirDados(pasta), nome), 'utf8') })));
}

/** Converte um arquivo de teoria (Markdown) na lista de tópicos */
export function lerArquivoTeoria(texto, nome = '') {
  const topicos = [];
  let disciplina = '';
  let secao = '';
  let atual = null;
  const fechar = () => {
    if (!atual) return;
    atual.conteudo = atual.linhas.join('\n').trim();
    delete atual.linhas;
    topicos.push(atual);
    atual = null;
  };
  for (const linha of texto.replace(/\r\n/g, '\n').split('\n')) {
    if (/^# /.test(linha)) {
      fechar();
      disciplina = linha.slice(2).trim();
    } else if (/^## /.test(linha)) {
      fechar();
      secao = linha.slice(3).trim();
    } else if (/^### /.test(linha)) {
      fechar();
      if (!disciplina || !secao) throw new Error(`${nome}: tópico "${linha}" fora de matéria/seção`);
      const titulo = linha.slice(4).trim();
      atual = { id: `${slug(disciplina)}/${slug(titulo)}`, disciplina, secao, titulo, questoes: [], linhas: [] };
    } else if (atual && !atual.linhas.some((l) => l.trim()) && /^questoes:/i.test(linha.trim())) {
      atual.questoes = linha.split(':').slice(1).join(':').split(',').map((s) => s.trim()).filter(Boolean);
    } else if (atual) {
      atual.linhas.push(linha);
    }
  }
  fechar();
  return topicos;
}

const lerJson = (a) => {
  try {
    return JSON.parse(a.texto);
  } catch (e) {
    throw new Error(`${a.nome}: JSON inválido (${e.message})`);
  }
};

/**
 * Converte um arquivo de data/discursivas na lista de questões discursivas.
 * Formato: { disciplina, banca?, questoes: [{ id, assunto, titulo, tipo?, banca?, enunciado, linhas, tempo?, quesitos: [{ descricao, pontos, esperado }], padrao, fontes? }] }
 * `fontes` ([{ rotulo, url }]) marca a questão como de prova anterior: caderno e espelho oficiais.
 */
export function lerArquivoDiscursivas(arquivo, nome = '') {
  if (!arquivo.disciplina) throw new Error(`${nome}: falta "disciplina"`);
  return (arquivo.questoes || []).map((q, ordem) => ({
    tipo: 'questao',
    banca: arquivo.banca || '',
    ...q,
    disciplina: arquivo.disciplina,
    ordem,
    pontos: (q.quesitos || []).reduce((a, x) => a + (Number(x.pontos) || 0), 0),
  }));
}

/** Lê teoria, provas e discursivas dos arquivos; versao muda quando qualquer arquivo muda */
export async function lerConteudo() {
  const arqTeoria = await lerPasta('teoria', '.md');
  const arqProvas = await lerPasta('provas', '.json');
  const arqDiscursivas = await lerPasta('discursivas', '.json');
  const arqTrilhas = await lerPasta('trilhas', '.json');
  const todos = [...arqTeoria, ...arqProvas, ...arqDiscursivas, ...arqTrilhas];
  const versao = createHash('sha1');
  todos.forEach((a) => versao.update(`${a.nome}\n${a.texto}\n`));

  const teoria = arqTeoria.flatMap((a, i) => lerArquivoTeoria(a.texto, a.nome).map((t, j) => ({ ...t, disciplinaOrdem: i, ordem: j })));
  const provas = arqProvas.map(lerJson);
  const discursivas = arqDiscursivas.flatMap((a, i) => lerArquivoDiscursivas(lerJson(a), a.nome).map((q) => ({ ...q, disciplinaOrdem: i })));
  const trilhas = arqTrilhas.map(lerJson);
  return { versao: todos.length ? versao.digest('hex') : '', teoria, provas, discursivas, trilhas };
}

/** Itens de uma prova, já com o enunciado de grupo (texto de apoio, contexto e comando) */
export function itensDaProva(prova) {
  return (prova.grupos || []).flatMap((g, grupo) =>
    g.itens.map((it) => ({
      ...it,
      id: `${prova.id}#${it.numero}`,
      grupo,
      disciplina: it.disciplina || g.disciplina,
      texto: g.texto || null,
      contexto: g.contexto || null,
      comando: g.comando || null,
    }))
  );
}

/** Dados da prova sem os itens (cabeçalho, fontes e textos de apoio) */
const cabecalho = ({ grupos, ...resto }) => resto;

async function inserirJson(query, sql, linhas) {
  for (let i = 0; i < linhas.length; i += 200) await query(sql, [JSON.stringify(linhas.slice(i, i + 200))]);
}

export async function semearConteudo(query) {
  const { versao, teoria, provas, discursivas, trilhas } = await lerConteudo();
  const [atual] = await query(`select valor from banco_meta where chave = 'conteudo'`);
  if ((atual?.valor || '') === versao) return;

  await query(`delete from teoria_topicos`);
  await query(`delete from provas_itens`);
  await query(`delete from provas`);
  await query(`delete from discursivas`);
  await query(`delete from trilhas`);
  await inserirJson(
    query,
    `insert into trilhas (id, ordem, dados) select id, ordem, dados from jsonb_to_recordset($1::jsonb) as x(id text, ordem int, dados jsonb)`,
    trilhas.map((t, ordem) => ({ id: t.id, ordem, dados: t }))
  );
  await inserirJson(
    query,
    `insert into discursivas (id, disciplina, disciplina_ordem, ordem, dados)
     select id, disciplina, "disciplinaOrdem", ordem, dados
     from jsonb_to_recordset($1::jsonb) as x(id text, disciplina text, "disciplinaOrdem" int, ordem int, dados jsonb)`,
    discursivas.map((q) => ({ id: q.id, disciplina: q.disciplina, disciplinaOrdem: q.disciplinaOrdem, ordem: q.ordem, dados: q }))
  );
  await inserirJson(
    query,
    `insert into teoria_topicos (id, disciplina, disciplina_ordem, secao, ordem, titulo, conteudo, questoes)
     select id, disciplina, "disciplinaOrdem", secao, ordem, titulo, conteudo, questoes
     from jsonb_to_recordset($1::jsonb) as x(id text, disciplina text, "disciplinaOrdem" int, secao text, ordem int, titulo text, conteudo text, questoes jsonb)`,
    teoria
  );
  await inserirJson(
    query,
    `insert into provas (id, dados) select id, dados from jsonb_to_recordset($1::jsonb) as x(id text, dados jsonb)`,
    provas.map((p) => ({ id: p.id, dados: cabecalho(p) }))
  );
  await inserirJson(
    query,
    `insert into provas_itens (id, prova_id, numero, disciplina, assunto, dados)
     select id, prova_id, numero, disciplina, assunto, dados
     from jsonb_to_recordset($1::jsonb) as x(id text, prova_id text, numero int, disciplina text, assunto text, dados jsonb)`,
    provas.flatMap((p) =>
      itensDaProva(p).map((it) => ({ id: it.id, prova_id: p.id, numero: it.numero, disciplina: it.disciplina, assunto: it.assunto || '', dados: it }))
    )
  );
  await query(`insert into banco_meta (chave, valor) values ('conteudo', $1) on conflict (chave) do update set valor = excluded.valor`, [versao]);
  console.log(`conteúdo de estudos: ${teoria.length} tópicos de teoria, ${provas.length} prova(s), ${discursivas.length} discursiva(s) e ${trilhas.length} trilha(s) carregados`);
}

/** Questões discursivas, sem o enunciado completo nem o padrão de resposta (para a lista) */
export async function listarDiscursivas(query) {
  const linhas = await query(`select dados from discursivas order by disciplina_ordem, ordem`);
  return {
    discursivas: linhas.map(({ dados: d }) => ({
      id: d.id,
      disciplina: d.disciplina,
      assunto: d.assunto || '',
      titulo: d.titulo,
      tipo: d.tipo,
      banca: d.banca,
      linhas: d.linhas,
      tempo: d.tempo || null,
      pontos: d.pontos,
      quesitos: (d.quesitos || []).length,
      oficial: Boolean(d.fontes?.length),
    })),
  };
}

/** Uma questão discursiva completa (enunciado, quesitos e padrão de resposta) */
export async function discursivaPorId(query, id) {
  const [l] = await query(`select dados from discursivas where id = $1`, [String(id || '')]);
  return l?.dados || null;
}

/* ───────────── Consultas ───────────── */

/** Matérias → seções → tópicos (sem o texto) */
export async function indiceTeoria(query) {
  const linhas = await query(
    `select id, disciplina, secao, titulo, jsonb_array_length(questoes)::int as questoes
     from teoria_topicos order by disciplina_ordem, ordem`
  );
  const disciplinas = [];
  for (const l of linhas) {
    let d = disciplinas.at(-1);
    if (d?.nome !== l.disciplina) disciplinas.push((d = { nome: l.disciplina, secoes: [] }));
    let s = d.secoes.at(-1);
    if (s?.nome !== l.secao) d.secoes.push((s = { nome: l.secao, topicos: [] }));
    s.topicos.push({ id: l.id, titulo: l.titulo, questoes: l.questoes });
  }
  return { disciplinas };
}

/** Tópicos de teoria que citam cada item: { "prova#numero": [{ id, titulo, disciplina }] } */
async function teoriaDosItens(query, ids) {
  if (!ids.length) return {};
  const linhas = await query(
    `select t.id, t.titulo, t.disciplina, q.item
     from teoria_topicos t cross join lateral jsonb_array_elements_text(t.questoes) as q(item)
     where q.item = any($1::text[])
     order by t.disciplina_ordem, t.ordem`,
    [ids]
  );
  const mapa = {};
  for (const l of linhas) (mapa[l.item] ||= []).push({ id: l.id, titulo: l.titulo, disciplina: l.disciplina });
  return mapa;
}

/** Itens de prova pelo id ("prova#numero"), com o cabeçalho, o texto de apoio e a teoria de cada um */
export async function itensComProva(query, ids) {
  if (!ids.length) return [];
  const itens = await query(`select id, prova_id, dados from provas_itens where id = any($1::text[])`, [ids]);
  const provas = await query(`select id, dados from provas where id = any($1::text[])`, [[...new Set(itens.map((i) => i.prova_id))]]);
  const teoria = await teoriaDosItens(query, ids);
  const porId = Object.fromEntries(provas.map((p) => [p.id, p.dados]));
  const porItem = Object.fromEntries(
    itens.map((i) => {
      const prova = porId[i.prova_id] || {};
      const { textos = {}, ...meta } = prova;
      return [i.id, { ...i.dados, prova: meta, textoApoio: i.dados.texto ? textos[i.dados.texto] || null : null, teoria: teoria[i.id] || [] }];
    })
  );
  return ids.map((id) => porItem[id]).filter(Boolean);
}

export async function topicoTeoria(query, id) {
  const [t] = await query(`select id, disciplina, secao, titulo, conteudo, questoes from teoria_topicos where id = $1`, [String(id || '')]);
  if (!t) return null;
  // Tópico anterior e seguinte na mesma matéria, para navegar em sequência
  const vizinhos = await query(
    `select id, titulo, ordem from teoria_topicos where disciplina = $1 order by ordem`,
    [t.disciplina]
  );
  const i = vizinhos.findIndex((v) => v.id === t.id);
  return {
    ...t,
    questoes: await itensComProva(query, t.questoes || []),
    anterior: vizinhos[i - 1] ? { id: vizinhos[i - 1].id, titulo: vizinhos[i - 1].titulo } : null,
    proximo: vizinhos[i + 1] ? { id: vizinhos[i + 1].id, titulo: vizinhos[i + 1].titulo } : null,
  };
}

/** Provas disponíveis, com a quantidade de itens por matéria */
export async function listarProvas(query) {
  const provas = await query(`select id, dados from provas order by (dados->>'ano')::int desc nulls last, id`);
  const contagem = await query(
    `select prova_id, disciplina, count(*)::int as total, min(numero)::int as primeiro
     from provas_itens group by prova_id, disciplina order by prova_id, primeiro`
  );
  return {
    provas: provas.map((p) => {
      const { textos, ...meta } = p.dados;
      const disciplinas = contagem.filter((c) => c.prova_id === p.id).map((c) => ({ nome: c.disciplina, total: c.total }));
      return { ...meta, disciplinas, total: disciplinas.reduce((a, d) => a + d.total, 0) };
    }),
  };
}

/** Prova completa (ou só as matérias escolhidas), na ordem do caderno */
export async function provaCompleta(query, id, disciplinas = []) {
  const [p] = await query(`select id, dados from provas where id = $1`, [String(id || '')]);
  if (!p) return null;
  const filtro = Array.isArray(disciplinas) && disciplinas.length;
  const itens = await query(
    `select dados from provas_itens where prova_id = $1 ${filtro ? 'and disciplina = any($2::text[])' : ''} order by numero`,
    filtro ? [p.id, disciplinas.map(String)] : [p.id]
  );
  const teoria = await teoriaDosItens(query, itens.map((i) => i.dados.id));
  return { ...p.dados, itens: itens.map((i) => ({ ...i.dados, teoria: teoria[i.dados.id] || [] })) };
}

/* ───────────── Trilhas gamificadas ───────────── */

/**
 * Problemas de uma trilha (lista vazia = ok). idsTeoria: Set com os ids de tópico de teoria existentes.
 * Formato: { id, titulo, disciplinas: { COD: { nome, rotulo, dica } }, mundos: [{ id, nome, cor, simulado?, licoes: [...] }] }
 * Lição: { id, d (código da disciplina), titulo, horas, teoria: [ids], assuntos: [assuntos do banco], topicos?: [extras] }
 *        ou { id, tipo: 'externa', d, titulo, horas, link: '/estudos/...', descricao }
 */
export function problemasTrilha(t, idsTeoria) {
  const p = [];
  const onde = `trilha ${t?.id || '?'}`;
  if (!t?.id || !t.titulo) p.push(`${onde}: falta id ou titulo`);
  if (!Array.isArray(t?.mundos) || !t.mundos.length) return [...p, `${onde}: sem mundos`];
  const ids = new Set();
  for (const m of t.mundos) {
    if (!m.id || ids.has(m.id)) p.push(`${onde}: mundo sem id ou com id repetido (${m.id})`);
    ids.add(m.id);
    if (!/^#[0-9a-f]{6}$/i.test(m.cor || '')) p.push(`${onde} ${m.id}: cor inválida`);
    for (const l of m.licoes || []) {
      const ol = `${onde} ${m.id}/${l.id}`;
      if (!l.id || ids.has(l.id)) p.push(`${ol}: lição sem id ou com id repetido`);
      ids.add(l.id);
      if (!t.disciplinas?.[l.d]) p.push(`${ol}: disciplina "${l.d}" não existe em disciplinas`);
      if (!(Number(l.horas) > 0)) p.push(`${ol}: horas inválidas`);
      if (l.tipo === 'externa') {
        if (!/^\/estudos(\/|$)/.test(l.link || '')) p.push(`${ol}: link deve começar com /estudos`);
        continue;
      }
      for (const id of l.teoria || []) if (!idsTeoria.has(id)) p.push(`${ol}: teoria "${id}" não existe em data/teoria`);
      if (!(l.teoria || []).length && !(l.topicos || []).length) p.push(`${ol}: sem teoria e sem tópicos`);
    }
  }
  return p;
}

/** Trilhas disponíveis (cabeçalho e contagens) */
export async function listarTrilhas(query) {
  const linhas = await query(`select dados from trilhas order by ordem`);
  return {
    trilhas: linhas.map(({ dados: t }) => ({
      id: t.id,
      titulo: t.titulo,
      subtitulo: t.subtitulo || '',
      mundos: t.mundos.length,
      licoes: t.mundos.reduce((a, m) => a + (m.licoes || []).length, 0),
    })),
  };
}

/** Trilha completa, com título, seção e subtítulos (####) de cada tópico de teoria ligado às lições */
export async function trilhaPorId(query, id) {
  const [l] = await query(`select dados from trilhas where id = $1`, [String(id || '')]);
  if (!l) return null;
  const t = l.dados;
  const ids = [...new Set(t.mundos.flatMap((m) => (m.licoes || []).flatMap((x) => x.teoria || [])))];
  const topicos = ids.length
    ? await query(
        `select id, titulo, secao, disciplina, conteudo, jsonb_array_length(questoes)::int as questoes from teoria_topicos where id = any($1::text[])`,
        [ids]
      )
    : [];
  const porId = Object.fromEntries(
    topicos.map((x) => [
      x.id,
      {
        id: x.id,
        titulo: x.titulo,
        secao: x.secao,
        disciplina: x.disciplina,
        questoes: x.questoes,
        partes: (x.conteudo.match(/^#### .+$/gm) || []).map((s) => s.slice(5).trim()),
      },
    ])
  );
  return {
    ...t,
    mundos: t.mundos.map((m) => ({
      ...m,
      licoes: (m.licoes || []).map((x) => ({ ...x, teoriaInfo: (x.teoria || []).map((tid) => porId[tid]).filter(Boolean) })),
    })),
  };
}
