import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { inject } from '@vercel/analytics'
import { Rescisao, SalarioLiquido, Ferias, DecimoTerceiro, HorasExtras, SaqueAniversario } from './componentes/trabalho.jsx'
import { Financiamento, JurosCompostos, Investimentos, ImpostoRenda } from './componentes/financas.jsx'
import { PresetContext } from './componentes/ui.jsx'
import './simuladores.css'

const CALCULADORAS = {
  'rescisao-trabalhista': Rescisao,
  'salario-liquido': SalarioLiquido,
  ferias: Ferias,
  'decimo-terceiro': DecimoTerceiro,
  'horas-extras': HorasExtras,
  'saque-aniversario-fgts': SaqueAniversario,
  'financiamento-sac-price': Financiamento,
  'juros-compostos': JurosCompostos,
  'rendimento-poupanca-cdb-tesouro': Investimentos,
  'imposto-de-renda': ImpostoRenda,
}

inject()

const slug = document.body.dataset.simulador
const Calculadora = CALCULADORAS[slug]
const alvo = document.getElementById('calc')
let preset = {}
try {
  preset = JSON.parse(document.body.dataset.preset || '{}')
} catch {
  preset = {}
}
if (Calculadora && alvo) {
  createRoot(alvo).render(
    <StrictMode>
      <PresetContext.Provider value={preset}>
        <Calculadora />
      </PresetContext.Provider>
    </StrictMode>
  )
}
