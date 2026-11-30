import { useEffect, useState } from 'react'
import { formatDataHora } from '../../store/estudosStore'
import { sairDaConta, recarregar, useNuvem } from './nuvem'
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
