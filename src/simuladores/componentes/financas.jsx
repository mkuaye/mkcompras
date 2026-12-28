import { useState } from 'react'
import { Campo, Formulario, Linhas, Nota, Resultado, Selecao, Tabela, useCampos } from './ui.jsx'
import { reais, pct, pctNum } from '../formato.js'
import { TAXAS } from '../tabelas.js'
import { calcularFinanciamento, calcularJurosCompostos, calcularInvestimentos } from '../calc/financas.js'
import { calcularIrpfAnual } from '../calc/impostos.js'

export function Financiamento() {
  const { texto, set, n } = useCampos({ valor: '400.000,00', entrada: '80.000,00', anos: '30', juros: '11,5' })
  const r = calcularFinanciamento({ valorImovel: n.valor, entrada: n.entrada, prazoMeses: (n.anos || 1) * 12, jurosAnual: n.juros })
  const [ver, setVer] = useState('sac')
  const linhas = (ver === 'sac' ? r.sac.linhas : r.price.linhas)
    .filter((l) => l.mes === 1 || l.mes % 12 === 0)
    .map((l) => [l.mes === 1 ? '1º mês' : `Ano ${l.mes / 12}`, reais(l.parcela), reais(l.juros), reais(l.saldo)])
  return (
    <>
      <Formulario>
        <Campo rotulo="Valor do imóvel" prefixo="R$" valor={texto.valor} onChange={set('valor')} />
        <Campo rotulo="Entrada" prefixo="R$" valor={texto.entrada} onChange={set('entrada')} />
        <Campo rotulo="Prazo" inteiro sufixo="anos" valor={texto.anos} onChange={set('anos')} />
        <Campo rotulo="Juros" sufixo="% ao ano" valor={texto.juros} onChange={set('juros')} ajuda="Taxa efetiva anual informada pelo banco." />
      </Formulario>
      <Resultado principal={reais(r.principal)} rotuloPrincipal="Valor financiado">
        <div className="sim-comparar">
          <div>
            <h3>SAC</h3>
            <Linhas
              itens={[
                { rotulo: '1ª parcela', valor: r.sac.primeira, destaque: true },
                { rotulo: 'Última parcela', valor: r.sac.ultima },
                { rotulo: 'Total de juros', valor: r.sac.totalJuros },
                { rotulo: 'Total pago', valor: r.sac.totalPago },
              ]}
            />
          </div>
          <div>
            <h3>Price</h3>
            <Linhas
              itens={[
                { rotulo: 'Parcela fixa', valor: r.price.primeira, destaque: true },
                { rotulo: 'Última parcela', valor: r.price.ultima },
                { rotulo: 'Total de juros', valor: r.price.totalJuros },
                { rotulo: 'Total pago', valor: r.price.totalPago },
              ]}
            />
          </div>
        </div>
        <Nota>
          Na Price você paga {reais(r.diferencaJuros)} a mais de juros. Juros de {pct(r.jurosMensal, 4)} ao mês. Seguros, taxas e TR
          não estão incluídos.
        </Nota>
        <Selecao rotulo="Evolução" valor={ver} onChange={setVer} opcoes={[['sac', 'Ver tabela SAC'], ['price', 'Ver tabela Price']]} />
        <Tabela colunas={['Quando', 'Parcela', 'Juros', 'Saldo devedor']} linhas={linhas} />
      </Resultado>
    </>
  )
}

