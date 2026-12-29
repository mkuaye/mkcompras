const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const numero2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const reais = (v) => moeda.format(Number.isFinite(v) ? v : 0)
export const num = (v) => numero2.format(Number.isFinite(v) ? v : 0)
export const pct = (v, casas = 2) =>
  `${(v * 100).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })}%`
export const pctNum = (v, casas = 2) =>
  `${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: casas })}%`

// Aceita "1.234,56", "1234,56", "1234.56" e "R$ 1.234"
export function lerNumero(texto) {
  if (typeof texto === 'number') return texto
  let s = String(texto ?? '').replace(/[R$\s%]/g, '')
  if (!s) return 0
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, '')
  else if (/^\d{1,3}\.\d{3}$/.test(s)) s = s.replace('.', '')
  const n = Number(s)
  return Number.isFinite(n) ? n : 0
}

export const dataBr = (iso) => {
  if (!iso) return ''
  const [a, m, d] = iso.split('-')
  return `${d}/${m}/${a}`
}
