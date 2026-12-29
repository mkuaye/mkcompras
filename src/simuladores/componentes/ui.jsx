import { createContext, useContext, useId, useState } from 'react'
import { lerNumero, reais } from '../formato.js'

// Valores iniciais vindos da página (as páginas de variação, como "rescisão por pedido de demissão",
// abrem a calculadora já preenchida para aquele caso).
export const PresetContext = createContext({})
export const usePreset = () => useContext(PresetContext)

// Guarda os campos como texto (para a pessoa digitar "1.234,56" à vontade) e dá os números prontos.
export function useCampos(iniciais) {
  const preset = usePreset()
  const [texto, setTexto] = useState(() => ({ ...iniciais, ...(preset.campos || {}) }))
  const set = (nome) => (v) => setTexto((t) => ({ ...t, [nome]: v }))
  const n = Object.fromEntries(Object.entries(texto).map(([k, v]) => [k, typeof v === 'string' ? lerNumero(v) : v]))
  return { texto, set, n }
}

export function Campo({ rotulo, valor, onChange, prefixo, sufixo, ajuda, inteiro = false, tipo }) {
  const id = useId()
  return (
    <div className="sim-campo">
      <label htmlFor={id}>{rotulo}</label>
      <div className="sim-entrada">
        {prefixo && <span className="sim-afixo">{prefixo}</span>}
        <input
          id={id}
          type={tipo || 'text'}
          inputMode={tipo ? undefined : inteiro ? 'numeric' : 'decimal'}
          autoComplete="off"
          value={valor}
          onChange={(e) => onChange(e.target.value)}
        />
        {sufixo && <span className="sim-afixo">{sufixo}</span>}
      </div>
      {ajuda && <small>{ajuda}</small>}
    </div>
  )
}

export function Selecao({ rotulo, valor, onChange, opcoes, ajuda }) {
  const id = useId()
  return (
    <div className="sim-campo">
      <label htmlFor={id}>{rotulo}</label>
      <select id={id} value={valor} onChange={(e) => onChange(e.target.value)}>
        {opcoes.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
      {ajuda && <small>{ajuda}</small>}
    </div>
  )
}

export function Marcar({ rotulo, valor, onChange }) {
  const id = useId()
  return (
    <div className="sim-marcar">
      <input id={id} type="checkbox" checked={valor} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id}>{rotulo}</label>
    </div>
  )
}

export function Formulario({ children }) {
  return <form className="sim-form" onSubmit={(e) => e.preventDefault()}>{children}</form>
}

export function Resultado({ titulo = 'Resultado', principal, rotuloPrincipal, children }) {
  return (
    <section className="sim-resultado" aria-live="polite">
      <h2>{titulo}</h2>
      {principal !== undefined && (
        <div className="sim-principal">
          <span>{rotuloPrincipal}</span>
          <strong>{principal}</strong>
        </div>
      )}
      {children}
    </section>
  )
}

export function Linhas({ itens }) {
  return (
    <dl className="sim-linhas">
      {itens.filter(Boolean).map((it, i) => (
        <div key={i} className={`${it.destaque ? 'destaque' : ''} ${it.negativo ? 'negativo' : ''}`}>
          <dt>{it.rotulo}</dt>
          <dd>{typeof it.valor === 'number' ? (it.negativo ? `− ${reais(it.valor)}` : reais(it.valor)) : it.valor}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Nota({ children }) {
  return <p className="sim-nota">{children}</p>
}

export function Tabela({ colunas, linhas }) {
  return (
    <div className="sim-tabela">
      <table>
        <thead>
          <tr>{colunas.map((c) => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {linhas.map((l, i) => (
            <tr key={i}>{l.map((c, j) => <td key={j}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
