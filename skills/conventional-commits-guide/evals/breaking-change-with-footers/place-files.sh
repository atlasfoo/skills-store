#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false
c() { git add -A && git commit -q -m "$1"; }
mkdir -p src
cat > src/list-orders.js <<'J'
// GET /orders
export async function listOrders(req, res, db) {
  res.json(await db.orders.findAll({ account: req.account }));
}
J
c "feat(api): list orders"
cat > src/list-orders.js <<'J'
const PAGE_SIZE = 100;

// GET /orders?cursor=
export async function listOrders(req, res, db) {
  const rows = await db.orders.findAfter({ account: req.account, cursor: req.query.cursor, limit: PAGE_SIZE + 1 });
  const items = rows.slice(0, PAGE_SIZE);
  res.json({ items, nextCursor: rows.length > PAGE_SIZE ? items.at(-1).id : null });
}
J
