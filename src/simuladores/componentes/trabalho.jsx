import { useState } from 'react'
import { Campo, Formulario, Linhas, Marcar, Nota, Resultado, Selecao, useCampos, usePreset } from './ui.jsx'
import { reais, pct, dataBr } from '../formato.js'
import { JORNADA_MENSAL_PADRAO } from '../tabelas.js'
import { calcularSalarioLiquido, calcularDecimoTerceiro, calcularFerias, calcularHorasExtras, calcularRescisao } from '../calc/trabalho.js'
import { calcularSaqueAniversario } from '../calc/financas.js'

const linhasIr = (ir) => [
  { rotulo: ir.usaSimplificado ? 'Dedução (desconto simplificado)' : 'Deduções (INSS e dependentes)', valor: ir.deducao },
  { rotulo: 'Base de cálculo do IR', valor: ir.base },
  { rotulo: 'IR pela tabela', valor: ir.impostoTabela },
  ir.reducao > 0 && { rotulo: 'Redução da Lei 15.270', valor: ir.reducao, negativo: true },
]

export function SalarioLiquido() {
  const { texto, set, n } = useCampos({ bruto: '4.500,00', dependentes: '0', pensao: '', outros: '' })
  const r = calcularSalarioLiquido({ bruto: n.bruto, dependentes: n.dependentes, pensao: n.pensao, outrosDescontos: n.outros })
  return (
    <>
      <Formulario>
        <Campo rotulo="Salário bruto" prefixo="R$" valor={texto.bruto} onChange={set('bruto')} />
        <Campo rotulo="Dependentes para o IR" inteiro valor={texto.dependentes} onChange={set('dependentes')} />
        <Campo rotulo="Pensão alimentícia" prefixo="R$" valor={texto.pensao} onChange={set('pensao')} />
        <Campo rotulo="Outros descontos" prefixo="R$" valor={texto.outros} onChange={set('outros')} ajuda="Vale-transporte, plano de saúde etc." />
      </Formulario>
      <Resultado principal={reais(r.liquido)} rotuloPrincipal="Salário líquido">
        <Linhas
          itens={[
            { rotulo: 'Salário bruto', valor: r.bruto },
            { rotulo: `INSS (${pct(r.bruto > 0 ? r.inss / r.bruto : 0)} efetivo)`, valor: r.inss, negativo: true },
            { rotulo: 'Imposto de Renda', valor: r.ir.imposto, negativo: true },
            r.pensao > 0 && { rotulo: 'Pensão alimentícia', valor: r.pensao, negativo: true },
            r.outrosDescontos > 0 && { rotulo: 'Outros descontos', valor: r.outrosDescontos, negativo: true },
            { rotulo: 'Salário líquido', valor: r.liquido, destaque: true },
          ]}
        />
        <h3>Como o IR foi calculado</h3>
        <Linhas itens={linhasIr(r.ir)} />
        <Nota>A empresa ainda deposita {reais(r.fgtsDoMes)} de FGTS (8%), que não sai do seu salário.</Nota>
      </Resultado>
    </>
  )
}

export function DecimoTerceiro() {
  const { texto, set, n } = useCampos({ salario: '3.000,00', media: '', meses: '12', dependentes: '0' })
  const r = calcularDecimoTerceiro({ salario: n.salario, mediaVariaveis: n.media, meses: n.meses, dependentes: n.dependentes })
  return (
    <>
      <Formulario>
        <Campo rotulo="Salário" prefixo="R$" valor={texto.salario} onChange={set('salario')} />
        <Campo rotulo="Média de horas extras e comissões" prefixo="R$" valor={texto.media} onChange={set('media')} />
        <Campo rotulo="Meses trabalhados no ano" inteiro valor={texto.meses} onChange={set('meses')} ajuda="Mês com 15 dias ou mais conta inteiro (máximo 12)." />
        <Campo rotulo="Dependentes para o IR" inteiro valor={texto.dependentes} onChange={set('dependentes')} />
      </Formulario>
      <Resultado principal={reais(r.liquidoTotal)} rotuloPrincipal="13º líquido (as duas parcelas)">
        <Linhas
          itens={[
            { rotulo: `13º bruto (${r.meses}/12)`, valor: r.bruto },
            { rotulo: '1ª parcela, até 30/11', valor: r.primeiraParcela, destaque: true },
            { rotulo: 'INSS do 13º', valor: r.inss, negativo: true },
            { rotulo: 'IR do 13º', valor: r.ir.imposto, negativo: true },
            { rotulo: '2ª parcela, até 20/12', valor: r.segundaParcela, destaque: true },
          ]}
        />
        <h3>Como o IR foi calculado</h3>
        <Linhas itens={linhasIr(r.ir)} />
      </Resultado>
    </>
  )
}

