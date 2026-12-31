import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { LoanService, Rejection } from '../src/loan-service.js';

describe('LoanService', () => {
  const account = { id: 1, holder: 'Ana', status: 'active' };
  let loans;
  let bureau;
  let service;

  beforeEach(() => {
    loans = { list: mock.fn(() => []), create: mock.fn((id, amount, status) => ({ id: 1, amount, status })) };
    bureau = { score: mock.fn(async () => 720) };
    service = new LoanService({ loans, bureau, config: { minimumScore: 600, maximumDebt: 50_000 } });
  });

  it('calls the bureau and the repository', async () => {
    await service.request(account, 100);
    assert.equal(bureau.score.mock.callCount(), 1);
    assert.deepEqual(loans.create.mock.calls[0].arguments, [1, 100, 'approved']);
  });

  it('throws Rejection when the status is not active', async () => {
    await assert.rejects(service.request({ ...account, status: 'frozen' }, 100), Rejection);
    assert.equal(loans.create.mock.callCount(), 0);
  });
});
