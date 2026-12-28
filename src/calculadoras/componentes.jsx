import { useState } from 'react'
import { Campo, Formulario, Linhas, Nota, Resultado, Selecao, Tabela, Marcar, useCampos } from '../simuladores/componentes/ui.jsx'
import { lerNumero, reais } from '../simuladores/formato.js'
import { fmt, fracaoTexto, lerFracao } from './formato.js'
import {
  calcularMedia,
  calcularNotaNecessaria,
  calcularNotaExame,
  calcularCR,
  calcularFaltas,
  aulasPorCarga,
  calcularSisu,
  AREAS_ENEM,
  regraDeTres,
  porcentagem,
  mmc,
  mdc,
  fatoracaoTexto,
  operarFracoes,
  bhaskara,
  lerLista,
  estatistica,
  areaPerimetro,
  UNIDADES,
  converter,
  jurosSimples,
} from './calc.js'

const vazio = (t) => String(t ?? '').trim() === ''
const numOu = (t) => (vazio(t) ? NaN : lerNumero(t))

// Lista editável de linhas (notas, disciplinas). colunas: [{ chave, rotulo, sufixo, largura }]
function ListaLinhas({ linhas, setLinhas, colunas, rotuloLinha, novo, minimo = 1 }) {
  const mudar = (i, chave, v) => setLinhas(linhas.map((l, j) => (j === i ? { ...l, [chave]: v } : l)))
  return (
    <div className="calc-lista">
      {linhas.map((l, i) => (
        <fieldset key={i} className="calc-linha">
          <legend>{rotuloLinha(i, l)}</legend>
          {colunas.map((c) =>
            c.texto ? (
              <Campo key={c.chave} rotulo={c.rotulo} tipo="text" valor={l[c.chave]} onChange={(v) => mudar(i, c.chave, v)} />
            ) : (
              <Campo key={c.chave} rotulo={c.rotulo} sufixo={c.sufixo} valor={l[c.chave]} onChange={(v) => mudar(i, c.chave, v)} />
            )
          )}
          {linhas.length > minimo && (
            <button type="button" className="calc-remover" onClick={() => setLinhas(linhas.filter((_, j) => j !== i))} aria-label={`Remover ${rotuloLinha(i, l)}`}>
              Remover
            </button>
          )}
        </fieldset>
      ))}
      <button type="button" className="calc-adicionar" onClick={() => setLinhas([...linhas, novo()])}>
        + Adicionar
      </button>
    </div>
  )
}

export function MediaEscolar() {
  const [linhas, setLinhas] = useState([
    { nota: '6', peso: '2' },
    { nota: '8', peso: '3' },
    { nota: '7', peso: '5' },
  ])
  const { texto, set, n } = useCampos({ minima: '6' })
  const r = calcularMedia(linhas.map((l) => ({ nota: numOu(l.nota), peso: numOu(l.peso) })))
  const usaPeso = linhas.some((l) => !vazio(l.peso))
  const media = usaPeso ? r.ponderada : r.aritmetica
  return (
    <>
      <Formulario>
        <ListaLinhas
          linhas={linhas}
          setLinhas={setLinhas}
          rotuloLinha={(i) => `Nota ${i + 1}`}
          colunas={[
            { chave: 'nota', rotulo: 'Nota' },
            { chave: 'peso', rotulo: 'Peso (opcional)' },
          ]}
          novo={() => ({ nota: '', peso: '' })}
        />
        <Campo rotulo="Média para passar" valor={texto.minima} onChange={set('minima')} ajuda="Deixe como está ou use a média da sua escola." />
      </Formulario>
      <Resultado principal={r.n ? fmt(media) : '—'} rotuloPrincipal={usaPeso ? 'Média ponderada' : 'Média'}>
        <Linhas
          itens={[
            { rotulo: 'Média simples', valor: fmt(r.aritmetica), destaque: !usaPeso },
            usaPeso && { rotulo: 'Média ponderada', valor: fmt(r.ponderada), destaque: true },
            usaPeso && { rotulo: 'Soma dos pesos', valor: fmt(r.somaPesos) },
            { rotulo: 'Notas consideradas', valor: String(r.n) },
          ]}
        />
        {r.n > 0 && n.minima > 0 && (
          <Nota>
            {media >= n.minima
              ? `Você está acima da média ${fmt(n.minima)}.`
              : `Faltam ${fmt(n.minima - media)} ponto(s) para a média ${fmt(n.minima)}. Veja quanto precisa tirar na próxima prova.`}
          </Nota>
        )}
      </Resultado>
    </>
  )
}

