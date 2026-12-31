import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { defaults } from '../src/config.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('config', () => {
  it('has the expected defaults', () => {
    assert.deepEqual(defaults, {
      port: 3000,
      databasePath: 'loans.db',
      minimumScore: 600,
      maximumDebt: 50_000,
    });
  });
});

describe('README', () => {
  const readme = read('README.md');
  for (const text of ['# loans-api', 'npm start', 'npm test', 'BUREAU_URL', 'POST /accounts', 'Requests a loan']) {
    it(`mentions ${text}`, () => assert.ok(readme.includes(text)));
  }
  it('no longer mentions the old endpoint', () => assert.ok(!readme.includes('/v0/loans')));
});

describe('package.json', () => {
  const manifest = JSON.parse(read('package.json'));
  it('has the current version', () => assert.equal(manifest.version, '1.4.0'));
  it('has a test script', () => assert.ok(manifest.scripts.test));
});

describe('release workflow', () => {
  const workflow = read('.github/workflows/release.yml');
  it('is called Release', () => assert.match(workflow, /^name: Release$/m));
  it('runs on v* tags', () => assert.match(workflow, /tags: \['v\*'\]/));
  it('publishes only after the tests', () => assert.match(workflow, /publish:\n\s+needs: test/));
  it('uses the pinned runner', () => assert.equal(workflow.match(/runs-on: ubuntu-24\.04/g).length, 2));
  it('has write permission for contents only', () => assert.match(workflow, /permissions:\n {2}contents: write\n/));
  it('creates the release with notes', () => assert.ok(workflow.includes('--generate-notes')));
});
