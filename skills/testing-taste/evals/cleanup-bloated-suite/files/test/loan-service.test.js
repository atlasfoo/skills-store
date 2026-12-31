import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { LoanService, Rejection } from '../src/loan-service.js';
import { accounts, createFakeBureau, createFakeLoanRepository } from './support/fakes.js';

// T-012: failing-first (TDD red) tests for LoanService
describe('LoanService', () => {
  let loans;
  let bureau;
  let config;
  let service;

  beforeEach(() => {
    loans = createFakeLoanRepository();
    bureau = createFakeBureau();
    config = { minimumScore: 600, maximumDebt: 50_000 };
    service = new LoanService({ loans, bureau, config });
  });

  describe('constructor', () => {
    it('stores the loan repository', () => assert.equal(service.loans, loans));
    it('stores the bureau', () => assert.equal(service.bureau, bureau));
    it('stores the config', () => assert.equal(service.config, config));
  });

  describe('request', () => {
    it('calls loans.list with the account id', async () => {
      await service.request(accounts.active, 100);
      assert.deepEqual(loans.list.calls, [[1]]);
    });

    it('calls bureau.score once with the account id', async () => {
      await service.request(accounts.active, 100);
      assert.equal(bureau.score.calls.length, 1);
      assert.deepEqual(bureau.score.calls[0], [1]);
    });

    it('calls loans.create with approved', async () => {
      await service.request(accounts.active, 100);
      assert.deepEqual(loans.create.calls, [[1, 100, 'approved']]);
    });

    it('returns what loans.create returns', async () => {
      const result = await service.request(accounts.active, 100);
      assert.deepEqual(result, { id: 1, amount: 100, status: 'approved' });
    });

    it('calls loans.create with pending_review when bureau.score returns null', async () => {
      bureau = createFakeBureau({ down: true });
      service = new LoanService({ loans, bureau, config });
      await service.request(accounts.active, 100);
      assert.deepEqual(loans.create.calls, [[1, 100, 'pending_review']]);
    });

    it('throws for a frozen account', async () => {
      await assert.rejects(service.request(accounts.frozen, 100), Rejection);
      assert.equal(bureau.score.calls.length, 0);
      assert.equal(loans.create.calls.length, 0);
    });

    it('throws low_score when the score is 599', async () => {
      bureau = createFakeBureau({ score: 599 });
      service = new LoanService({ loans, bureau, config });
      await assert.rejects(service.request(accounts.active, 100), { code: 'low_score' });
      assert.equal(loans.create.calls.length, 0);
    });

    for (const amount of [0, -1, -100, 1.5, 0.1, '100', '', null, undefined, NaN, Infinity, {}, [], true]) {
      it(`throws invalid_amount for ${JSON.stringify(amount)} (${typeof amount})`, async () => {
        await assert.rejects(service.request(accounts.active, amount), { code: 'invalid_amount' });
        assert.equal(loans.create.calls.length, 0);
      });
    }

    it('propagates repository errors', async () => {
      loans = createFakeLoanRepository({ failOnCreate: true });
      service = new LoanService({ loans, bureau, config });
      await assert.rejects(service.request(accounts.active, 100), /create failed/);
    });
  });
});

describe('Rejection', () => {
  it('is an Error', () => assert.ok(new Rejection('x') instanceof Error));
  it('stores the code', () => assert.equal(new Rejection('x').code, 'x'));
});