export function QuantoPrecisoTirar() {
  const [modo, setModo] = useState('provas')
  const [linhas, setLinhas] = useState([
    { nota: '5', peso: '1' },
    { nota: '6', peso: '1' },
  ])
  const { texto, set, n } = useCampos({ pesoRestante: '2', meta: '6', maxima: '10', media: '4', final: '5', pesoMedia: '1', pesoExame: '1' })
  let resultado
  if (modo === 'provas') {
    const r = calcularNotaNecessaria({
      feitas: linhas.map((l) => ({ nota: numOu(l.nota), peso: numOu(l.peso) })),
      pesoRestante: n.pesoRestante,
      mediaDesejada: n.meta,
      notaMaxima: n.maxima || 10,
    })
    resultado = r.erro ? (
      <Resultado>
        <Nota>{r.erro}</Nota>
      </Resultado>
    ) : (
      <Resultado principal={r.situacao === 'garantido' ? 'Já passou' : fmt(r.necessaria)} rotuloPrincipal="Nota necessária na prova que falta">
        <Linhas
          itens={[
            { rotulo: 'Média atual (só provas feitas)', valor: fmt(r.mediaAtual) },
            { rotulo: 'Média final se tirar zero', valor: fmt(r.mediaComZero) },
            { rotulo: `Média final se tirar ${fmt(n.maxima || 10)}`, valor: fmt(r.mediaComMaxima) },
          ]}
        />
        <Nota>
          {r.situacao === 'garantido' && 'Você já alcançou a média, mesmo tirando zero. Confira se a escola exige nota mínima por prova.'}
          {r.situacao === 'possivel' && `Tirando ${fmt(r.necessaria)} ou mais, sua média fecha em ${fmt(n.meta)}.`}
          {r.situacao === 'impossivel' &&
            `A nota necessária passa de ${fmt(n.maxima || 10)}: só com essa prova não dá para chegar à média. Veja se há recuperação ou exame final.`}
        </Nota>
      </Resultado>
    )
  } else {
    const x = calcularNotaExame({ media: n.media, mediaFinal: n.final, pesoMedia: n.pesoMedia || 1, pesoExame: n.pesoExame || 1 })
    resultado = (
      <Resultado principal={x <= 0 ? 'Já passou' : fmt(x)} rotuloPrincipal="Nota necessária no exame">
        <Nota>
          Média final = (média × {fmt(n.pesoMedia || 1)} + exame × {fmt(n.pesoExame || 1)}) ÷ {fmt((n.pesoMedia || 1) + (n.pesoExame || 1))}.
          {x > (n.maxima || 10) ? ' A nota necessária passa da nota máxima.' : ''}
        </Nota>
      </Resultado>
    )
  }
  return (
    <>
      <Formulario>
        <Selecao
          rotulo="O que você quer calcular"
          valor={modo}
          onChange={setModo}
          opcoes={[
            ['provas', 'Nota da próxima prova'],
            ['exame', 'Nota do exame final / recuperação'],
          ]}
        />
        {modo === 'provas' ? (
          <>
            <ListaLinhas
              linhas={linhas}
              setLinhas={setLinhas}
              rotuloLinha={(i) => `Prova ${i + 1} (já feita)`}
              colunas={[
                { chave: 'nota', rotulo: 'Nota' },
                { chave: 'peso', rotulo: 'Peso' },
              ]}
              novo={() => ({ nota: '', peso: '1' })}
              minimo={0}
            />
            <Campo rotulo="Peso da prova que falta" valor={texto.pesoRestante} onChange={set('pesoRestante')} />
            <Campo rotulo="Média para passar" valor={texto.meta} onChange={set('meta')} />
            <Campo rotulo="Nota máxima da prova" valor={texto.maxima} onChange={set('maxima')} />
          </>
        ) : (
          <>
            <Campo rotulo="Sua média antes do exame" valor={texto.media} onChange={set('media')} />
            <Campo rotulo="Média final para passar" valor={texto.final} onChange={set('final')} />
            <Campo rotulo="Peso da média" valor={texto.pesoMedia} onChange={set('pesoMedia')} ajuda="Use 6 e 4 se a regra for 60% média e 40% exame." />
            <Campo rotulo="Peso do exame" valor={texto.pesoExame} onChange={set('pesoExame')} />
          </>
        )}
      </Formulario>
      {resultado}
    </>
  )
}

