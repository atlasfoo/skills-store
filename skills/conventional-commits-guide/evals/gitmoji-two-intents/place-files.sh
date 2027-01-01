#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false
c() { git add -A && git commit -q -m "$1"; }
mkdir -p src docs
cat > src/cart.js <<'J'
export function removeItem(cart, id) {
  return { items: cart.items.filter((i) => i.id !== id), discount: 0 };
}
J
echo "# Deploy" > docs/deploy.md
c "feat(cart): ✨ remove items from the cart"
echo "node_modules" > .gitignore
c "chore: 🙈 ignore node_modules"
cat > src/cart.js <<'J'
export function removeItem(cart, id) {
  return { ...cart, items: cart.items.filter((i) => i.id !== id) };
}
J
printf '# Deploy\n\nRun `npm run deploy` from main. Deploys take about five minutes.\n' > docs/deploy.md