export function Ferias() {
  const { texto, set, n } = useCampos({ salario: '3.000,00', media: '', dias: '30', vender: '0', dependentes: '0' })
  const maxVenda = String(Math.floor((n.dias || 30) / 3))
  const vender = n.vender > 0 ? maxVenda : '0'
  const r = calcularFerias({ salario: n.salario, mediaVariaveis: n.media, diasDireito: n.dias || 30, diasVendidos: Number(vender), dependentes: n.dependentes })
  return (
    <>
      <Formulario>
        <Campo rotulo="Salário" prefixo="R$" valor={texto.salario} onChange={set('salario')} />
        <Campo rotulo="Média de horas extras e comissões" prefixo="R$" valor={texto.media} onChange={set('media')} />
        <Selecao
          rotulo="Dias de férias de direito"
          valor={texto.dias}
          onChange={set('dias')}
          opcoes={[['30', '30 dias (até 5 faltas)'], ['24', '24 dias (6 a 14 faltas)'], ['18', '18 dias (15 a 23 faltas)'], ['12', '12 dias (24 a 32 faltas)']]}
        />
        <Selecao
          rotulo="Vender dias (abono)"
          valor={vender}
          onChange={set('vender')}
          opcoes={[['0', 'Não vender'], [maxVenda, `Vender ${maxVenda} dias`]]}
        />
        <Campo rotulo="Dependentes para o IR" inteiro valor={texto.dependentes} onChange={set('dependentes')} />
      </Formulario>
      <Resultado principal={reais(r.liquido)} rotuloPrincipal="Valor líquido das férias">
        <Linhas
          itens={[
            { rotulo: `Férias (${r.diasGozo} dias)`, valor: r.valorFerias },
            { rotulo: '1/3 constitucional', valor: r.tercoFerias },
            r.abono > 0 && { rotulo: `Abono (${r.diasVendidos} dias vendidos)`, valor: r.abono },
            r.abono > 0 && { rotulo: '1/3 do abono', valor: r.tercoAbono },
            { rotulo: 'Total bruto', valor: r.bruto, destaque: true },
            { rotulo: 'INSS', valor: r.inss, negativo: true },
            { rotulo: 'Imposto de Renda', valor: r.ir.imposto, negativo: true },
            { rotulo: 'Líquido', valor: r.liquido, destaque: true },
          ]}
        />
        {r.abono > 0 && <Nota>O abono e o seu 1/3 não têm INSS nem IR.</Nota>}
      </Resultado>
    </>
  )
}

