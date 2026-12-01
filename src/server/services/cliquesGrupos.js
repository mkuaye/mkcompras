import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Links rastreáveis dos grupos de WhatsApp (mkcompras.com.br/g/<nicho>).
 * Cada clique é gravado no Postgres (Neon, DATABASE_URL) e a pessoa é
 * redirecionada para o convite do grupo. Sem banco, só redireciona.
 */

const NICHOS = ['geral', 'beleza', 'fitness', 'eletronicos', 'casa'];

let config = null;
function getConfig() {
  if (config) return config;
  try {
    config = JSON.parse(readFileSync(join(process.cwd(), 'data', 'grupos-whatsapp.json'), 'utf8'));
  } catch {
    config = { fallback: 'https://linktr.ee/mkcompr4s', grupos: {} };
  }
  return config;
}

export function normalizarNicho(valor) {
  const n = String(valor || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z]/g, '');
  return NICHOS.includes(n) ? n : null;
}

/** Link do grupo; usa a variável de ambiente GRUPO_LINK_<NICHO> se existir, senão o arquivo, senão o fallback. */
export function linkDoGrupo(nicho) {
  const cfg = getConfig();
  const env = nicho ? process.env[`GRUPO_LINK_${nicho.toUpperCase()}`] : '';
  const link = env || (nicho && cfg.grupos?.[nicho]) || '';
  return /^https:\/\/(chat\.whatsapp\.com|wa\.me|linktr\.ee|achadinho\.pro)\//.test(link) ? link : cfg.fallback;
}

let conexao = null;
async function getQuery() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) return null;
  if (!conexao) {
    conexao = (async () => {
      const { neon } = await import('@neondatabase/serverless');
      const sql = neon(url);
      const query = (texto, params = []) => sql.query(texto, params);
      await query(`create table if not exists cliques_grupos (
        id bigserial primary key,
        nicho text not null,
        origem text not null default 'direto',
        criado_em timestamptz not null default now()
      )`);
      await query('create index if not exists cliques_grupos_data_idx on cliques_grupos (criado_em)');
      return query;
    })().catch((e) => {
      conexao = null;
      throw e;
    });
  }
  return conexao;
}

export async function registrarClique(nicho, origem) {
  const query = await getQuery();
  if (!query) return;
  const o = String(origem || 'direto').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40) || 'direto';
  await query('insert into cliques_grupos (nicho, origem) values ($1, $2)', [nicho, o]);
}

/** Resumo de cliques por dia, nicho e origem nos últimos N dias (para o n8n). */
export async function resumoCliques(dias = 7) {
  const query = await getQuery();
  if (!query) return { disponivel: false, linhas: [] };
  const d = Math.min(Math.max(parseInt(dias, 10) || 7, 1), 90);
  const linhas = await query(
    `select to_char(criado_em at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') as data,
            nicho, origem, count(*)::int as cliques
       from cliques_grupos
      where criado_em >= now() - ($1 || ' days')::interval
      group by 1, 2, 3
      order by 1, 2, 3`,
    [String(d)]
  );
  return { disponivel: true, dias: d, linhas };
}
