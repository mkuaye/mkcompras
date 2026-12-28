import { useEffect, useState } from 'react'
import { formatDataHora } from '../../store/estudosStore'
import { sairDaConta, recarregar, useNuvem } from './nuvem'
import { atualizarConta, diasRestantes, situacaoLogin } from './acesso'
import { Botao, Card, cx } from './ui'

const centro = 'w-full flex-1 flex items-center justify-center px-4 py-16'

export function CarregandoConta() {
  return (
    <div className={centro}>
      <p className="text-sm text-muted animate-pulse">Carregando seus dados da conta…</p>
    </div>
  )
}

export function FalhaConta({ sessao }) {
  const { erro } = useNuvem()
  return (
    <div className={centro}>
      <Card className="w-full max-w-sm p-6 flex flex-col gap-3">
        <h1 className="font-inter text-lg font-bold">Não foi possível carregar seus dados</h1>
        <p className="text-sm text-muted">{erro}</p>
        <Botao onClick={() => recarregar(sessao)}>Tentar de novo</Botao>
        <Botao variante="secundario" onClick={sairDaConta}>
          Sair
        </Botao>
      </Card>
    </div>
  )
}

const Resumo = ({ titulo, r, sub }) => (
  <div className="flex-1 border border-border rounded-xl p-3 text-sm">
    <div className="font-semibold">{titulo}</div>
    {sub && <div className="text-[11px] text-muted mb-1">{sub}</div>}
    <ul className="text-muted text-xs mt-1 space-y-0.5">
      <li>{r.concursos} concurso(s)</li>
      <li>{r.sessoes} sessão(ões) de estudo</li>
      <li>{r.questoes} questões lançadas</li>
      <li>{r.provas} prova(s) anterior(es) feitas</li>
    </ul>
  </div>
)

/** Link do checkout (Kiwify), lido do servidor; null enquanto não há assinatura à venda */
function useCheckout() {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    situacaoLogin()
      .then((r) => setUrl(typeof r.checkoutUrl === 'string' && r.checkoutUrl.startsWith('https://') ? r.checkoutUrl : null))
      .catch(() => {})
  }, [])
  return url
}

/** Teste grátis ou assinatura vencidos: o progresso continua salvo, mas o conteúdo fica fechado até pagar */
export function TelaAssinatura({ sessao }) {
  const checkout = useCheckout()
  const [conferindo, setConferindo] = useState(false)
  const [aviso, setAviso] = useState('')
  const teste = sessao.usuario.plano !== 'assinante'

  const conferir = async () => {
    setConferindo(true)
    setAviso('')
    try {
      const u = await atualizarConta()
      if (u?.acessoAte && new Date(u.acessoAte).getTime() < Date.now()) {
        setAviso('Ainda não recebemos o pagamento. Ele pode levar alguns minutos para chegar; confira se usou o mesmo e-mail da conta.')
      }
    } catch (e) {
      setAviso(e?.message || 'Não foi possível conferir agora.')
    }
    setConferindo(false)
  }

  return (
    <div className={centro}>
      <Card className="w-full max-w-sm p-6 flex flex-col gap-3">
        <h1 className="font-inter text-lg font-bold">{teste ? 'Seu teste grátis acabou' : 'Sua assinatura venceu'}</h1>
        <p className="text-sm text-muted">
          Seu progresso, a ofensiva e as revisões continuam salvos. Assine para continuar a trilha de onde parou.
        </p>
        <p className="text-sm text-muted">
          No pagamento, use o e-mail <strong className="text-text">{sessao.usuario.email}</strong>. O acesso volta sozinho em poucos minutos.
        </p>
        {checkout ? (
          <a
            href={checkout}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl font-semibold text-center px-4 py-2.5 text-sm text-white bg-gradient-to-r from-accent to-accent2 hover:opacity-90"
          >
            Assinar
          </a>
        ) : (
          <p className="text-sm text-muted">A assinatura abre em breve.</p>
        )}
        <Botao variante="secundario" onClick={conferir} disabled={conferindo}>
          {conferindo ? 'Conferindo…' : 'Já paguei: conferir'}
        </Botao>
        {aviso && (
          <p role="status" className="text-sm text-muted">
            {aviso}
          </p>
        )}
        <Botao variante="fantasma" onClick={sairDaConta}>
          Sair
        </Botao>
      </Card>
    </div>
  )
}

