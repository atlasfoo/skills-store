import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { startSystem } from './support/system.js';

describe('requesting a loan', () => {
  test('is approved for an active account with a good score', async (t) => {
    const system = await startSystem(t);
    system.bureauReplies(200, { score: 600 });
    const account = await system.openAccount();

    const loan = await system.post(`/accounts/${account}/loans`, { amount: 1000 });

    assert.equal(loan.status, 201);
    assert.equal(loan.body.status, 'approved');
    assert.deepEqual((await system.get(`/accounts/${account}/loans`)).body, [loan.body]);
  });

  test('is rejected when the account is frozen', async (t) => {
    const system = await startSystem(t);
    const account = await system.openAccount();
    await system.post(`/accounts/${account}/freeze`);

    const loan = await system.post(`/accounts/${account}/loans`, { amount: 1000 });

    assert.deepEqual(loan, { status: 422, body: { code: 'account_not_active' } });
  });

  test('is rejected when the score is below the minimum', async (t) => {
    const system = await startSystem(t);
    system.bureauReplies(200, { score: 599 });
    const account = await system.openAccount();

    const loan = await system.post(`/accounts/${account}/loans`, { amount: 1000 });

    assert.deepEqual(loan, { status: 422, body: { code: 'low_score' } });
  });

  test('is rejected when it would take the debt above the maximum', async (t) => {
    const system = await startSystem(t, { maximumDebt: 1500 });
    const account = await system.openAccount();
    await system.post(`/accounts/${account}/loans`, { amount: 1000 });

    const second = await system.post(`/accounts/${account}/loans`, { amount: 501 });

    assert.deepEqual(second, { status: 422, body: { code: 'maximum_debt_exceeded' } });
  });

  test('waits for review when the credit bureau is down', async (t) => {
    const system = await startSystem(t);
    system.bureauReplies(503);
    const account = await system.openAccount();

    const loan = await system.post(`/accounts/${account}/loans`, { amount: 1000 });

    assert.equal(loan.body.status, 'pending_review');
  });
});