export function CoeficienteRendimento() {
  const [linhas, setLinhas] = useState([
    { nome: 'Cálculo I', nota: '8', creditos: '4' },
    { nome: 'Química Geral', nota: '6', creditos: '2' },
    { nome: 'Física I', nota: '9', creditos: '4' },
  ])
  const r = calcularCR(linhas.map((l) => ({ nota: numOu(l.nota), creditos: numOu(l.creditos) })))
  return (
    <>
      <Formulario>
        <ListaLinhas
          linhas={linhas}
          setLinhas={setLinhas}
          rotuloLinha={(i, l) => l.nome || `Disciplina ${i + 1}`}
          colunas={[
            { chave: 'nome', rotulo: 'Disciplina (opcional)', texto: true },
            { chave: 'nota', rotulo: 'Nota final' },
            { chave: 'creditos', rotulo: 'Créditos ou carga horária' },
          ]}
          novo={() => ({ nome: '', nota: '', creditos: '' })}
        />
      </Formulario>
      <Resultado principal={r.disciplinas ? fmt(r.cr) : '—'} rotuloPrincipal="CR (média ponderada)">
        <Linhas
          itens={[
            { rotulo: 'Disciplinas consideradas', valor: String(r.disciplinas) },
            { rotulo: 'Total de créditos', valor: fmt(r.creditos) },
          ]}
        />
        <Nota>Disciplinas sem nota ou sem créditos ficam fora da conta.</Nota>
      </Resultado>
    </>
  )
}

export function FaltasPermitidas() {
  const { texto, set, n } = useCampos({ modo: 'carga', horas: '60', minutos: '50', aulas: '80', faltas: '6', minima: '75' })
  const total = texto.modo === 'carga' ? aulasPorCarga(n.horas, n.minutos) : Math.round(n.aulas)
  const r = calcularFaltas({ totalAulas: total, faltas: n.faltas, frequenciaMinima: n.minima || 75 })
  return (
    <>
      <Formulario>
        <Selecao
          rotulo="Como você quer informar"
          valor={texto.modo}
          onChange={set('modo')}
          opcoes={[
            ['carga', 'Pela carga horária'],
            ['aulas', 'Pelo número de aulas'],
          ]}
        />
        {texto.modo === 'carga' ? (
          <>
            <Campo rotulo="Carga horária da disciplina" sufixo="horas" valor={texto.horas} onChange={set('horas')} />
            <Campo rotulo="Duração de cada aula" sufixo="minutos" valor={texto.minutos} onChange={set('minutos')} ajuda="A hora-aula costuma ter 50 minutos." />
          </>
        ) : (
          <Campo rotulo="Total de aulas" inteiro valor={texto.aulas} onChange={set('aulas')} />
        )}
        <Campo rotulo="Faltas que você já tem" inteiro valor={texto.faltas} onChange={set('faltas')} />
        <Campo rotulo="Frequência mínima" sufixo="%" valor={texto.minima} onChange={set('minima')} />
      </Formulario>
      {r.erro ? (
        <Resultado>
          <Nota>{r.erro}</Nota>
        </Resultado>
      ) : (
        <Resultado principal={r.reprovado ? 'Limite passou' : `${r.restantes} falta(s)`} rotuloPrincipal="Você ainda pode faltar">
          <Linhas
            itens={[
              { rotulo: 'Total de aulas', valor: String(total) },
              { rotulo: 'Limite de faltas', valor: String(r.limite), destaque: true },
              { rotulo: 'Presenças mínimas', valor: String(r.presencasMinimas) },
              { rotulo: 'Sua frequência hoje', valor: `${fmt(r.frequencia, 1)}%` },
            ]}
          />
          {r.reprovado && <Nota>Com {fmt(n.faltas)} faltas você passou do limite de {r.limite}. Procure a coordenação para ver se há como justificar.</Nota>}
        </Resultado>
      )}
    </>
  )
}