/** Faixa do teste grátis na barra lateral: dias que faltam e o link para assinar */
function FaixaTeste({ sessao }) {
  const dias = diasRestantes(sessao)
  if (dias === null || sessao.usuario.plano !== 'teste') return null
  return <AvisoTeste dias={dias} />
}

function AvisoTeste({ dias }) {
  const checkout = useCheckout()
  return (
    <div className="text-xs border border-border rounded-xl px-3 py-2 flex flex-col gap-1">
      <span>{dias === 0 ? 'Último dia do teste grátis' : `Teste grátis: ${dias === 1 ? 'falta 1 dia' : `faltam ${dias} dias`}`}</span>
      {checkout && (
        <a href={checkout} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline">
          Assinar agora
        </a>
      )}
    </div>
  )
}

/** Primeiro login neste navegador, com dados aqui e na conta */
export function EscolhaDados({ escolha }) {
  return (
    <div className={centro}>
      <Card className="w-full max-w-lg p-6 flex flex-col gap-4">
        <div>
          <h1 className="font-inter text-lg font-bold">Sua conta já tem dados salvos</h1>
          <p className="text-sm text-muted mt-1">Este navegador também tem dados de estudo. O que você quer fazer?</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Resumo titulo="Neste navegador" r={escolha.local} />
          <Resumo titulo="Na conta" r={escolha.conta} sub={escolha.atualizadoEm && `salvo em ${formatDataHora(escolha.atualizadoEm)}`} />
        </div>
        <Botao onClick={() => escolha.responder('juntar')}>Juntar os dois</Botao>
        <Botao variante="secundario" onClick={() => escolha.responder('conta')}>
          Usar só os da conta (descarta os deste navegador)
        </Botao>
        <Botao variante="secundario" onClick={() => escolha.responder('navegador')}>
          Usar só os deste navegador (substitui os da conta)
        </Botao>
      </Card>
    </div>
  )
}

const ROTULOS = {
  salvo: { texto: 'Salvo na conta', icone: '☁', cor: 'text-muted' },
  pendente: { texto: 'Alterações a salvar…', icone: '●', cor: 'text-muted' },
  salvando: { texto: 'Salvando…', icone: '↻', cor: 'text-muted' },
  offline: { texto: 'Sem conexão: salvo neste navegador', icone: '⚠', cor: 'text-[#fbbf24]' },
  erro: { texto: 'Erro ao salvar', icone: '⚠', cor: 'text-error' },
}

/** Quem está conectado, o estado da sincronização e o botão de sair (barra lateral) */
export function StatusConta({ sessao }) {
  const { estado, salvoEm, erro } = useNuvem()
  const [, tique] = useState(0)
  // Atualiza o "há X min" de vez em quando
  useEffect(() => {
    const t = setInterval(() => tique((n) => n + 1), 60000)
    return () => clearInterval(t)
  }, [])
  const r = ROTULOS[estado] || ROTULOS.salvo
  const nome = sessao.usuario.nome || sessao.usuario.email
  return (
    <div className="px-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs md:flex-col md:items-start">
      <div className="font-semibold truncate max-w-full" title={sessao.usuario.email}>
        {nome}
      </div>
      <FaixaTeste sessao={sessao} />
      <div className={cx('flex items-center gap-1.5 min-w-0', r.cor)} title={[erro, salvoEm && `Último salvamento: ${formatDataHora(salvoEm)}`].filter(Boolean).join('\n')}>
        <span>{r.icone}</span>
        <span className="truncate">{r.texto}</span>
      </div>
      <button onClick={sairDaConta} className="text-muted hover:text-text md:mt-1">
        ⏻ Sair da conta
      </button>
    </div>
  )
}
