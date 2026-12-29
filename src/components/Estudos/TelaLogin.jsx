import { useEffect, useState } from 'react'
import { cadastrarConta, configurarMaster, entrarConta, situacaoLogin } from './acesso'
import { Botao, Campo, Card, Input } from './ui'
import { MarcaConcursin } from './marca'

/**
 * Entrada da página de Estudos. Os logins de convite são criados pelo master; com o cadastro aberto
 * (ESTUDOS_CADASTRO_ABERTO=1 no servidor) a pessoa também pode criar a própria conta, com dias de teste grátis.
 * Enquanto não existe nenhum login, a tela pede para configurar o master (com o código de acesso).
 */
export default function TelaLogin() {
  // null = consultando o servidor; 'falhou' = sem resposta (não dá para saber se o master existe)
  const [estado, setEstado] = useState(null)
  const [configurar, setConfigurar] = useState(false)
  const [cadastro, setCadastro] = useState({ aberto: false, dias: 7 })
  const [criando, setCriando] = useState(false)
  const [f, setF] = useState({ nome: '', email: '', senha: '', confirmar: '', codigo: '' })
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const campo = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))

  const consultar = () => {
    setEstado(null)
    situacaoLogin()
      .then((r) => {
        setConfigurar(!!r.precisaConfigurar)
        setCadastro({ aberto: !!r.cadastroAberto, dias: Number.isInteger(r.diasTeste) ? r.diasTeste : 7 })
        setEstado('ok')
      })
      .catch(() => setEstado('falhou'))
  }
  useEffect(consultar, [])

  if (estado !== 'ok') {
    return (
      <div className="w-full flex-1 flex items-center justify-center px-4 py-16">
        <Card className="w-full max-w-sm p-6 sm:p-8 flex flex-col gap-3">
          {estado === null ? (
            <p className="text-sm text-muted animate-pulse">Conectando ao servidor…</p>
          ) : (
            <>
              <h1 className="font-inter text-xl font-bold">Servidor indisponível</h1>
              <p className="text-sm text-muted">
                Não foi possível falar com o servidor de Estudos. Se estiver rodando localmente, inicie a API com <code>npm run api</code> e tente de novo.
              </p>
              <Botao onClick={consultar}>Tentar de novo</Botao>
            </>
          )}
        </Card>
      </div>
    )
  }

  // Conta nova: o master (primeira vez) ou o cadastro aberto
  const novaConta = configurar || criando
  const pronto = f.email.trim() && f.senha && (!novaConta || f.confirmar) && (!configurar || f.codigo)

  const enviar = async (e) => {
    e.preventDefault()
    if (!pronto || enviando) return
    setErro('')
    if (novaConta && f.senha.length < 8) return setErro('A senha precisa ter pelo menos 8 caracteres.')
    if (novaConta && f.senha !== f.confirmar) return setErro('As senhas não conferem.')
    setEnviando(true)
    try {
      if (configurar) await configurarMaster({ nome: f.nome, email: f.email, senha: f.senha, codigo: f.codigo })
      else if (criando) await cadastrarConta({ nome: f.nome, email: f.email, senha: f.senha })
      else await entrarConta(f.email, f.senha)
    } catch (err) {
      if (err.status === 409 && configurar) setConfigurar(false)
      if (err.status === 409 && criando) setCriando(false)
      setErro(err.message || 'Não foi possível entrar.')
      setF((x) => ({ ...x, senha: '', confirmar: '' }))
      setEnviando(false)
    }
  }

  return (
    <div className="w-full flex-1 flex items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm p-6 sm:p-8">
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <div>
            {configurar ? (
              <h1 className="font-inter text-xl font-bold">Configurar o master</h1>
            ) : criando ? (
              <h1 className="font-inter text-xl font-bold">Criar sua conta no Concursin</h1>
            ) : (
              <h1>
                <MarcaConcursin tamanho="lg" slogan />
              </h1>
            )}
            <p className="text-sm text-muted mt-1">
              {configurar
                ? 'Ainda não existe nenhum login. Crie o seu usuário master: com ele você cria os outros logins e acompanha o progresso de todos.'
                : criando
                  ? `Você ganha ${cadastro.dias} dias grátis para testar tudo, sem cartão. Se assinar depois, use este mesmo e-mail no pagamento.`
                  : cadastro.aberto
                    ? 'Entre com o seu login ou crie uma conta grátis.'
                    : 'Entre com o seu login. Não tem um? Peça ao administrador.'}
            </p>
          </div>
          {novaConta && (
            <Campo label="Nome">
              <Input name="name" autoComplete="name" value={f.nome} onChange={campo('nome')} />
            </Campo>
          )}
          <Campo label="E-mail">
            <Input type="email" name="email" autoComplete="username" autoFocus value={f.email} onChange={campo('email')} />
          </Campo>
          <Campo label="Senha">
            <Input type="password" name="password" autoComplete={novaConta ? 'new-password' : 'current-password'} value={f.senha} onChange={campo('senha')} />
          </Campo>
          {novaConta && (
            <Campo label="Confirme a senha">
              <Input type="password" name="confirm-password" autoComplete="new-password" value={f.confirmar} onChange={campo('confirmar')} />
            </Campo>
          )}
          {configurar && (
            <>
              <Campo label="Código de acesso">
                <Input type="password" name="codigo" autoComplete="off" value={f.codigo} onChange={campo('codigo')} />
                <p className="text-[11px] text-muted mt-1">É a senha que liberava esta página antes dos logins.</p>
              </Campo>
            </>
          )}
          {erro && (
            <p role="alert" className="text-sm text-error">
              {erro}
            </p>
          )}
          <Botao type="submit" disabled={!pronto || enviando}>
            {enviando
              ? novaConta
                ? 'Criando…'
                : 'Entrando…'
              : configurar
                ? 'Criar master e entrar'
                : criando
                  ? `Começar ${cadastro.dias} dias grátis`
                  : 'Entrar'}
          </Botao>
          {cadastro.aberto && !configurar && (
            <button
              type="button"
              className="text-sm text-muted hover:text-text"
              onClick={() => {
                setCriando((c) => !c)
                setErro('')
                setF((x) => ({ ...x, senha: '', confirmar: '' }))
              }}
            >
              {criando ? 'Já tenho conta: entrar' : 'Não tem conta? Criar grátis'}
            </button>
          )}
        </form>
      </Card>
    </div>
  )
}
