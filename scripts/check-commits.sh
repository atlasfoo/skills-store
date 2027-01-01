#!/usr/bin/env bash
# Comprueba que ningún cambio de una skill quede fuera de su versionado.
# Uso: check-commits.sh <rango>      revisa los commits del rango
#      check-commits.sh <rango> <título>   revisa un título contra el diff del rango
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

range=$1
status=0

check() { # <etiqueta> <mensaje> <archivos>
  local label=$1 message=$2 files=$3 header=${2%%$'\n'*} skills skill
  [[ $header =~ ^(feat|fix|perf|refactor)[\(!:] || $header =~ ^[a-z]+(\([^\)]*\))?!: ]] ||
    grep -qE '^BREAKING[ -]CHANGE:' <<<"$message" || return 0
  skills=$(grep -oP '^skills/\K[^/]+(?=/)' <<<"$files" | sort -u || true)
  for skill in $skills; do
    [[ -f skills/$skill/.cz.toml ]] || continue
    if [[ ! $header =~ ^[a-z]+\($skill\)!?: ]]; then
      echo "$label: toca skills/$skill y necesita el scope ($skill): $header" >&2
      status=1
    fi
  done
  if [[ -n $skills ]] && grep -qE '^BREAKING[ -]CHANGE:' <<<"$message" && [[ ! $header =~ ^[^:]+!: ]]; then
    echo "$label: un BREAKING CHANGE necesita '!' antes de ':': $header" >&2
    status=1
  fi
}

if (( $# > 1 )); then
  check 'Título' "$2" "$(git diff --name-only "${range/../...}")"
else
  for commit in $(git rev-list --no-merges "$range"); do
    check "${commit:0:7}" "$(git log -1 --format=%B "$commit")" \
      "$(git diff-tree --no-commit-id --name-only -r --root "$commit")"
  done
fi
exit "$status"
