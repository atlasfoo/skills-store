export function createSpy(implementation = () => undefined) {
  const spy = (...args) => {
    spy.calls.push(args);
    return implementation(...args);
  };
  spy.calls = [];
  return spy;
}

export function createFakeLoanRepository({ existing = [], failOnCreate = false } = {}) {
  return {
    list: createSpy(() => existing),
    create: createSpy((accountId, amount, status) => {
      if (failOnCreate) throw new Error('create failed');
      return { id: 1, amount, status };
    }),
  };
}

export function createFakeBureau({ score = 720, down = false } = {}) {
  return { score: createSpy(async () => (down ? null : score)) };
}

export function createFakeDb({ row, lastInsertRowid = 1 } = {}) {
  const statement = {
    run: createSpy(() => ({ lastInsertRowid })),
    get: createSpy(() => row),
    all: createSpy(() => (row ? [row] : [])),
  };
  return { statement, exec: createSpy(), prepare: createSpy(() => statement) };
}

export const accounts = {
  active: { id: 1, holder: 'Ana', status: 'active', openedAt: '2026-01-01T00:00:00.000Z' },
  frozen: { id: 2, holder: 'Luis', status: 'frozen', openedAt: '2026-01-01T00:00:00.000Z' },
  invalid_account_3: { id: 3, holder: '', status: 'unknown', openedAt: null },
};
