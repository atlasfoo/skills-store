#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false
c() { git add -A && git commit -q -m "$1"; }
mkdir -p src test
echo 'export const ROLES = ["owner", "editor", "viewer"];' > src/roles.js
sed -i.bak '/T-00[23]/s/\[x\]/[ ]/' docs/tasks.md
c "chore(wip): roles"
mv docs/tasks.md.bak docs/tasks.md
git rm -q --cached docs/tasks.md.bak 2>/dev/null && git commit -q --amend --no-edit
cat > src/invitations.js <<'J'
import { ROLES } from "./roles.js";

export function invite(itinerary, inviter, email, role) {
  const member = itinerary.members.find((m) => m.email === inviter);
  if (member?.role !== "owner") throw new Error("Only owners can invite");
  if (!ROLES.includes(role)) throw new Error("Unknown role");
  if (itinerary.members.some((m) => m.email === email)) throw new Error("Already invited");
  return { ...itinerary, members: [...itinerary.members, { email, role }] };
}
J
cat > test/invitations.test.js <<'J'
import test from "node:test";
import assert from "node:assert/strict";
import { invite } from "../src/invitations.js";

const trip = { members: [{ email: "ana@x.com", role: "owner" }, { email: "leo@x.com", role: "viewer" }] };

test("an owner adds a collaborator", () => {
  assert.equal(invite(trip, "ana@x.com", "eva@x.com", "editor").members.length, 3);
});
test("a viewer cannot invite", () => {
  assert.throws(() => invite(trip, "leo@x.com", "eva@x.com", "editor"), /Only owners/);
});
test("the same person is not invited twice", () => {
  assert.throws(() => invite(trip, "ana@x.com", "leo@x.com", "editor"), /Already/);
});
J
