import { useRef, useState } from 'react'
import { useEstudosStore, diaKey, formatDataHora } from '../../../store/estudosStore'
import { lerVarios, salvarVarios } from '../../../store/estudosArquivos'
import { apiEstudos, iniciarSessao, sessaoAtual } from '../acesso'
import { consultar, enviar, useNuvem } from '../nuvem'
import { Botao, Campo, Card, CardTitulo, Input, PageHeader, confirmar } from '../ui'

const ESTADOS = {
  salvo: 'Tudo salvo na conta.',
  pendente: 'Há alterações esperando para ir para a conta.',
  salvando: 'Salvando…',
  offline: 'Sem conexão. As alterações estão guardadas neste navegador e vão para a conta quando a conexão voltar.',
  erro: 'Erro ao salvar na conta.',
}

function CardConta() {
  const { estado, salvoEm, erro } = useNuvem()
  const usuario = sessaoAtual()?.usuario
  const [senha, setSenha] = useState({ atual: '', nova: '', aberto: false })
  const [msg, setMsg] = useState(null)

  const trocar = async (e) => {
    e.preventDefault()
    setMsg(null)
    try {
      // As sessões em outros aparelhos caem; esta continua com o token novo
      iniciarSessao(await apiEstudos('trocar-senha', { atual: senha.atual, nova: senha.nova }))
      setSenha({ atual: '', nova: '', aberto: false })
      setMsg({ ok: true, texto: 'Senha trocada. Nos outros aparelhos será preciso entrar de novo.' })
    } catch (err) {
      setMsg({ ok: false, texto: err.message })
    }
  }

  return (
    <Card className="p-5 flex flex-col gap-3">
      <CardTitulo>Sua conta</CardTitulo>
      <div className="text-sm">
        <div className="font-semibold">{usuario?.nome || usuario?.email}</div>
        {usuario?.nome && <div className="text-muted text-xs">{usuario.email}</div>}
      </div>
      <div className={estado === 'erro' ? 'text-sm text-error' : 'text-sm text-muted'}>
        {ESTADOS[estado]} {estado === 'erro' && erro}
        {salvoEm && <div className="text-xs mt-1">Último salvamento: {formatDataHora(salvoEm)}</div>}
      </div>
      <div className="flex flex-wrap gap-2">
        <Botao tamanho="sm" variante="secundario" onClick={() => enviar().catch(() => {})} disabled={estado === 'salvando'}>
          ☁ Salvar agora
        </Botao>
        <Botao tamanho="sm" variante="secundario" onClick={() => consultar(true)} disabled={estado === 'salvando'}>
          ⟳ Buscar da conta
        </Botao>
        <Botao tamanho="sm" variante="secundario" onClick={() => setSenha((x) => ({ ...x, aberto: !x.aberto }))}>
          Trocar senha
        </Botao>
      </div>
      {senha.aberto && (
        <form onSubmit={trocar} className="flex flex-col gap-2 border-t border-border pt-3">
          <Campo label="Senha atual">
            <Input type="password" autoComplete="current-password" value={senha.atual} onChange={(e) => setSenha((x) => ({ ...x, atual: e.target.value }))} />
          </Campo>
          <Campo label="Nova senha (mínimo 8 caracteres)">
            <Input type="password" autoComplete="new-password" value={senha.nova} onChange={(e) => setSenha((x) => ({ ...x, nova: e.target.value }))} />
          </Campo>
          <Botao type="submit" tamanho="sm" disabled={!senha.atual || senha.nova.length < 8}>
            Salvar nova senha
          </Botao>
        </form>
      )}
      {msg && <div className={msg.ok ? 'text-sm text-success' : 'text-sm text-error'}>{msg.texto}</div>}
    </Card>
  )
}

export default function Dados() {
  const store = useEstudosStore()
  const { exportar, importar, resetar } = store
  const arquivo = useRef(null)
  const [msg, setMsg] = useState(null)

  const baixar = async () => {
    const dados = exportar()
    // Texto das aulas e materiais fica no IndexedDB; PDFs ficam de fora para o arquivo não ficar enorme
    let conteudos = {}
    try {
      conteudos = await lerVarios(dados.materiais.filter((m) => m.tipo === 'aula' || m.tipo === 'texto').map((m) => m.id))
    } catch {
      setMsg({ ok: false, texto: 'Não foi possível ler as aulas salvas; o backup sairá sem o texto delas.' })
    }
    const blob = new Blob([JSON.stringify({ ...dados, conteudos }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `estudos-backup-${diaKey()}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMsg({ ok: true, texto: 'Backup baixado.' })
  }

  const carregar = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const dados = JSON.parse(await f.text())
      if (!confirmar('Importar este backup vai SUBSTITUIR todos os dados atuais, também na sua conta. Continuar?')) return
      if (dados.conteudos) await salvarVarios(dados.conteudos)
      importar(dados)
      setMsg({ ok: true, texto: `Backup importado: ${dados.concursos.length} concurso(s).` })
    } catch (err) {
      setMsg({ ok: false, texto: `Não foi possível importar: ${err.message}` })
    }
  }

  const contagens = [
    ['Concursos', store.concursos.length],
    ['Disciplinas', store.disciplinas.length],
    ['Tópicos', store.topicos.length],
    ['Sessões', store.sessoes.length],
    ['Lançamentos de questões', store.questoes.length],
    ['Revisões', store.revisoes.length],
    ['Simulados', store.simulados.length],
    ['Flashcards', store.flashcards.length],
    ['Anotações', store.notas.length],
    ['Aulas e materiais', store.materiais.length],
    ['Questões da sala de estudo', store.exercicios.length],
    ['Dúvidas (tutor antigo)', store.duvidas.length],
  ]

  return (
    <div>
      <PageHeader
        titulo="Backup e dados"
        descricao="Seu progresso fica salvo na sua conta e aparece em qualquer aparelho em que você entrar. O texto das aulas e materiais também vai para a conta; PDFs anexados ficam só no navegador em que foram adicionados. O arquivo de backup continua disponível para guardar uma cópia sua."
      />
      {msg && <div className={`mb-4 text-sm px-4 py-3 rounded-xl border ${msg.ok ? 'border-success text-success' : 'border-error text-error'}`}>{msg.texto}</div>}
      <div className="grid md:grid-cols-2 gap-5">
        <CardConta />
        <Card className="p-5 flex flex-col gap-3">
          <CardTitulo>Exportar / importar</CardTitulo>
          <Botao onClick={baixar}>⇩ Baixar backup (.json)</Botao>
          <Botao variante="secundario" onClick={() => arquivo.current?.click()}>⇧ Importar backup</Botao>
          <input ref={arquivo} type="file" accept="application/json,.json" className="hidden" onChange={carregar} />
          <div className="border-t border-border pt-3 mt-2">
            <Botao
              variante="perigo"
              className="w-full"
              onClick={() => confirmar('Apagar TODOS os dados de estudo da sua conta, em todos os aparelhos? Faça um backup antes.') && confirmar('Tem certeza absoluta?') && resetar()}
            >
              Apagar todos os dados
            </Botao>
          </div>
        </Card>
        <Card className="p-5">
          <CardTitulo>O que está salvo</CardTitulo>
          {contagens.map(([k, v]) => (
            <div key={k} className="flex justify-between text-sm py-1.5 border-t border-border first:border-t-0">
              <span className="text-muted">{k}</span>
              <strong>{v}</strong>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}
