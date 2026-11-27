import { useState } from 'react'
import { entrarEstudos } from './acesso'
import { Botao, Card, Input } from './ui'

/** Tela de senha da página de Estudos */
export default function TelaSenha() {
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    if (!senha || enviando) return
    setErro('')
    setEnviando(true)
    try {
      await entrarEstudos(senha)
    } catch (err) {
      setErro(err.message || 'Não foi possível entrar.')
      setSenha('')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="w-full flex-1 flex items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm p-6 sm:p-8">
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <div>
            <h1 className="font-syne text-xl font-black">Estudos</h1>
            <p className="text-sm text-muted mt-1">Digite a senha para entrar.</p>
          </div>
          {/* username oculto: ajuda o gerenciador de senhas a salvar esta senha separada das outras do site */}
          <input type="text" name="username" autoComplete="username" value="estudos" readOnly hidden />
          <Input
            type="password"
            name="password"
            aria-label="Senha"
            placeholder="Senha"
            autoComplete="current-password"
            autoFocus
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
          {erro && (
            <p role="alert" className="text-sm text-error">
              {erro}
            </p>
          )}
          <Botao type="submit" disabled={!senha || enviando}>
            {enviando ? 'Conferindo…' : 'Entrar'}
          </Botao>
        </form>
      </Card>
    </div>
  )
}