export function NotaSisu() {
  const iniciais = { redacao: '800', linguagens: '600', humanas: '650', natureza: '550', matematica: '700' }
  for (const [k] of AREAS_ENEM) iniciais[`p_${k}`] = '1'
  const { texto, set, n } = useCampos(iniciais)
  const notas = Object.fromEntries(AREAS_ENEM.map(([k]) => [k, n[k]]))
  const pesos = Object.fromEntries(AREAS_ENEM.map(([k]) => [k, n[`p_${k}`]]))
  const r = calcularSisu(notas, pesos)
  return (
    <>
      <Formulario>
        {AREAS_ENEM.map(([k, nome]) => (
          <div key={k} className="calc-par">
            <Campo rotulo={`${nome}: nota`} valor={texto[k]} onChange={set(k)} />
            <Campo rotulo="Peso" valor={texto[`p_${k}`]} onChange={set(`p_${k}`)} />
          </div>
        ))}
      </Formulario>
      <Resultado principal={r.somaPesos ? fmt(r.media) : '—'} rotuloPrincipal="Nota no SISU com esses pesos">
        <Linhas
          itens={[
            { rotulo: 'Média simples das 5 notas', valor: fmt(r.simples) },
            { rotulo: 'Soma dos pesos', valor: fmt(r.somaPesos) },
          ]}
        />
        <Nota>Os pesos variam por curso e universidade. Copie os do seu curso no site do SISU. Bônus, cotas e notas mínimas não entram.</Nota>
      </Resultado>
    </>
  )
}

export function RegraDeTres() {
  const { texto, set, n } = useCampos({ a: '3', b: '12', c: '5', tipo: 'direta' })
  const inversa = texto.tipo === 'inversa'
  const x = regraDeTres({ a: n.a, b: n.b, c: n.c, inversa })
  return (
    <>
      <Formulario>
        <Selecao
          rotulo="As grandezas são"
          valor={texto.tipo}
          onChange={set('tipo')}
          opcoes={[
            ['direta', 'Diretamente proporcionais'],
            ['inversa', 'Inversamente proporcionais'],
          ]}
        />
        <p className="calc-equacao">A está para B assim como C está para X</p>
        <Campo rotulo="A" valor={texto.a} onChange={set('a')} />
        <Campo rotulo="B" valor={texto.b} onChange={set('b')} />
        <Campo rotulo="C" valor={texto.c} onChange={set('c')} />
      </Formulario>
      <Resultado principal={Number.isFinite(x) ? fmt(x, 6) : '—'} rotuloPrincipal="X">
        <Nota>
          {inversa
            ? `Inversa: X = A × B ÷ C = ${fmt(n.a)} × ${fmt(n.b)} ÷ ${fmt(n.c)}.`
            : `Direta: A × X = B × C, então X = ${fmt(n.b)} × ${fmt(n.c)} ÷ ${fmt(n.a)}.`}
          {!Number.isFinite(x) && ' Não dá para dividir por zero.'}
        </Nota>
      </Resultado>
    </>
  )
}

const MODOS_PCT = {
  de: { rotulo: 'Quanto é X% de Y', x: 'X (porcentagem)', y: 'Y (valor)', sufixoX: '%', saida: (r) => fmt(r, 4), formula: 'Y × X ÷ 100' },
  quanto: { rotulo: 'X é quantos % de Y', x: 'X (parte)', y: 'Y (total)', saida: (r) => `${fmt(r, 4)}%`, formula: 'X ÷ Y × 100' },
  aumento: { rotulo: 'Aumentar Y em X%', x: 'X (aumento)', y: 'Y (valor)', sufixoX: '%', saida: (r) => fmt(r, 4), formula: 'Y × (1 + X ÷ 100)' },
  desconto: { rotulo: 'Desconto de X% em Y', x: 'X (desconto)', y: 'Y (valor)', sufixoX: '%', saida: (r) => fmt(r, 4), formula: 'Y × (1 − X ÷ 100)' },
  variacao: { rotulo: 'Variação de X para Y', x: 'X (valor inicial)', y: 'Y (valor final)', saida: (r) => `${r > 0 ? '+' : ''}${fmt(r, 4)}%`, formula: '(Y − X) ÷ X × 100' },
}