export function HorasExtras() {
  const { texto, set, n } = useCampos({
    salario: '2.500,00',
    jornada: String(JORNADA_MENSAL_PADRAO),
    h50: '10',
    h100: '0',
    noturnas: '0',
    adicional: '20',
    uteis: '25',
    dsr: '5',
  })
  const r = calcularHorasExtras({
    salario: n.salario,
    jornadaMensal: n.jornada || JORNADA_MENSAL_PADRAO,
    horas50: n.h50,
    horas100: n.h100,
    horasNoturnas: n.noturnas,
    adicionalNoturno: n.adicional / 100,
    diasUteis: n.uteis,
    domingosFeriados: n.dsr,
  })
  return (
    <>
      <Formulario>
        <Campo rotulo="Salário" prefixo="R$" valor={texto.salario} onChange={set('salario')} />
        <Selecao
          rotulo="Jornada mensal"
          valor={texto.jornada}
          onChange={set('jornada')}
          opcoes={[['220', '220 h (44 h por semana)'], ['200', '200 h (40 h por semana)'], ['180', '180 h (36 h por semana)'], ['150', '150 h (30 h por semana)']]}
        />
        <Campo rotulo="Horas extras a 50%" valor={texto.h50} onChange={set('h50')} sufixo="h" />
        <Campo rotulo="Horas extras a 100%" valor={texto.h100} onChange={set('h100')} sufixo="h" ajuda="Domingos e feriados, conforme a convenção." />
        <Campo rotulo="Horas trabalhadas entre 22h e 5h" valor={texto.noturnas} onChange={set('noturnas')} sufixo="h" ajuda="Horas de relógio." />
        <Campo rotulo="Adicional noturno" valor={texto.adicional} onChange={set('adicional')} sufixo="%" />
        <Campo rotulo="Dias úteis no mês" inteiro valor={texto.uteis} onChange={set('uteis')} />
        <Campo rotulo="Domingos e feriados no mês" inteiro valor={texto.dsr} onChange={set('dsr')} />
      </Formulario>
      <Resultado principal={reais(r.total)} rotuloPrincipal="Total a receber a mais no mês">
        <Linhas
          itens={[
            { rotulo: 'Hora normal', valor: r.valorHora },
            { rotulo: 'Hora extra a 50%', valor: r.valorHora50 },
            { rotulo: 'Hora extra a 100%', valor: r.valorHora100 },
            { rotulo: 'Horas extras a 50%', valor: r.extras50, destaque: true },
            { rotulo: 'Horas extras a 100%', valor: r.extras100, destaque: true },
            { rotulo: `Adicional noturno (${r.horasNoturnasComputadas.toLocaleString('pt-BR')} h computadas)`, valor: r.noturno, destaque: true },
            { rotulo: 'Reflexo no DSR', valor: r.dsr, destaque: true },
          ]}
        />
        <Nota>Esses valores somam ao salário do mês e têm INSS e IR. Convenções coletivas podem prever percentuais maiores.</Nota>
      </Resultado>
    </>
  )
}

export function SaqueAniversario() {
  const { texto, set, n } = useCampos({ saldo: '3.000,00' })
  const r = calcularSaqueAniversario(n.saldo)
  return (
    <>
      <Formulario>
        <Campo rotulo="Saldo da conta do FGTS" prefixo="R$" valor={texto.saldo} onChange={set('saldo')} ajuda="Veja no app do FGTS. Com várias contas, calcule uma de cada vez." />
      </Formulario>
      <Resultado principal={reais(r.valor)} rotuloPrincipal="Você pode sacar">
        <Linhas
          itens={[
            { rotulo: 'Alíquota da faixa', valor: pct(r.aliquota, 0) },
            { rotulo: 'Parcela adicional', valor: r.adicional },
            { rotulo: 'Fica na conta', valor: Math.max(0, n.saldo - r.valor) },
          ]}
        />
        <Nota>Se for demitido sem justa causa enquanto estiver no saque-aniversário, você recebe a multa de 40%, mas não saca o saldo.</Nota>
      </Resultado>
    </>
  )
}

const TIPOS = [
  ['sem_justa_causa', 'Demissão sem justa causa'],
  ['pedido', 'Pedido de demissão'],
  ['acordo', 'Acordo (art. 484-A)'],
  ['justa_causa', 'Demissão por justa causa'],
]

