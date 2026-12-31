export class LoanRepository {
  constructor(db) {
    this.db = db;
    db.exec(`CREATE TABLE IF NOT EXISTS loan (
      id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES account(id),
      amount INTEGER NOT NULL, status TEXT NOT NULL)`);
  }

  create(accountId, amount, status) {
    const { lastInsertRowid } = this.db
      .prepare('INSERT INTO loan (account_id, amount, status) VALUES (?, ?, ?)')
      .run(accountId, amount, status);
    return { id: Number(lastInsertRowid), amount, status };
  }

  list(accountId) {
    return this.db
      .prepare('SELECT id, amount, status FROM loan WHERE account_id = ? ORDER BY id')
      .all(accountId)
      .map((row) => ({ ...row }));
  }
}