export function Porcentagem() {
  const { texto, set, n } = useCampos({ modo: 'de', x: '15', y: '200' })
  const m = MODOS_PCT[texto.modo]
  const r = porcentagem(texto.modo, n.x, n.y)
  return (
    <>
      <Formulario>
        <Selecao rotulo="Tipo de conta" valor={texto.modo} onChange={set('modo')} opcoes={Object.entries(MODOS_PCT).map(([k, v]) => [k, v.rotulo])} />
        <Campo rotulo={m.x} sufixo={m.sufixoX} valor={texto.x} onChange={set('x')} />
        <Campo rotulo={m.y} valor={texto.y} onChange={set('y')} />
      </Formulario>
      <Resultado principal={Number.isFinite(r) ? m.saida(r) : '—'} rotuloPrincipal={m.rotulo}>
        <Nota>Fórmula: {m.formula}.</Nota>
        {texto.modo === 'desconto' && Number.isFinite(r) && <Nota>Você economiza {fmt(n.y - r, 4)}.</Nota>}
        {texto.modo === 'aumento' && Number.isFinite(r) && <Nota>O aumento é de {fmt(r - n.y, 4)}.</Nota>}
      </Resultado>
    </>
  )
}

export function Fracoes() {
  const { texto, set } = useCampos({ f1: '1/2', op: '+', f2: '1/3' })
  const a = lerFracao(texto.f1)
  const b = lerFracao(texto.f2)
  const r = a && b ? operarFracoes(a, texto.op, b) : { erro: 'Escreva as frações no formato 3/4 (ou um número inteiro).' }
  return (
    <>
      <Formulario>
        <Campo rotulo="Primeira fração" tipo="text" valor={texto.f1} onChange={set('f1')} ajuda="Ex.: 3/4, -1/2 ou 5" />
        <Selecao
          rotulo="Operação"
          valor={texto.op}
          onChange={set('op')}
          opcoes={[
            ['+', 'Somar (+)'],
            ['-', 'Subtrair (−)'],
            ['×', 'Multiplicar (×)'],
            ['÷', 'Dividir (÷)'],
          ]}
        />
        <Campo rotulo="Segunda fração" tipo="text" valor={texto.f2} onChange={set('f2')} />
      </Formulario>
      {r.erro ? (
        <Resultado>
          <Nota>{r.erro}</Nota>
        </Resultado>
      ) : (
        <Resultado principal={fracaoTexto(r.resultado)} rotuloPrincipal="Resultado simplificado">
          <Linhas
            itens={[
              { rotulo: 'Antes de simplificar', valor: fracaoTexto(r.semSimplificar) },
              r.misto && { rotulo: 'Número misto', valor: `${r.misto.inteiro} e ${r.misto.num}/${r.misto.den}` },
              { rotulo: 'Decimal', valor: fmt(r.decimal, 6) },
            ]}
          />
          <Nota>
            {texto.op === '+' || texto.op === '-'
              ? `(${a.num}×${b.den} ${texto.op === '+' ? '+' : '−'} ${b.num}×${a.den}) / (${a.den}×${b.den})`
              : texto.op === '×'
                ? `(${a.num}×${b.num}) / (${a.den}×${b.den})`
                : `${fracaoTexto(a)} × ${b.den}/${b.num} (inverte a segunda e multiplica)`}
          </Nota>
        </Resultado>
      )}
    </>
  )
}

export function MmcMdc() {
  const { texto, set } = useCampos({ lista: '12 18' })
  const nums = lerLista(texto.lista, lerNumero)
    .map((v) => Math.trunc(Math.abs(v)))
    .filter((v) => v > 0)
  const ok = nums.length >= 2
  return (
    <>
      <Formulario>
        <Campo rotulo="Números inteiros" tipo="text" valor={texto.lista} onChange={set('lista')} ajuda="Separe com espaço ou ponto e vírgula. Ex.: 4 6 10" />
      </Formulario>
      {ok ? (
        <Resultado>
          <div className="calc-dois">
            <div className="sim-principal">
              <span>MDC</span>
              <strong>{fmt(mdc(nums), 0)}</strong>
            </div>
            <div className="sim-principal">
              <span>MMC</span>
              <strong>{fmt(mmc(nums), 0)}</strong>
            </div>
          </div>
          <Tabela colunas={['Número', 'Fatoração em primos']} linhas={nums.slice(0, 20).map((v) => [fmt(v, 0), fatoracaoTexto(v)])} />
        </Resultado>
      ) : (
        <Resultado>
          <Nota>Digite pelo menos dois números inteiros maiores que zero.</Nota>
        </Resultado>
      )}
    </>
  )
}

