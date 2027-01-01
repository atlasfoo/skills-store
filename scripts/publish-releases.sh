#!/usr/bin/env bash
# Crea el GitHub Release de cada tag de skill que todavía no lo tenga.
# Necesita los tags ya subidos y GH_TOKEN (o una sesión de gh).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

released=$(gh release list --limit 1000 --json tagName --jq '.[].tagName')

for config in skills/*/.cz.toml; do
  skill=$(basename "$(dirname "$config")")
  for tag in $(git tag --list "$skill-v*" --sort=version:refname); do
    grep -qxF "$tag" <<<"$released" && continue
    # Notas: la sección de este tag en el CHANGELOG de la skill.
    notes=$(git show "$tag:skills/$skill/CHANGELOG.md" 2>/dev/null |
      awk -v tag="$tag" '/^## /{on = ($2 == tag); next} on') || notes=''
    gh release create "$tag" --verify-tag --title "$tag" \
      --notes "${notes:-Primera versión publicada de $skill.}"
  done
done
