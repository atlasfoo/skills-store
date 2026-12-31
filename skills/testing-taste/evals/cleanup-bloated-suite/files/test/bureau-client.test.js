import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { BureauClient } from '../src/bureau-client.js';
import { createSpy } from './support/fakes.js';

describe('BureauClient', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = createSpy(async () => ({ ok: true, json: async () => ({ score: 700 }) }));
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('stores the base url', () => assert.equal(new BureauClient('http://b').baseUrl, 'http://b'));

  it('calls fetch with the score url', async () => {
    await new BureauClient('http://b').score(7);
    assert.deepEqual(globalThis.fetch.calls, [['http://b/score/7']]);
  });

  it('returns the score', async () => {
    assert.equal(await new BureauClient('http://b').score(7), 700);
  });

  it('returns null when the response is not ok', async () => {
    globalThis.fetch = createSpy(async () => ({ ok: false }));
    assert.equal(await new BureauClient('http://b').score(7), null);
  });

  it('returns null when fetch throws', async () => {
    globalThis.fetch = createSpy(async () => {
      throw new Error('network');
    });
    assert.equal(await new BureauClient('http://b').score(7), null);
  });
});