export function Bhaskara() {
  const { texto, set, n } = useCampos({ a: '1', b: '-5', c: '6' })
  const r = bhaskara(n.a, n.b, n.c)
  let principal = '—'
  if (r.grau === 1) principal = `x = ${fmt(r.raizes[0], 6)}`
  else if (r.grau === 2 && r.tipo !== 'complexas') principal = r.raizes.map((x, i) => `x${r.raizes.length > 1 ? (i ? '₂' : '₁') : ''} = ${fmt(x, 6)}`).join('   ')
  else if (r.tipo === 'complexas') principal = 'Sem raízes reais'
  return (
    <>
      <Formulario>
        <p className="calc-equacao">
          {fmt(n.a, 6)}x² {n.b < 0 ? '−' : '+'} {fmt(Math.abs(n.b), 6)}x {n.c < 0 ? '−' : '+'} {fmt(Math.abs(n.c), 6)} = 0
        </p>
        <Campo rotulo="a (número junto de x²)" valor={texto.a} onChange={set('a')} />
        <Campo rotulo="b (número junto de x)" valor={texto.b} onChange={set('b')} />
        <Campo rotulo="c (termo independente)" valor={texto.c} onChange={set('c')} />
      </Formulario>
      <Resultado principal={principal} rotuloPrincipal={r.grau === 1 ? 'Equação do 1º grau (a = 0)' : 'Raízes'}>
        {r.grau === 2 && (
          <>
            <Linhas
              itens={[
                { rotulo: 'Δ = b² − 4ac', valor: `${fmt(n.b * n.b, 6)} − ${fmt(4 * n.a * n.c, 6)} = ${fmt(r.delta, 6)}`, destaque: true },
                r.tipo !== 'complexas' && { rotulo: '√Δ', valor: fmt(r.raizDelta, 6) },
                r.tipo === 'complexas' && { rotulo: 'Raízes complexas', valor: `${fmt(r.complexas.real, 6)} ± ${fmt(r.complexas.imag, 6)}i` },
                { rotulo: 'Vértice (xv, yv)', valor: `(${fmt(r.vertice.x, 6)}; ${fmt(r.vertice.y, 6)})` },
                { rotulo: 'Concavidade', valor: r.concavidade === 'cima' ? 'Para cima (a > 0)' : 'Para baixo (a < 0)' },
              ]}
            />
            <Nota>x = (−b ± √Δ) ÷ 2a = ({fmt(-n.b, 6)} ± √{fmt(r.delta, 6)}) ÷ {fmt(2 * n.a, 6)}</Nota>
          </>
        )}
        {r.grau === 0 && <Nota>Com a = 0 e b = 0 não há incógnita para resolver.</Nota>}
      </Resultado>
    </>
  )
}

