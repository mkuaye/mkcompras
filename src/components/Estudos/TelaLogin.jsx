import { useEffect, useState } from 'react'
import { configurarMaster, entrarConta, situacaoLogin } from './acesso'
import { Botao, Campo, Card, Input } from './ui'
import { MarcaConcursin } from './marca'

/**
 * Entrada da página de Estudos. Não há cadastro: os logins são criados pelo master.
 * Enquanto não existe nenhum login, a tela pede para configurar o master (com o código de acesso).
 */
export default function TelaLogin() {
  // null = consultando o servidor; 'falhou' = sem resposta (não dá para saber se o master existe)
  const [estado, setEstado] = useState(null)
  const [configurar, setConfigurar] = useState(false)
  const [f, setF] = useState({ nome: '', email: '', senha: '', confirmar: '', codigo: '' })
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const campo = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))

  const consultar = () => {
    setEstado(null)
    situacaoLogin()
      .then((r) => {
        setConfigurar(!!r.precisaConfigurar)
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

  const pronto = f.email.trim() && f.senha && (!configurar || (f.codigo && f.confirmar))

  const enviar = async (e) => {
    e.preventDefault()
    if (!pronto || enviando) return
    setErro('')
    if (configurar && f.senha.length < 8) return setErro('A senha precisa ter pelo menos 8 caracteres.')
    if (configurar && f.senha !== f.confirmar) return setErro('As senhas não conferem.')
    setEnviando(true)
    try {
      if (configurar) await configurarMaster({ nome: f.nome, email: f.email, senha: f.senha, codigo: f.codigo })
      else await entrarConta(f.email, f.senha)
    } catch (err) {
      if (err.status === 409 && configurar) setConfigurar(false)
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
            ) : (
              <h1>
                <MarcaConcursin tamanho="lg" slogan />
              </h1>
            )}
            <p className="text-sm text-muted mt-1">
              {configurar
                ? 'Ainda não existe nenhum login. Crie o seu usuário master: com ele você cria os outros logins e acompanha o progresso de todos.'
                : 'Entre com o seu login. Não tem um? Peça ao administrador.'}
            </p>
          </div>
          {configurar && (
            <Campo label="Nome">
              <Input name="name" autoComplete="name" value={f.nome} onChange={campo('nome')} />
            </Campo>
          )}
          <Campo label="E-mail">
            <Input type="email" name="email" autoComplete="username" autoFocus value={f.email} onChange={campo('email')} />
          </Campo>
          <Campo label="Senha">
            <Input type="password" name="password" autoComplete={configurar ? 'new-password' : 'current-password'} value={f.senha} onChange={campo('senha')} />
          </Campo>
          {configurar && (
            <>
              <Campo label="Confirme a senha">
                <Input type="password" name="confirm-password" autoComplete="new-password" value={f.confirmar} onChange={campo('confirmar')} />
              </Campo>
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
            {enviando ? (configurar ? 'Criando…' : 'Entrando…') : configurar ? 'Criar master e entrar' : 'Entrar'}
          </Botao>
        </form>
      </Card>
    </div>
  )
}
