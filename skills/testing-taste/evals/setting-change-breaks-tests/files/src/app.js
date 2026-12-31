import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { AccountRepository } from './account-repository.js';
import { BureauClient } from './bureau-client.js';
import { defaults } from './config.js';
import { LoanRepository } from './loan-repository.js';
import { LoanService, Rejection } from './loan-service.js';

async function readJson(request) {
  let body = '';
  for await (const chunk of request) body += chunk;
  return body ? JSON.parse(body) : {};
}

export function createApp({ databasePath, bureauUrl, now = () => new Date(), ...overrides }) {
  const config = { ...defaults, ...overrides };
  const db = new DatabaseSync(databasePath ?? config.databasePath);
  const accounts = new AccountRepository(db);
  const loans = new LoanRepository(db);
  const service = new LoanService({ loans, bureau: new BureauClient(bureauUrl), config });

  const server = createServer(async (request, response) => {
    const send = (status, body) => {
      response.writeHead(status, { 'content-type': 'application/json' });
      response.end(JSON.stringify(body));
    };
    try {
      const [, resource, id, action] = new URL(request.url, 'http://localhost').pathname.split('/');
      if (resource !== 'accounts') return send(404, { code: 'not_found' });
      if (!id && request.method === 'POST') {
        const { holder } = await readJson(request);
        if (!holder) return send(422, { code: 'holder_required' });
        return send(201, accounts.create(holder, now().toISOString()));
      }
      const account = accounts.find(Number(id));
      if (!account) return send(404, { code: 'account_not_found' });
      if (action === 'freeze' && request.method === 'POST') {
        accounts.setStatus(account.id, 'frozen');
        return send(200, accounts.find(account.id));
      }
      if (action === 'loans' && request.method === 'GET') return send(200, loans.list(account.id));
      if (action === 'loans' && request.method === 'POST') {
        const { amount } = await readJson(request);
        return send(201, await service.request(account, amount));
      }
      return send(404, { code: 'not_found' });
    } catch (error) {
      if (error instanceof Rejection) return send(422, { code: error.code });
      if (error instanceof SyntaxError) return send(400, { code: 'invalid_json' });
      return send(500, { code: 'internal_error' });
    }
  });
  server.on('close', () => db.close());
  return server;
}
