#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false
c() { git add -A && git commit -q -m "$1"; }
mkdir -p src test
cat > src/invoice.js <<'J'
export function total(lines) {
  return lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
}
J
cat > test/invoice.test.js <<'J'
import test from "node:test";
import assert from "node:assert/strict";
import { total } from "../src/invoice.js";

test("adds up the lines", () => assert.equal(total([{ price: 10, quantity: 2 }]), 20));
J
c "feat(invoice): add invoice totals"
git init -q --bare .git/remote.git
git remote add origin "$PWD/.git/remote.git"
git push -q -u origin main
git switch -q -c tax-by-region
cat > src/invoice.js <<'J'
import { rateFor } from "./tax-rates.js";

export function total(lines, region) {
  const net = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const rate = rateFor(region
J
