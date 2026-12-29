import { useConviteApp } from './appEstudos'

/** Faixa discreta que ensina a instalar o Concursin como app na tela de início */
export default function ConviteApp() {
  const { tipo, instalar, dispensar } = useConviteApp()
  if (!tipo) return null

  return (
    <div className="mb-4 bg-surface border border-border rounded-2xl px-4 py-3 flex items-start gap-3">
      <span className="text-lg leading-none mt-0.5" aria-hidden>
        ★
      </span>
      <div className="flex-1 text-sm">
        <div className="font-semibold">Estude pelo app</div>
        {tipo === 'ios' ? (
          <p className="text-muted mt-0.5">
            No Safari, toque em <strong className="text-text">Compartilhar</strong> (o quadrado com a seta) e depois em{' '}
            <strong className="text-text">Adicionar à Tela de Início</strong>. O ícone abre direto na trilha, em tela cheia, com o mesmo login.
          </p>
        ) : (
          <p className="text-muted mt-0.5">Instale o Concursin no celular: o ícone abre direto na trilha, em tela cheia, com o mesmo login.</p>
        )}
        {tipo === 'botao' && (
          <button onClick={instalar} className="mt-2 px-3 py-1.5 rounded-xl bg-accent text-white text-sm font-semibold">
            Instalar app
          </button>
        )}
      </div>
      <button onClick={dispensar} className="text-muted hover:text-text text-sm px-1" aria-label="Fechar aviso">
        ✕
      </button>
    </div>
  )
}
