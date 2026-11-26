#!/bin/sh
set -eu
release=${1:?Informe o commit publicado no GitHub}
case "$release" in ''|*[!0-9a-f]*) echo "Commit inválido" >&2; exit 2;; esac
[ "${#release}" -eq 40 ] || exit 2
root=$(git rev-parse --show-toplevel)
cd "$root"
git merge-base --is-ancestor "$release" origin/main
archive=$(mktemp /tmp/maissa-public.XXXXXX)
trap 'rm -f "$archive"' EXIT HUP INT TERM
git archive --format=tar "$release" catalogo-vps/public > "$archive"
scp "$archive" "root@api.tynus.app:/opt/vinza/catalogo/black-friday-$release.tar"
ssh root@api.tynus.app "sh -s -- '$release'" <<'REMOTE'
set -eu
release=$1
root=/opt/vinza/catalogo
public=$root/app/public
[ -f "$root/app/server.mjs" ]
[ -f "$public/index.html" ]
grep -q 'Maissa | Catálogo DiCorpo' "$public/index.html"
backup=$root/releases/$release
mkdir -p "$backup/previous" "$backup/source"
for file in index.html app.js style.css; do
  cp -p "$public/$file" "$backup/previous/$file"
done
tar -xf "$root/black-friday-$release.tar" -C "$backup/source"
docker exec -i maissa-catalogo node --check < "$backup/source/catalogo-vps/public/app.js"
for file in app.js style.css index.html; do
  cp "$backup/source/catalogo-vps/public/$file" "$public/$file.next"
  mv "$public/$file.next" "$public/$file"
done
printf '%s\n' "$release" > "$backup/COMMIT"
printf 'Catálogo atualizado pelo commit %s\n' "$release"
REMOTE
