// Formatação de números das calculadoras (sem forçar casas decimais: 7 fica "7", 7,1 fica "7,1").
export function fmt(v, casas = 2) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—'
  const r = Object.is(v, -0) ? 0 : v
  return r.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: casas })
}

export const fracaoTexto = (f) => (f.den === 1 ? `${f.num}` : `${f.num}/${f.den}`)

// "3/4" -> { num: 3, den: 4 }; "2" -> { num: 2, den: 1 }; "-1/2" -> { num: -1, den: 2 }
export function lerFracao(texto) {
  const s = String(texto || '').replace(/\s/g, '')
  const m = s.match(/^(-?\d+)(?:\/(-?\d+))?$/)
  if (!m) return null
  return { num: Number(m[1]), den: m[2] === undefined ? 1 : Number(m[2]) }
}
