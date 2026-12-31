import { createServer } from 'node:http';
import { createApp } from '../../src/app.js';

const listen = (server) =>
  new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`)));

// Set here so that no test depends on the product's defaults.
const settings = { minimumScore: 600, maximumDebt: 50_000 };

/** The whole API on a real database, with a credit bureau that answers well. */
export async function startSystem(t, options = {}) {
  let bureauReply = { status: 200, body: { score: 720 } };
  const bureau = createServer((_, response) => {
    response.writeHead(bureauReply.status, { 'content-type': 'application/json' });
    response.end(JSON.stringify(bureauReply.body));
  });
  const app = createApp({ databasePath: ':memory:', bureauUrl: await listen(bureau), ...settings, ...options });
  const url = await listen(app);
  t.after(() => {
    app.close();
    bureau.close();
  });

  const call = async (method, path, body) => {
    const response = await fetch(url + path, { method, body: body && JSON.stringify(body) });
    return { status: response.status, body: await response.json() };
  };
  return {
    get: (path) => call('GET', path),
    post: (path, body) => call('POST', path, body),
    bureauReplies: (status, body = {}) => (bureauReply = { status, body }),
    openAccount: async (holder = 'Ana') => (await call('POST', '/accounts', { holder })).body.id,
  };
}
