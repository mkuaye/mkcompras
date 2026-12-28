import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assinaturaValida, interpretarAviso, registrarAviso } from '../src/server/services/pagamentosEstudos.js';

const DIA = 86400000;
const agora = Date.parse('2027-01-10T12:00:00Z');

test('assinatura confere com o exemplo da documentação da Kiwify', () => {
  const corpo = '{"order_id":"9b1c2d3e-0000-4000-8000-000000000001","order_status":"paid","webhook_event_type":"order_approved"}';
  assert.equal(assinaturaValida(Buffer.from(corpo), 'bf18f352a4f981b91dfa3f6d8742a81080ab8c86', 'kiwify-token-de-teste'), true);
  assert.equal(assinaturaValida(Buffer.from(corpo + ' '), 'bf18f352a4f981b91dfa3f6d8742a81080ab8c86', 'kiwify-token-de-teste'), false);
  assert.equal(assinaturaValida(Buffer.from(corpo), 'bf18f352a4f981b91dfa3f6d8742a81080ab8c86', ''), false);
  assert.equal(assinaturaValida(Buffer.from(corpo), undefined, 'kiwify-token-de-teste'), false);
});

const assinatura = (evento, extra = {}) => ({
  order_id: 'p1',
  order_status: 'paid',
  webhook_event_type: evento,
  subscription_id: 's1',
  Customer: { email: ' Aluno@Exemplo.com ' },
  Subscription: {
    id: 's1',
    status: 'active',
    next_payment: '2027-02-10T03:00:00.000Z',
    customer_access: { has_access: true, active_period: true, access_until: '2027-02-10T03:00:00.000Z' },
    ...extra,
  },
});

test('compra aprovada libera até o fim do período mais 1 dia', () => {
  const r = interpretarAviso(assinatura('order_approved'), agora);
  assert.equal(r.acao, 'liberar');
  assert.equal(r.email, 'aluno@exemplo.com');
  assert.equal(r.acessoAte, Date.parse('2027-02-10T03:00:00.000Z') + DIA);
});

test('renovação também libera', () => {
  assert.equal(interpretarAviso(assinatura('subscription_renewed'), agora).acao, 'liberar');
});

test('reembolso e chargeback encerram na hora', () => {
  for (const ev of ['order_refunded', 'chargeback']) {
    const r = interpretarAviso({ ...assinatura(ev), order_status: 'refunded' }, agora);
    assert.equal(r.acao, 'revogar');
    assert.equal(r.acessoAte, agora);
  }
});

test('cancelamento mantém o acesso até o fim do período pago', () => {
  const r = interpretarAviso(assinatura('subscription_canceled'), agora);
  assert.equal(r.acao, 'cancelar');
  assert.equal(r.acessoAte, Date.parse('2027-02-10T03:00:00.000Z') + DIA);
  const semAcesso = interpretarAviso(assinatura('subscription_canceled', { customer_access: { has_access: false } }), agora);
  assert.equal(semAcesso.acessoAte, agora);
});

test('pix gerado, recusa e atraso não mudam o acesso', () => {
  for (const ev of ['pix_created', 'billet_created', 'order_rejected', 'subscription_late']) {
    assert.equal(interpretarAviso(assinatura(ev), agora).acao, 'nada');
  }
});

test('passe único sem assinatura usa ESTUDOS_PASSE_ATE', () => {
  process.env.ESTUDOS_PASSE_ATE = '2027-03-22T03:00:00Z';
  const r = interpretarAviso({ order_id: 'p2', order_status: 'paid', webhook_event_type: 'order_approved', Customer: { email: 'a@b.co' } }, agora);
  delete process.env.ESTUDOS_PASSE_ATE;
  assert.equal(r.acessoAte, Date.parse('2027-03-22T03:00:00Z') + DIA);
});

test('aviso repetido não é aplicado de novo; convite e master ficam de fora', async () => {
  const chamadas = [];
  let primeira = true;
  const query = async (sql, params) => {
    chamadas.push({ sql, params });
    if (sql.includes('insert into estudos_pagamentos')) {
      const r = primeira ? [{ id: 1 }] : [];
      primeira = false;
      return r;
    }
    if (sql.includes('update estudos_usuarios')) return [{ id: 7 }];
    return [];
  };
  const r1 = await registrarAviso(query, assinatura('order_approved'), agora);
  assert.deepEqual(r1, { ok: true, aplicado: true });
  const upd = chamadas.find((c) => c.sql.includes('update estudos_usuarios'));
  assert.match(upd.sql, /papel <> 'master'/);
  assert.match(upd.sql, /origem = 'cadastro'/);
  assert.equal(upd.params[0], 'aluno@exemplo.com');
  assert.equal(upd.params[2], 'assinante');
  const r2 = await registrarAviso(query, assinatura('order_approved'), agora);
  assert.equal(r2.duplicado, true);
});
