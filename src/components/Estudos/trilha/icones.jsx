/** Ícones e desenhos da trilha (SVG inline, sem dependências) */

export const Chama = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#ff4d5e" d="M12 2c.6 3.6 5.5 6 5.5 11.3A5.5 5.5 0 0 1 6.5 13.6c0-2.6 1.5-4 2.2-6 1.6 1.2 2.5 2.8 2.6 4.6 1.4-2.4 1.6-6 .7-10.2z" />
    <path fill="#ffbf1f" d="M12 21a2.6 2.6 0 0 1-2.6-2.6c0-1.7 1.5-2.4 2-4 1.6 1.2 3.2 2.3 3.2 4A2.6 2.6 0 0 1 12 21z" />
  </svg>
)

export const Moeda = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#ffbf1f" />
    <path fill="#c78d00" d="M12 5l1.9 4.4 4.6.4-3.5 3 1 4.6L12 15l-4 2.4 1-4.6-3.5-3 4.6-.4z" />
  </svg>
)

export const Escudo = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#3b3fd8" d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z" />
    <path fill="#9195ff" d="M12 4.2l6 2.3V11c0 3.9-2.5 7.3-6 8.8z" />
  </svg>
)

export const Calendario = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="3" fill="#ff4d5e" />
    <rect x="3" y="9" width="18" height="12" rx="2" fill="#fff" />
    <rect x="7" y="2.5" width="2.4" height="5" rx="1.2" fill="#1b1d3a" />
    <rect x="14.6" y="2.5" width="2.4" height="5" rx="1.2" fill="#1b1d3a" />
  </svg>
)

/** Anel de três segmentos em volta do nó: aprender, praticar, revisar */
export function Anel({ etapas, cor }) {
  const C = 2 * Math.PI * 38
  const seg = C / etapas.length - 12
  return (
    <svg className="t-ring" viewBox="0 0 84 84" aria-hidden="true">
      {etapas.map((ok, i) => (
        <circle
          key={i}
          cx="42"
          cy="42"
          r="38"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          style={{ stroke: ok ? cor : 'var(--t-line)' }}
          strokeDasharray={`${seg.toFixed(1)} ${(C - seg).toFixed(1)}`}
          strokeDashoffset={(-(i * C) / etapas.length - 6).toFixed(1)}
        />
      ))}
    </svg>
  )
}

const PONTOS_SELO = Array.from({ length: 32 }, (_, i) => {
  const a = (i * Math.PI) / 16
  const r = i % 2 ? 44 : 50
  return `${(52 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`
}).join(' ')

/** Selo serrilhado do simulado de cada mundo */
export const Selo = ({ cor }) => (
  <svg className="t-seal" viewBox="0 0 104 104" aria-hidden="true">
    <polygon points={PONTOS_SELO} style={{ fill: cor }} />
    <circle cx="52" cy="52" r="36" fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="2" strokeDasharray="4 4" />
  </svg>
)

/** Anel da meta de XP do dia */
export function AnelMeta({ feito, meta }) {
  const C = 2 * Math.PI * 30
  const p = Math.min(1, meta ? feito / meta : 0)
  return (
    <svg viewBox="0 0 74 74" role="img" aria-label={`${feito} de ${meta} XP hoje`}>
      <circle cx="37" cy="37" r="30" fill="none" stroke="var(--t-line)" strokeWidth="9" />
      <circle cx="37" cy="37" r="30" fill="none" stroke="#ffbf1f" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(C * p).toFixed(1)} ${C.toFixed(1)}`} transform="rotate(-90 37 37)" />
      <text x="37" y="43" textAnchor="middle" fontFamily="Fredoka" fontWeight="600" fontSize="17" fill="var(--t-ink)">
        {Math.round(p * 100)}%
      </text>
    </svg>
  )
}