export function JurosCompostos() {
  const { texto, set, n } = useCampos({ inicial: '1.000,00', aporte: '500,00', taxa: '10', meses: '120' })
  const [tipoTaxa, setTipoTaxa] = useState('anual')
  const r = calcularJurosCompostos({ inicial: n.inicial, aporteMensal: n.aporte, taxa: n.taxa, tipoTaxa, meses: n.meses })
  return (
    <>
      <Formulario>
        <Campo rotulo="Valor inicial" prefixo="R$" valor={texto.inicial} onChange={set('inicial')} />
        <Campo rotulo="Aporte mensal" prefixo="R$" valor={texto.aporte} onChange={set('aporte')} />
        <Campo rotulo="Taxa de juros" sufixo="%" valor={texto.taxa} onChange={set('taxa')} />
        <Selecao rotulo="A taxa é" valor={tipoTaxa} onChange={setTipoTaxa} opcoes={[['anual', 'Ao ano'], ['mensal', 'Ao mês']]} />
        <Campo rotulo="Prazo" inteiro sufixo="meses" valor={texto.meses} onChange={set('meses')} />
      </Formulario>
      <Resultado principal={reais(r.montante)} rotuloPrincipal="Montante final">
        <Linhas
          itens={[
            { rotulo: 'Total investido', valor: r.investido },
            { rotulo: 'Juros ganhos', valor: r.juros, destaque: true },
            { rotulo: 'Taxa ao mês usada', valor: pct(r.taxaMensal, 4) },
          ]}
        />
        {r.porAno.length > 0 && (
          <Tabela
            colunas={['Mês', 'Investido', 'Juros', 'Saldo']}
            linhas={r.porAno.map((l) => [l.mes, reais(l.investido), reais(l.juros), reais(l.saldo)])}
          />
        )}
        <Nota>Valores brutos, sem IR e sem descontar a inflação.</Nota>
      </Resultado>
    </>
  )
}

export function Investimentos() {
  const { texto, set, n } = useCampos({
    valor: '10.000,00',
    meses: '12',
    selic: String(TAXAS.selic).replace('.', ','),
    cdi: String(TAXAS.cdi).replace('.', ','),
    cdb: '100',
    tr: String(TAXAS.tr).replace('.', ','),
  })
  const r = calcularInvestimentos({ valor: n.valor, meses: n.meses, selic: n.selic, cdi: n.cdi, percentualCdb: n.cdb, tr: n.tr })
  const opcoes = [r.poupanca, r.cdb, r.tesouro]
  const melhor = opcoes.reduce((a, b) => (b.valorFinal > a.valorFinal ? b : a))
  return (
    <>
      <Formulario>
        <Campo rotulo="Valor investido" prefixo="R$" valor={texto.valor} onChange={set('valor')} />
        <Campo rotulo="Prazo" inteiro sufixo="meses" valor={texto.meses} onChange={set('meses')} />
        <Campo rotulo="CDB rende" sufixo="% do CDI" valor={texto.cdb} onChange={set('cdb')} />
        <Campo rotulo="Selic" sufixo="% ao ano" valor={texto.selic} onChange={set('selic')} ajuda={`Copom de ${TAXAS.selicData}.`} />
        <Campo rotulo="CDI" sufixo="% ao ano" valor={texto.cdi} onChange={set('cdi')} />
        <Campo rotulo="TR" sufixo="% ao mês" valor={texto.tr} onChange={set('tr')} ajuda={`Valor de ${TAXAS.trData}.`} />
      </Formulario>
      <Resultado principal={melhor.nome} rotuloPrincipal="Rende mais no período">
        <div className="sim-comparar tres">
          {opcoes.map((o) => (
            <div key={o.nome} className={o === melhor ? 'vencedor' : ''}>
              <h3>{o.nome}</h3>
              <Linhas
                itens={[
                  { rotulo: 'Rendimento bruto', valor: o.rendimentoBruto },
                  { rotulo: 'Imposto de Renda', valor: o.ir, negativo: o.ir > 0 },
                  o.custos > 0 && { rotulo: 'Custódia B3', valor: o.custos, negativo: true },
                  { rotulo: 'Rendimento líquido', valor: o.rendimentoLiquido, destaque: true },
                  { rotulo: 'Valor final', valor: o.valorFinal },
                  { rotulo: 'Rentabilidade líquida', valor: pct(o.rentabilidadeLiquida) },
                ]}
              />
            </div>
          ))}
        </div>
        <Nota>
          Prazo de cerca de {r.dias} dias: IR de {pct(r.aliquotaIr, 1)} no CDB e no Tesouro. A poupança rende{' '}
          {pct(r.poupanca.taxaMensal, 4)} ao mês com essas taxas. Taxas de {pctNum(n.selic)} (Selic) e {pctNum(n.cdi)} (CDI) mantidas no período todo.
        </Nota>
      </Resultado>
    </>
  )
}

