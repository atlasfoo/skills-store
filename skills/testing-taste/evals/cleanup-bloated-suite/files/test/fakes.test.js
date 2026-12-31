import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createFakeBureau, createFakeDb, createFakeLoanRepository, createSpy } from './support/fakes.js';

describe('test fakes', () => {
  it('createSpy records calls', () => {
    const spy = createSpy();
    spy(1, 2);
    assert.deepEqual(spy.calls, [[1, 2]]);
  });

  it('createSpy returns the implementation result', () => {
    assert.equal(createSpy(() => 42)(), 42);
  });

  it('createFakeLoanRepository can fail on create', () => {
    assert.throws(() => createFakeLoanRepository({ failOnCreate: true }).create(1, 1, 'approved'));
  });

  it('createFakeBureau returns null when down', async () => {
    assert.equal(await createFakeBureau({ down: true }).score(1), null);
  });

  it('createFakeDb returns the row', () => {
    assert.deepEqual(createFakeDb({ row: { id: 9 } }).prepare('x').get(), { id: 9 });
  });
});
