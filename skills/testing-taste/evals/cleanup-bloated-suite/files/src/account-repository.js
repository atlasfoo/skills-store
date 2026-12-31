export class AccountRepository {
  constructor(db) {
    this.db = db;
    db.exec(`CREATE TABLE IF NOT EXISTS account (
      id INTEGER PRIMARY KEY, holder TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active', opened_at TEXT NOT NULL)`);
  }

  create(holder, openedAt) {
    const { lastInsertRowid } = this.db
      .prepare('INSERT INTO account (holder, opened_at) VALUES (?, ?)')
      .run(holder, openedAt);
    return this.find(Number(lastInsertRowid));
  }

  find(id) {
    const row = this.db.prepare('SELECT * FROM account WHERE id = ?').get(id);
    return row && { id: row.id, holder: row.holder, status: row.status, openedAt: row.opened_at };
  }

  setStatus(id, status) {
    this.db.prepare('UPDATE account SET status = ? WHERE id = ?').run(status, id);
  }
}
