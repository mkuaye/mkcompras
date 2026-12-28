/**
 * Sessão de 10 minutos da trilha: o tamanho do bloco de cartões e qual etapa cabe nela.
 * Sem imports, para os testes (npm test) rodarem no Node.
 */

/** Palavras de teoria que cabem em ~10 minutos, contando a leitura e o teste rápido de cada cartão */
export const PALAVRAS_10MIN = 1300
/** Um teste rápido toma o tempo de ler ~80 palavras */
const PALAVRAS_TESTE = 80
/** Questões da prática curta (a prática inteira tem 10: duas sessões curtas fecham a etapa) */
export const QUESTOES_CURTA = 5

const palavrasDoCartao = (c) => String(c?.md || '').split(/\s+/).filter(Boolean).length + (c?.pergunta ? PALAVRAS_TESTE : 0)

/**
 * Índice do último cartão do bloco de ~10 minutos que começa em `inicio`: junta cartões até passar de
 * PALAVRAS_10MIN, sem deixar o último bloco com menos da metade disso (ele entra no bloco atual).
 */
export function fimDoBloco(cartoes, inicio = 0) {
  const n = cartoes.length
  if (!n) return 0
  const i0 = Math.min(Math.max(0, inicio), n - 1)
  let soma = 0
  let fim = i0
  for (let i = i0; i < n; i++) {
    soma += palavrasDoCartao(cartoes[i])
    fim = i
    if (soma >= PALAVRAS_10MIN) break
  }
  const resto = cartoes.slice(fim + 1).reduce((a, c) => a + palavrasDoCartao(c), 0)
  return resto && resto < PALAVRAS_10MIN / 2 ? n - 1 : fim
}

/**
 * A tarefa de uma sessão de 10 minutos, tirada da lista da sessão de hoje (na mesma ordem):
 * revisões entram como são (3 ou 5 questões), "aprender" vira um bloco de cartões e "praticar" vira 5 questões.
 * Simulados e atividades externas não cabem em 10 minutos e ficam para a sessão completa.
 */
export function tarefaDe10Min(tarefas) {
  for (const t of tarefas || []) {
    if (t.done) continue
    if (t.k === 's' || t.k === 'r') return { k: t.k, key: t.key }
    if (t.k === 't') return { k: 't', key: t.key, bloco: true }
    if (t.k === 'q') return { k: 'q', key: t.key, curta: true }
  }
  return null
}
