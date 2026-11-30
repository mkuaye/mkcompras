import { lookup } from 'dns/promises';
import { isIP } from 'net';

/**
 * Proteção contra SSRF: o servidor só busca URLs (enviadas por visitantes no preview e no conversor)
 * que apontam para endereços públicos — inclusive depois de cada redirecionamento.
 * Bloqueia loopback, redes privadas, link-local (metadados de nuvem em 169.254.169.254), CGNAT,
 * multicast e os equivalentes em IPv6, mesmo quando o nome de domínio resolve para eles.
 */

function ipv4Interno(ip) {
  const [a, b] = ip.split('.').map(Number);
  return (
    a === 0 || a === 10 || a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

function ipv6Interno(ip) {
  const x = ip.toLowerCase();
  if (x === '::' || x === '::1') return true;
  const v4 = x.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (v4) return ipv4Interno(v4[1]);
  if (x.startsWith('::ffff:')) return true; // IPv4 mapeado em hexadecimal: não arrisca
  return /^f[cd]/.test(x) || /^fe[89ab]/.test(x) || x.startsWith('ff');
}

export const ipInterno = (ip) => (isIP(ip) === 4 ? ipv4Interno(ip) : isIP(ip) === 6 ? ipv6Interno(ip) : true);

/** URL http(s) cujo host resolve só para endereços públicos; lança Error com mensagem para o usuário */
export async function conferirUrlPublica(bruta) {
  let url;
  try {
    url = new URL(bruta);
  } catch {
    throw new Error('URL inválida.');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('Protocolo não suportado. Use http ou https.');
  if (url.username || url.password) throw new Error('URL inválida.');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  let enderecos;
  try {
    enderecos = isIP(host) ? [{ address: host }] : await lookup(host, { all: true, verbatim: true });
  } catch {
    throw new Error('Não foi possível encontrar o site deste link.');
  }
  if (!enderecos.length || enderecos.some((e) => ipInterno(e.address))) throw new Error('URL interna não permitida.');
  return url;
}

/**
 * fetch que confere o destino antes de cada salto de redirecionamento (até 5) e desiste em 10 s.
 * Devolve { res, url } com a URL final.
 */
export async function buscarSeguro(endereco, opcoes = {}) {
  let atual = String(endereco);
  for (let saltos = 0; saltos <= 5; saltos++) {
    await conferirUrlPublica(atual);
    const res = await fetch(atual, { ...opcoes, redirect: 'manual', signal: opcoes.signal || AbortSignal.timeout(10000) });
    const destino = res.status >= 300 && res.status < 400 ? res.headers.get('location') : null;
    if (!destino) return { res, url: atual };
    atual = new URL(destino, atual).toString();
  }
  throw new Error('Redirecionamentos demais.');
}
