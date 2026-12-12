#!/bin/bash
# Install in ichigo-nagi.com/ (one level ABOVE public_html). Run with /bin/bash.
set -euo pipefail
export PATH=/usr/local/bin:/usr/bin:/bin GIT_TERMINAL_PROMPT=0
umask 077
cd "$(dirname "$0")"
[[ -d public_html && ! -L public_html ]] || { echo "Install next to public_html"; exit 1; }
mkdir -p .nagi-sync
exec 9>.nagi-sync/lock
flock -n 9 || exit 0
exec >>.nagi-sync/history.log 2>&1
stage=
cleanup() {
  result=$?
  if [[ -n "$stage" ]]; then rm -rf -- "$stage"; fi
  if (( result != 0 )); then
    echo "$(date -Is) ERROR ($result)" | tee .nagi-sync/status.txt
  fi
}
trap cleanup EXIT
repo=.nagi-sync/repo.git
if [[ ! -d "$repo" ]]; then git init --bare -q "$repo"; fi
g() { git --git-dir="$repo" "$@"; }
timeout 100 git --git-dir="$repo" fetch --quiet --depth=1 --no-tags https://github.com/Naoki-kubo64/ichigo.git refs/heads/main
rev=$(g rev-parse --verify FETCH_HEAD)
tree=$(g rev-parse --verify "$rev:dist")
if [[ -f .nagi-sync/tree && $(cat .nagi-sync/tree) == "$tree" ]]; then
  echo "$(date -Is) OK unchanged $rev" > .nagi-sync/status.txt
  exit 0
fi
stage=$(mktemp -d .nagi-sync/tmp.XXXXXXXX)
g ls-tree -r -z --name-only "$tree" > "$stage/list"
files=()
while IFS= read -r -d '' f; do
  case "$f" in
    index.html) continue ;;
    style.css|script.js) ;;
    *) [[ "$f" =~ ^assets/([a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(webp|png|jpe?g|svg|ico|avif|gif|woff2?)$ ]] || { echo "Unsupported dist file: $f"; exit 1; } ;;
  esac
  files+=("$f")
done < "$stage/list"
files+=(index.html)
for f in "${files[@]}"; do
  [[ $(g ls-tree "$tree" -- "$f") == 100644* || $(g ls-tree "$tree" -- "$f") == 100755* ]]
  dir=$(dirname "$f")
  mkdir -p "$stage/$dir"
  g cat-file blob "$tree:$f" > "$stage/$f"
  [[ -s "$stage/$f" ]]
  chmod 644 "$stage/$f"
  while [[ "$dir" != . ]]; do
    [[ ! -L "public_html/$dir" ]]
    dir=$(dirname "$dir")
  done
  [[ ! -d "public_html/$f" && ! -L "public_html/$f" ]]
done
for f in index.html script.js style.css assets/home.webp assets/favicon-nagi.svg; do
  [[ -s "$stage/$f" ]] || { echo "Missing $f"; exit 1; }
done
if [[ ! -d .nagi-sync/original ]]; then
  mkdir "$stage/original"
  for f in "${files[@]}"; do
    if [[ -f "public_html/$f" ]]; then
      mkdir -p "$stage/original/$(dirname "$f")"
      cp -p "public_html/$f" "$stage/original/$f"
    fi
  done
  mv "$stage/original" .nagi-sync/original
fi
for f in "${files[@]}"; do
  (umask 022; mkdir -p "public_html/$(dirname "$f")")
  mv -f "$stage/$f" "public_html/$f"
done
echo "$tree" > .nagi-sync/tree
echo "$(date -Is) OK deployed $rev" | tee .nagi-sync/status.txt
