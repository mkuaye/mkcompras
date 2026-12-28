import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { inject } from '@vercel/analytics'
import {
  MediaEscolar,
  QuantoPrecisoTirar,
  CoeficienteRendimento,
  FaltasPermitidas,
  NotaSisu,
  RegraDeTres,
  Porcentagem,
  Fracoes,
  MmcMdc,
  Bhaskara,
  Estatistica,
  AreaPerimetro,
  ConversorUnidades,
  JurosSimples,
} from './componentes.jsx'
import '../simuladores/simuladores.css'
import './calculadoras.css'

const CALCULADORAS = {
  'media-escolar': MediaEscolar,
  'quanto-preciso-tirar': QuantoPrecisoTirar,
  'coeficiente-de-rendimento': CoeficienteRendimento,
  'faltas-permitidas': FaltasPermitidas,
  'nota-sisu': NotaSisu,
  'regra-de-tres': RegraDeTres,
  porcentagem: Porcentagem,
  fracoes: Fracoes,
  'mmc-mdc': MmcMdc,
  'equacao-do-segundo-grau': Bhaskara,
  'estatistica-media-mediana-moda': Estatistica,
  'area-e-perimetro': AreaPerimetro,
  'conversor-de-unidades': ConversorUnidades,
  'juros-simples': JurosSimples,
}

inject()

const Calculadora = CALCULADORAS[document.body.dataset.calculadora]
const alvo = document.getElementById('calc')
if (Calculadora && alvo) {
  createRoot(alvo).render(
    <StrictMode>
      <Calculadora />
    </StrictMode>
  )
}
