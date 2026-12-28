import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PALAVRAS_10MIN, fimDoBloco, tarefaDe10Min } from '../src/components/Estudos/trilha/sessao10.js';

const cartao = (palavras, pergunta = false) => ({ md: Array(palavras).fill('lei').join(' '), pergunta: pergunta ? {} : null });

test('bloco junta cartões até ~10 minutos de leitura', () => {
  const cartoes = Array.from({ length: 10 }, () => cartao(300));
  assert.equal(fimDoBloco(cartoes, 0), 4); // 5 x 300 = 1500 >= 1300
  assert.equal(fimDoBloco(cartoes, 5), 9);
});

test('o último pedaço pequeno entra no bloco atual', () => {
  const cartoes = [cartao(700), cartao(700), cartao(200)];
  assert.equal(fimDoBloco(cartoes, 0), 2);
});

test('um cartão maior que o limite vira um bloco sozinho', () => {
  assert.equal(fimDoBloco([cartao(PALAVRAS_10MIN * 2), cartao(PALAVRAS_10MIN)], 0), 0);
});

test('a pergunta rápida conta como tempo', () => {
  const sem = Array.from({ length: 12 }, () => cartao(240));
  const com = Array.from({ length: 12 }, () => cartao(240, true));
  assert.ok(fimDoBloco(com, 0) < fimDoBloco(sem, 0));
});

test('tarefa de 10 min segue a ordem da sessão de hoje e pula o que não cabe', () => {
  assert.deepEqual(tarefaDe10Min([{ k: 'b', key: 'm1' }, { k: 't', key: 'dt' }]), { k: 't', key: 'dt', bloco: true });
  assert.deepEqual(tarefaDe10Min([{ k: 's', key: 'x', m: 6 }, { k: 't', key: 'dt' }]), { k: 's', key: 'x' });
  assert.deepEqual(tarefaDe10Min([{ k: 'q', key: 'dt', done: true }, { k: 'q', key: 'pt' }]), { k: 'q', key: 'pt', curta: true });
  assert.equal(tarefaDe10Min([{ k: 'f', key: 'a' }]), null);
});