export function ImpostoRenda() {
  const { texto, set, n } = useCampos({
    rendimentos: '72.000,00',
    inss: '',
    retido: '',
    dependentes: '0',
    saude: '',
    educacao: '',
    pensao: '',
    pgbl: '',
  })
  const r = calcularIrpfAnual({
    rendimentosTributaveis: n.rendimentos,
    previdenciaOficial: n.inss,
    impostoRetido: n.retido,
    dependentes: n.dependentes,
    saude: n.saude,
    educacao: n.educacao,
    pensao: n.pensao,
    pgbl: n.pgbl,
  })
  const linhasModelo = (m) => [
    { rotulo: 'Deduções', valor: m.deducoes },
    { rotulo: 'Base de cálculo', valor: m.base },
    { rotulo: 'Imposto pela tabela', valor: m.impostoTabela },
    m.reducao > 0 && { rotulo: 'Redução da Lei 15.270', valor: m.reducao, negativo: true },
    { rotulo: 'Imposto devido', valor: m.devido, destaque: true },
  ]
  const resultado =
    r.aPagar > 0 ? `${reais(r.aPagar)} a pagar` : r.aRestituir > 0 ? `${reais(r.aRestituir)} de restituição` : 'Nada a pagar nem a restituir'
  return (
    <>
      <Formulario>
        <Campo rotulo="Rendimentos tributáveis no ano" prefixo="R$" valor={texto.rendimentos} onChange={set('rendimentos')} ajuda="Salários e aluguéis, por exemplo. O 13º fica de fora, porque já é tributado à parte." />
        <Campo rotulo="INSS pago no ano" prefixo="R$" valor={texto.inss} onChange={set('inss')} />
        <Campo rotulo="IR retido na fonte no ano" prefixo="R$" valor={texto.retido} onChange={set('retido')} ajuda="Está no informe de rendimentos." />
        <Campo rotulo="Dependentes" inteiro valor={texto.dependentes} onChange={set('dependentes')} />
        <Campo rotulo="Despesas médicas" prefixo="R$" valor={texto.saude} onChange={set('saude')} />
        <Campo rotulo="Despesas com educação" prefixo="R$" valor={texto.educacao} onChange={set('educacao')} />
        <Campo rotulo="Pensão alimentícia paga" prefixo="R$" valor={texto.pensao} onChange={set('pensao')} />
        <Campo rotulo="Previdência privada (PGBL)" prefixo="R$" valor={texto.pgbl} onChange={set('pgbl')} />
      </Formulario>
      <Resultado principal={resultado} rotuloPrincipal={`Melhor opção: declaração ${r.melhor === 'completo' ? 'completa' : 'simplificada'}`}>
        <div className="sim-comparar">
          <div className={r.melhor === 'simplificado' ? 'vencedor' : ''}>
            <h3>Simplificada</h3>
            <Linhas itens={linhasModelo(r.simplificado)} />
          </div>
          <div className={r.melhor === 'completo' ? 'vencedor' : ''}>
            <h3>Completa</h3>
            <Linhas itens={linhasModelo(r.completo)} />
          </div>
        </div>
        <Linhas
          itens={[
            { rotulo: 'Imposto devido', valor: r.devido },
            { rotulo: 'Já retido na fonte', valor: r.impostoRetido, negativo: true },
            { rotulo: r.aPagar > 0 ? 'A pagar' : 'A restituir', valor: r.aPagar > 0 ? r.aPagar : r.aRestituir, destaque: true },
          ]}
        />
        <Nota>Estimativa para a declaração de 2027 (ano-base 2026). Educação limitada a R$ 3.561,50 por pessoa e PGBL a 12% da renda.</Nota>
      </Resultado>
    </>
  )
}
