#!/usr/bin/env bash
# Versiona cada skill por separado. Crea commits y tags locales; no hace push.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

for config in skills/*/.cz.toml; do
  skill=$(basename "$(dirname "$config")")
  echo "== $skill"
  if [[ -z $(git tag --list "$skill-v*") ]]; then
    # Primera publicación: se etiqueta la versión declarada, sin subirla.
    version=$(cz --config "$config" version --project)
    git tag -a "$skill-v$version" -m "$skill $version"
    echo "Tag inicial $skill-v$version"
  else
    # 3 y 21: no hay commits que suban la versión de esta skill.
    cz --no-raise 3,21 --config "$config" bump --yes
  fi
done