export function Rescisao() {
  const { texto, set, n } = useCampos({
    salario: '3.000,00',
    admissao: '2024-03-01',
    saida: '2026-12-15',
    vencidas: '0',
    saldoFgts: '',
    dependentes: '0',
  })
  const preset = usePreset()
  const [tipo, setTipo] = useState(preset.tipo || 'sem_justa_causa')
  const [aviso, setAviso] = useState(preset.aviso || 'indenizado')
  const [recebeu13, setRecebeu13] = useState(true)

  const opcoesAviso =
    tipo === 'pedido'
      ? [['trabalhado', 'Cumpri o aviso (ou a empresa dispensou)'], ['nao_cumprido', 'Não vou cumprir (empresa desconta)']]
      : tipo === 'justa_causa'
        ? [['trabalhado', 'Sem aviso prévio']]
        : [['indenizado', 'Indenizado (pago em dinheiro)'], ['trabalhado', 'Trabalhado']]
  const avisoValido = opcoesAviso.some(([v]) => v === aviso) ? aviso : opcoesAviso[0][0]

  const r = calcularRescisao({
    salario: n.salario,
    admissao: texto.admissao,
    saida: texto.saida,
    tipo,
    aviso: avisoValido,
    periodosFeriasVencidas: n.vencidas,
    saldoFgts: texto.saldoFgts.trim() === '' ? null : n.saldoFgts,
    dependentes: n.dependentes,
    recebeuPrimeiraParcela13: recebeu13,
  })

  return (
    <>
      <Formulario>
        <Campo rotulo="Último salário" prefixo="R$" valor={texto.salario} onChange={set('salario')} />
        <Campo rotulo="Data de admissão" tipo="date" valor={texto.admissao} onChange={set('admissao')} />
        <Campo rotulo="Último dia de trabalho" tipo="date" valor={texto.saida} onChange={set('saida')} />
        <Selecao rotulo="Tipo de desligamento" valor={tipo} onChange={setTipo} opcoes={TIPOS} />
        <Selecao rotulo="Aviso prévio" valor={avisoValido} onChange={setAviso} opcoes={opcoesAviso} />
        <Selecao
          rotulo="Férias vencidas não tiradas"
          valor={texto.vencidas}
          onChange={set('vencidas')}
          opcoes={[['0', 'Nenhuma'], ['1', '1 período'], ['2', '2 períodos']]}
        />
        <Campo
          rotulo="Saldo do FGTS deste emprego"
          prefixo="R$"
          valor={texto.saldoFgts}
          onChange={set('saldoFgts')}
          ajuda="Opcional. Em branco, a calculadora estima pelos depósitos de 8%."
        />
        <Campo rotulo="Dependentes para o IR" inteiro valor={texto.dependentes} onChange={set('dependentes')} />
        <Marcar rotulo="Já recebi a 1ª parcela do 13º deste ano" valor={recebeu13} onChange={setRecebeu13} />
      </Formulario>
      {r.erro ? (
        <Resultado>
          <Nota>{r.erro}</Nota>
        </Resultado>
      ) : (
        <Resultado principal={reais(r.liquido)} rotuloPrincipal="Total líquido estimado">
          <h3>Verbas</h3>
          <Linhas
            itens={[
              ...r.verbas.map((v) => ({ rotulo: v.nome, valor: v.valor })),
              r.multaFgts > 0 && { rotulo: `Multa de ${pct(r.pctMulta, 0)} do FGTS`, valor: r.multaFgts },
              { rotulo: 'Total bruto', valor: r.totalBruto, destaque: true },
            ]}
          />
          {r.descontos.length > 0 && (
            <>
              <h3>Descontos</h3>
              <Linhas itens={[...r.descontos.map((d) => ({ rotulo: d.nome, valor: d.valor, negativo: true })), { rotulo: 'Total de descontos', valor: r.totalDescontos, negativo: true, destaque: true }]} />
            </>
          )}
          <h3>FGTS</h3>
          <Linhas
            itens={[
              { rotulo: r.saldoFgtsEstimado ? 'Saldo estimado com os depósitos da rescisão' : 'Saldo com os depósitos da rescisão', valor: r.saldoFgtsTotal },
              { rotulo: r.pctSaque > 0 ? `Pode sacar (${pct(r.pctSaque, 0)})` : 'Saque do saldo', valor: r.pctSaque > 0 ? r.saqueFgts : 'Não pode sacar' },
            ]}
          />
          <Nota>
            {r.diasAvisoDireito} dias de aviso prévio pelo tempo de casa ({r.anosCompletos} {r.anosCompletos === 1 ? 'ano completo' : 'anos completos'}).
            {avisoValido === 'indenizado' && ` Com o aviso indenizado, o contrato é projetado até ${dataBr(r.fimProjetado)} para o 13º e as férias.`}
            {r.seguroDesemprego && ' Você também pode ter direito ao seguro-desemprego.'}
          </Nota>
        </Resultado>
      )}
    </>
  )
}