export function Estatistica() {
  const { texto, set } = useCampos({ dados: '2; 4; 4; 4; 5; 5; 7; 9' })
  const v = lerLista(texto.dados, lerNumero)
  const r = estatistica(v)
  return (
    <>
      <Formulario>
        <div className="sim-campo">
          <label htmlFor="calc-dados">Seus números</label>
          <textarea id="calc-dados" className="calc-texto" rows={5} value={texto.dados} onChange={(e) => set('dados')(e.target.value)} />
          <small>Separe com ponto e vírgula, espaço ou um por linha. Use vírgula para decimais (7,5).</small>
        </div>
      </Formulario>
      {r.n ? (
        <Resultado principal={fmt(r.media, 6)} rotuloPrincipal="Média">
          <Linhas
            itens={[
              { rotulo: 'Quantidade (n)', valor: String(r.n) },
              { rotulo: 'Soma', valor: fmt(r.soma, 6) },
              { rotulo: 'Mediana', valor: fmt(r.mediana, 6), destaque: true },
              { rotulo: 'Moda', valor: r.moda.length ? r.moda.map((m) => fmt(m, 6)).join('; ') : 'Nenhuma (nada se repete)' },
              { rotulo: 'Mínimo e máximo', valor: `${fmt(r.minimo, 6)} e ${fmt(r.maximo, 6)}` },
              { rotulo: 'Amplitude', valor: fmt(r.amplitude, 6) },
              { rotulo: 'Variância populacional', valor: fmt(r.variancia, 6) },
              { rotulo: 'Desvio padrão populacional (σ)', valor: fmt(r.desvio, 6), destaque: true },
              { rotulo: 'Variância amostral', valor: fmt(r.varianciaAmostral, 6) },
              { rotulo: 'Desvio padrão amostral (s)', valor: fmt(r.desvioAmostral, 6) },
            ]}
          />
          <Nota>Em ordem: {r.ordenados.slice(0, 60).map((x) => fmt(x, 6)).join('; ')}{r.n > 60 ? '…' : ''}</Nota>
        </Resultado>
      ) : (
        <Resultado>
          <Nota>Digite pelo menos um número.</Nota>
        </Resultado>
      )}
    </>
  )
}

const FORMAS = {
  quadrado: { nome: 'Quadrado', campos: [['lado', 'Lado']], formula: 'Área = lado²; perímetro = 4 × lado' },
  retangulo: { nome: 'Retângulo', campos: [['base', 'Base'], ['altura', 'Altura']], formula: 'Área = base × altura; perímetro = 2 × (base + altura)' },
  triangulo: { nome: 'Triângulo (3 lados)', campos: [['a', 'Lado a'], ['b', 'Lado b'], ['c', 'Lado c']], formula: 'Área pela fórmula de Heron: √[s(s−a)(s−b)(s−c)]' },
  circulo: { nome: 'Círculo', campos: [['raio', 'Raio']], formula: 'Área = π × r²; comprimento = 2 × π × r' },
  trapezio: {
    nome: 'Trapézio',
    campos: [['baseMaior', 'Base maior'], ['baseMenor', 'Base menor'], ['altura', 'Altura'], ['lado1', 'Lado 1 (opcional)'], ['lado2', 'Lado 2 (opcional)']],
    formula: 'Área = (B + b) × h ÷ 2',
  },
  losango: { nome: 'Losango', campos: [['diagonalMaior', 'Diagonal maior'], ['diagonalMenor', 'Diagonal menor']], formula: 'Área = D × d ÷ 2' },
}

export function AreaPerimetro() {
  const { texto, set, n } = useCampos({
    forma: 'retangulo',
    unidade: 'm',
    lado: '4',
    base: '5',
    altura: '3',
    a: '3',
    b: '4',
    c: '5',
    raio: '2',
    baseMaior: '8',
    baseMenor: '4',
    lado1: '',
    lado2: '',
    diagonalMaior: '8',
    diagonalMenor: '6',
  })
  const f = FORMAS[texto.forma]
  const r = areaPerimetro(texto.forma, n)
  const u = texto.unidade
  return (
    <>
      <Formulario>
        <Selecao rotulo="Figura" valor={texto.forma} onChange={set('forma')} opcoes={Object.entries(FORMAS).map(([k, v]) => [k, v.nome])} />
        <Selecao rotulo="Unidade das medidas" valor={u} onChange={set('unidade')} opcoes={['mm', 'cm', 'm', 'km'].map((x) => [x, x])} />
        {f.campos.map(([k, rot]) => (
          <Campo key={k} rotulo={rot} sufixo={u} valor={texto[k]} onChange={set(k)} />
        ))}
      </Formulario>
      {r && !r.erro ? (
        <Resultado principal={`${fmt(r.area, 4)} ${u}²`} rotuloPrincipal="Área">
          <Linhas
            itens={[
              { rotulo: texto.forma === 'circulo' ? 'Comprimento (perímetro)' : 'Perímetro', valor: r.perimetro == null ? 'Informe os lados' : `${fmt(r.perimetro, 4)} ${u}` },
              ...Object.entries(r.extra).map(([k, v]) => ({ rotulo: k, valor: `${fmt(v, 4)} ${u}` })),
            ]}
          />
          <Nota>{f.formula}.</Nota>
        </Resultado>
      ) : (
        <Resultado>
          <Nota>{r?.erro || 'Preencha as medidas com números maiores que zero.'}</Nota>
        </Resultado>
      )}
    </>
  )
}

