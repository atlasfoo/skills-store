import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AccountRepository } from '../src/account-repository.js';
import { LoanRepository } from '../src/loan-repository.js';
import { createFakeDb } from './support/fakes.js';

describe('AccountRepository', () => {
  it('creates the table in the constructor', () => {
    const db = createFakeDb();
    new AccountRepository(db);
    assert.equal(db.exec.calls.length, 1);
    assert.match(db.exec.calls[0][0], /CREATE TABLE IF NOT EXISTS account/);
  });

  it('executes the INSERT with holder and date', () => {
    const db = createFakeDb({ row: { id: 1, holder: 'Ana', status: 'active', opened_at: 'x' } });
    new AccountRepository(db).create('Ana', 'x');
    assert.equal(db.prepare.calls[0][0], 'INSERT INTO account (holder, opened_at) VALUES (?, ?)');
    assert.deepEqual(db.statement.run.calls[0], ['Ana', 'x']);
  });

  it('maps opened_at to openedAt', () => {
    const db = createFakeDb({ row: { id: 1, holder: 'Ana', status: 'active', opened_at: 'x' } });
    assert.equal(new AccountRepository(db).find(1).openedAt, 'x');
  });

  it('returns undefined when there is no row', () => {
    assert.equal(new AccountRepository(createFakeDb()).find(1), undefined);
  });

  it('executes the UPDATE in setStatus', () => {
    const db = createFakeDb();
    new AccountRepository(db).setStatus(1, 'frozen');
    assert.equal(db.prepare.calls[0][0], 'UPDATE account SET status = ? WHERE id = ?');
    assert.deepEqual(db.statement.run.calls[0], ['frozen', 1]);
  });
});

describe('LoanRepository', () => {
  it('executes the INSERT with the loan data', () => {
    const db = createFakeDb();
    const loan = new LoanRepository(db).create(1, 100, 'approved');
    assert.deepEqual(db.statement.run.calls[0], [1, 100, 'approved']);
    assert.deepEqual(loan, { id: 1, amount: 100, status: 'approved' });
  });

  it('executes the SELECT in list', () => {
    const db = createFakeDb({ row: { id: 1, amount: 100, status: 'approved' } });
    new LoanRepository(db).list(1);
    assert.match(db.prepare.calls[0][0], /SELECT id, amount, status FROM loan/);
  });
});
