import './marca.css'

/** Marca do app: Concursin, com o mascote Lapisin (guia de marca de 29/12/2026) */
export const NOME_APP = 'Concursin'
export const SLOGAN = 'Um pouquin de concurso todo dia.'

/** Lapisin, o lápis mascote */
export function Lapisin({ className = '', titulo }) {
  return (
    <svg viewBox="0 0 100 140" className={className} role={titulo ? 'img' : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <rect x="30" y="4" width="40" height="20" rx="9" fill="#F49AB0" />
      <rect x="28" y="20" width="44" height="13" fill="#B8BEC9" />
      <rect x="28" y="32" width="44" height="66" fill="#F7C948" />
      <rect x="47" y="32" width="6" height="66" fill="#E8B22E" />
      <circle cx="41" cy="58" r="4.5" fill="#2A2A2A" />
      <circle cx="59" cy="58" r="4.5" fill="#2A2A2A" />
      <path d="M43 69 Q50 77 57 69" stroke="#2A2A2A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M28 98 L72 98 L50 133 Z" fill="#F2D3A0" />
      <path d="M43.5 122.5 L56.5 122.5 L50 133 Z" fill="#2A2A2A" />
    </svg>
  )
}

/** Nome escrito: o pingo do "i" é amarelo-lápis */
export function Wordmark({ className = '' }) {
  return (
    <span className={`cz-wordmark ${className}`} aria-label={NOME_APP}>
      <span aria-hidden>
        concurs<span className="cz-i">ı</span>n
      </span>
    </span>
  )
}

/** Lapisin + nome, para o topo do menu e a tela de entrada */
export function MarcaConcursin({ tamanho = 'md', slogan = false }) {
  return (
    <div className={`cz-marca cz-${tamanho}`}>
      <Lapisin className="cz-lapisin" />
      <div className="min-w-0">
        <Wordmark />
        {slogan && <p className="cz-slogan">{SLOGAN}</p>}
      </div>
    </div>
  )
}