export function ConversorUnidades() {
  const { texto, set, n } = useCampos({ cat: 'comprimento', valor: '1,5', de: 'km', para: 'm' })
  const cat = UNIDADES[texto.cat]
  const chaves = Object.keys(cat.itens)
  const de = cat.itens[texto.de] ? texto.de : chaves[0]
  const para = cat.itens[texto.para] ? texto.para : chaves[1] || chaves[0]
  const trocarCat = (v) => {
    const ks = Object.keys(UNIDADES[v].itens)
    set('cat')(v)
    set('de')(ks[0])
    set('para')(ks[1] || ks[0])
  }
  const r = converter(texto.cat, n.valor, de, para)
  const opcoes = chaves.map((k) => [k, cat.itens[k][0]])
  return (
    <>
      <Formulario>
        <Selecao rotulo="Tipo de medida" valor={texto.cat} onChange={trocarCat} opcoes={Object.entries(UNIDADES).map(([k, v]) => [k, v.nome])} />
        <Campo rotulo="Valor" valor={texto.valor} onChange={set('valor')} />
        <Selecao rotulo="De" valor={de} onChange={set('de')} opcoes={opcoes} />
        <Selecao rotulo="Para" valor={para} onChange={set('para')} opcoes={opcoes} />
      </Formulario>
      <Resultado principal={`${fmt(r, 8)}`} rotuloPrincipal={`${fmt(n.valor, 8)} ${cat.itens[de][0]} =`}>
        <Tabela
          colunas={['Unidade', 'Valor']}
          linhas={chaves.filter((k) => k !== de).map((k) => [cat.itens[k][0], fmt(converter(texto.cat, n.valor, de, k), 8)])}
        />
      </Resultado>
    </>
  )
}

export function JurosSimples() {
  const { texto, set, n } = useCampos({ capital: '1.000,00', taxa: '2', tempo: '5', periodo: 'mes' })
  const r = jurosSimples({ capital: n.capital, taxa: n.taxa, tempo: n.tempo })
  const nomePer = texto.periodo === 'mes' ? 'Mês' : 'Ano'
  const passos = Math.min(Math.max(Math.round(n.tempo), 0), 60)
  const linhas = Array.from({ length: passos }, (_, i) => {
    const t = i + 1
    const s = jurosSimples({ capital: n.capital, taxa: n.taxa, tempo: t })
    return [`${nomePer} ${t}`, reais(s.juros), reais(s.montante), reais(n.capital * (1 + n.taxa / 100) ** t)]
  })
  const [verTabela, setVer] = useState(false)
  return (
    <>
      <Formulario>
        <Campo rotulo="Capital (C)" prefixo="R$" valor={texto.capital} onChange={set('capital')} />
        <Selecao
          rotulo="Período da taxa e do tempo"
          valor={texto.periodo}
          onChange={set('periodo')}
          opcoes={[
            ['mes', 'Ao mês / meses'],
            ['ano', 'Ao ano / anos'],
          ]}
        />
        <Campo rotulo="Taxa (i)" sufixo={texto.periodo === 'mes' ? '% ao mês' : '% ao ano'} valor={texto.taxa} onChange={set('taxa')} />
        <Campo rotulo="Tempo (t)" sufixo={texto.periodo === 'mes' ? 'meses' : 'anos'} valor={texto.tempo} onChange={set('tempo')} />
      </Formulario>
      <Resultado principal={reais(r.montante)} rotuloPrincipal="Montante (M = C + J)">
        <Linhas
          itens={[
            { rotulo: 'Juros (J = C × i × t)', valor: reais(r.juros), destaque: true },
            { rotulo: 'Montante com juros compostos', valor: reais(n.capital * (1 + n.taxa / 100) ** n.tempo) },
          ]}
        />
        {passos > 0 && <Marcar rotulo="Ver evolução período a período" valor={verTabela} onChange={setVer} />}
        {verTabela && <Tabela colunas={['Período', 'Juros', 'Montante simples', 'Montante composto']} linhas={linhas} />}
      </Resultado>
    </>
  )
}
