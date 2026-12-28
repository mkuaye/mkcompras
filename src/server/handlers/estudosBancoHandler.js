import { buscar, contar, estatisticas, getDb, porIds, sortear } from '../services/bancoQuestoes.js';
import { discursivaPorId, indiceTeoria, itensComProva, listarDiscursivas, listarProvas, listarTrilhas, provaCompleta, topicoTeoria, trilhaPorId } from '../services/conteudoEstudos.js';
import * as contas from '../services/acessoEstudos.js';
import { ErroAcesso, exigirAcesso, exigirAssinatura, exigirMaster } from '../services/acessoEstudos.js';
import { detalheProgresso, diaDe, resumoProgresso } from '../services/painelEstudos.js';

/**
 * Módulo de Estudos: logins, progresso de cada usuário, admin do master e o conteúdo (somente leitura).
 * Questões de data/questoes/, teoria de data/teoria/, provas anteriores de data/provas/ e discursivas de data/discursivas/.
 *
 * POST /api/estudos-banco { acao, ...dados }
 * Sem token:
 *  situacao                                     { precisaConfigurar, cadastroAberto, diasTeste, checkoutUrl }
 *  cadastrar { nome, email, senha }             conta nova com dias de teste (só com ESTUDOS_CADASTRO_ABERTO=1)
 *  configurar-master { nome, email, senha, codigo }   cria o master (uma única vez) e devolve { token, expira, usuario }
 *  entrar { email, senha }                      devolve { token, expira, usuario }
 * Só o master:
 *  admin-visao          todos os logins com o resumo do progresso de cada um
 *  admin-progresso      { id } → detalhe do progresso de um login
 *  admin-criar          { nome, email, senha }
 *  admin-atualizar      { id, nome?, email?, senha?, ativo? }
 *  admin-excluir        { id }
 * As demais exigem Authorization: Bearer <token>. As de conteúdo (de contar em diante) também exigem o teste
 * ou a assinatura em dia: vencidos, respondem 402. A conta e o progresso continuam funcionando.
 *  eu                   dados da conta (relê o prazo de acesso no banco, por exemplo depois de pagar)
 *  trocar-senha         { atual, nova } → token novo (as sessões em outros aparelhos caem)
 *  progresso-versao     só a versão salva (para saber se outro aparelho salvou)
 *  progresso-baixar     { dados, versao, atualizadoEm }
 *  progresso-salvar     { dados, versaoBase } → { versao } ou { conflito, dados, versao }
 *  arquivo-salvar       texto de uma aula/material { id, conteudo }
 *  arquivos-ler         { ids } → { arquivos: { id: texto } }
 *  arquivos-apagar      { ids } ou { todos: true }
 *  contar | buscar      questões de um tópico
 *  simulado             sorteio por disciplina para montar um simulado
 *  porIds               questões pelo id (correção de simulados)
 *  estatisticas         total por disciplina
 *  teoria-indice        matérias, seções e tópicos de teoria
 *  teoria-topico        texto de um tópico, com as questões de prova ligadas a ele
 *  provas               provas anteriores disponíveis
 *  prova                itens de uma prova (todas as matérias ou as escolhidas)
 *  prova-itens          itens avulsos pelo id ("prova#numero"), para a revisão de erros
 *  discursivas          questões discursivas disponíveis (sem o padrão de resposta)
 *  discursiva           { id } enunciado, quesitos e padrão de resposta de uma discursiva
 *  trilhas              trilhas gamificadas disponíveis
 *  trilha               { id } mundos e lições de uma trilha, com os tópicos de teoria ligados
 */

const idsValidos = (v) => (Array.isArray(v) ? v.slice(0, 5000) : []);

const criteriosTopico = (b) => {
  const caminho = Array.isArray(b.caminho) ? b.caminho.map(String) : [];
  return {
    disciplina: b.disciplina,
    assunto: caminho.at(-1) || '',
    contexto: caminho.slice(0, -1).join(' '),
    estilo: b.estilo,
    excluir: idsValidos(b.excluir),
  };
};

// Sem token
const acoesPublicas = {
  situacao: (q) => contas.situacao(q),
  'configurar-master': (q, b) => contas.configurarMaster(q, b),
  entrar: (q, b) => contas.entrar(q, b),
  cadastrar: (q, b) => contas.cadastrar(q, b),
};

// Só o master: recebem (query, master, corpo)
const acoesAdmin = {
  async 'admin-visao'(q) {
    const logins = await contas.listarLogins(q);
    const progressos = await q(`select usuario_id, dados from estudos_progresso`);
    const dadosDe = Object.fromEntries(progressos.map((p) => [p.usuario_id, typeof p.dados === 'string' ? JSON.parse(p.dados) : p.dados]));
    const hoje = diaDe(new Date().toISOString());
    return {
      hoje,
      usuarios: logins.map((u) => ({ ...u, resumo: dadosDe[u.id] ? resumoProgresso(dadosDe[u.id], hoje) : null })),
    };
  },
  async 'admin-progresso'(q, _m, b) {
    const id = Number(b.id);
    const [login] = (await contas.listarLogins(q)).filter((u) => u.id === id);
    if (!login) throw new ErroUso('Login não encontrado.');
    const { dados } = await contas.baixarProgresso(q, id);
    return { usuario: login, hoje: diaDe(new Date().toISOString()), detalhe: dados ? detalheProgresso(dados) : null };
  },
  'admin-criar': (q, m, b) => contas.criarLogin(q, m, b),
  'admin-atualizar': (q, m, b) => contas.atualizarLogin(q, m, b),
  'admin-excluir': (q, m, b) => contas.excluirLogin(q, m, b),
};

// Ações da conta: recebem (query, usuarioId, corpo)
const acoesConta = {
  eu: (q, u) => contas.eu(q, u),
  'trocar-senha': (q, u, b) => contas.trocarSenha(q, u, b),
  'progresso-versao': (q, u) => contas.versaoProgresso(q, u),
  'progresso-baixar': (q, u) => contas.baixarProgresso(q, u),
  'progresso-salvar': (q, u, b) => contas.salvarProgresso(q, u, b),
  'arquivo-salvar': (q, u, b) => contas.salvarArquivo(q, u, b),
  'arquivos-ler': (q, u, b) => contas.lerArquivos(q, u, b),
  'arquivos-apagar': (q, u, b) => (b.todos === true ? contas.apagarTodosArquivos(q, u) : contas.apagarArquivos(q, u, b)),
};

const acoes = {
  async contar(b) {
    return { total: await contar(criteriosTopico(b)) };
  },

  async buscar(b) {
    return { questoes: await buscar({ ...criteriosTopico(b), limite: b.quantidade }) };
  },

  async simulado(b) {
    const itens = (Array.isArray(b.itens) ? b.itens : []).slice(0, 40);
    if (!itens.length) throw new ErroUso('Escolha ao menos uma disciplina.');
    const resultado = [];
    // Duas disciplinas do edital podem puxar do mesmo arquivo (ex.: Comércio Internacional e Legislação Aduaneira):
    // a mesma questão não entra duas vezes no simulado
    const usadas = [];
    for (const it of itens) {
      const questoes = await sortear({
        disciplina: it.disciplina,
        estilo: b.estilo,
        quantidade: it.quantidade,
        evitar: idsValidos(b.evitar),
        excluir: [...idsValidos(b.excluir), ...usadas],
      });
      usadas.push(...questoes.map((q) => q.id));
      resultado.push({ disciplinaId: it.disciplinaId, disciplina: it.disciplina, pedidas: Number(it.quantidade) || 0, questoes });
    }
    return { itens: resultado };
  },

  async porIds(b) {
    return { questoes: await porIds(idsValidos(b.ids)) };
  },

  async estatisticas() {
    return estatisticas();
  },

  async 'teoria-indice'() {
    return indiceTeoria(await getDb());
  },

  async 'teoria-topico'(b) {
    const topico = await topicoTeoria(await getDb(), b.id);
    if (!topico) throw new ErroUso('Tópico não encontrado.');
    return { topico };
  },

  async provas() {
    return listarProvas(await getDb());
  },

  async prova(b) {
    const prova = await provaCompleta(await getDb(), b.id, b.disciplinas);
    if (!prova) throw new ErroUso('Prova não encontrada.');
    return { prova };
  },

  async 'prova-itens'(b) {
    const ids = idsValidos(b.ids).map(String).slice(0, 300);
    return { itens: await itensComProva(await getDb(), ids) };
  },

  async discursivas() {
    return listarDiscursivas(await getDb());
  },

  async trilhas() {
    return listarTrilhas(await getDb());
  },

  async trilha(b) {
    const trilha = await trilhaPorId(await getDb(), b.id);
    if (!trilha) throw new ErroUso('Trilha não encontrada.');
    return { trilha };
  },

  async discursiva(b) {
    const discursiva = await discursivaPorId(await getDb(), b.id);
    if (!discursiva) throw new ErroUso('Questão discursiva não encontrada.');
    return { discursiva };
  },
};

class ErroUso extends Error {}

export default async function estudosBancoHandler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' });

  const corpo = req.body || {};
  res.setHeader('Cache-Control', 'no-store');

  try {
    if (Object.hasOwn(acoesPublicas, corpo.acao)) return res.status(200).json(await acoesPublicas[corpo.acao](await getDb(), corpo));

    if (Object.hasOwn(acoesConta, corpo.acao)) {
      const query = await getDb();
      const usuario = await exigirAcesso(query, req);
      return res.status(200).json(await acoesConta[corpo.acao](query, usuario.id, corpo));
    }

    if (Object.hasOwn(acoesAdmin, corpo.acao)) {
      const query = await getDb();
      const usuario = await exigirAcesso(query, req);
      exigirMaster(usuario);
      return res.status(200).json(await acoesAdmin[corpo.acao](query, usuario, corpo));
    }

    const acao = Object.hasOwn(acoes, corpo.acao) ? acoes[corpo.acao] : null;
    if (!acao) return res.status(400).json({ error: 'Ação inválida.' });
    exigirAssinatura(await exigirAcesso(await getDb(), req));
    return res.status(200).json(await acao(corpo));
  } catch (err) {
    if (err instanceof ErroAcesso) return res.status(err.status).json({ error: err.message });
    if (err instanceof ErroUso) return res.status(400).json({ error: err.message });
    // O detalhe (que pode citar o banco ou o servidor) fica só no log
    console.error('estudos-banco:', err);
    return res.status(500).json({ error: 'Banco de questões indisponível no momento. Tente de novo em instantes.' });
  }
}
