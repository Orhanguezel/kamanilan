#!/usr/bin/env bash
# Site + panel yayini: temiz origin/main once deploy/build-web.sh ile yerelde derlenir.
# Backend kaynagi canli surumden beri degismediyse sunucudaki backend yeni surume kopyalanir,
# yalniz sharp guncellenir. Saglik denetimi gecmezse onceki surume doner. Sunucuda derleme yok.
set -euo pipefail
export LC_ALL=C

SERVER="${DEPLOY_SERVER:?DEPLOY_SERVER gerekli (kullanici@sunucu ya da ssh takma adi)}"
BASE="${DEPLOY_BASE:-/var/www/vps-guezel/kamanilan}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
[[ "$BASE" =~ ^/var/www/[a-zA-Z0-9/_-]+$ ]] || { echo "Gecersiz DEPLOY_BASE" >&2; exit 2; }
cd "$ROOT"

git fetch -q origin main
[[ -z "$(git status --porcelain)" ]] || { echo "Calisma agaci temiz degil." >&2; exit 1; }
REV="$(git rev-parse HEAD)"
[[ "$REV" == "$(git rev-parse origin/main)" ]] || { echo "Yalniz origin/main yayinlanir." >&2; exit 1; }
LIVE="$(ssh "$SERVER" "cat '$BASE/current/REVISION'")"
LIVE="$(git rev-parse --verify --quiet "$LIVE^{commit}")" || { echo "Canli surum okunamadi." >&2; exit 1; }
git diff --quiet "$LIVE" "$REV" -- backend/src ':(exclude)backend/src/db/seed/sql' \
  || { echo "Backend kaynagi degismis; tam yayin gerekir (build-release.sh)." >&2; exit 1; }

STAGE="$(mktemp -d)"
trap 'rm -rf -- "${STAGE:?}"' EXIT
for app in frontend admin_panel; do
  out="$app/.next/standalone"
  [[ -f "$out/server.js" && -d "$app/.next/static" ]] || { echo "$app derlenmemis." >&2; exit 1; }
  cmp -s "$out/.next/BUILD_ID" "$app/.next/BUILD_ID" || { echo "$app derlemesi tutarsiz." >&2; exit 1; }
  mkdir -p "$STAGE/$app"
  # .env sunucuda shared/ altindan baglanir; public ve static kaynaktan gelir.
  tar -C "$out" --exclude=./public --exclude=./.next/static --exclude=./.env -cf - . | tar -C "$STAGE/$app" -xf -
  cp -R "$app/public" "$STAGE/$app/public"
  cp -R "$app/.next/static" "$STAGE/$app/.next/static"
done
mkdir -p "$STAGE/sharp/@img"
for p in sharp @img/colour @img/sharp-linux-x64 @img/sharp-libvips-linux-x64; do
  cp -RL "frontend/node_modules/$p" "$STAGE/sharp/$p"
done
# Bagimliliklari sharp'in altina konur; backend'in kendi semver surumu degismez.
mkdir -p "$STAGE/sharp/sharp/node_modules"
for p in detect-libc semver; do
  [[ -d "$STAGE/sharp/sharp/node_modules/$p" ]] || cp -RL "frontend/node_modules/$p" "$STAGE/sharp/sharp/node_modules/$p"
done
mkdir -p "$STAGE/backend"
cp backend/package.json backend/bun.lock "$STAGE/backend/"
cp -R deploy "$STAGE/deploy"
printf '%s\n' "$REV" > "$STAGE/REVISION"

NEW="$BASE/releases/${REV:0:7}"
tar -C "$STAGE" -czf - . | ssh "$SERVER" "test ! -e '$NEW' && mkdir -p -- '$NEW' && tar -xzf - -C '$NEW'"
ssh "$SERVER" bash -s -- "$BASE" "$NEW" <<'REMOTE'
set -euo pipefail
export LC_ALL=C
base="${1:?}" new="${2:?}"
exec 9>"$base/tmp/.yayin.lock"; flock -n 9
old="$(readlink -f "$base/current")"
# Eski sharp kopyasi yeni surume hic girmez; yenisi yerine konur.
tar -C "$old/backend" --exclude=./node_modules/sharp --exclude=./node_modules/@img \
  --exclude=./package.json --exclude=./bun.lock -cf - . | tar -C "$new/backend" -xf -
mkdir -p "$new/backend/node_modules/@img"
for p in sharp @img/colour @img/sharp-linux-x64 @img/sharp-libvips-linux-x64; do
  mv -T -- "$new/sharp/$p" "$new/backend/node_modules/$p"
done
rmdir "$new/sharp/@img" "$new/sharp"
(cd "$new/backend" && node -e 'require("sharp")({create:{width:2,height:2,channels:3,background:"red"}}).webp().toBuffer().catch(()=>process.exit(1))')
for app in frontend admin_panel; do ln -sfn "$base/shared/$app/.env" "$new/$app/.env"; done

activate() { ln -sfn "$1" "$base/current" && pm2 startOrReload "$base/current/deploy/pm2/ecosystem.config.cjs" --update-env >/dev/null; }
code() { curl -s -m 10 -o /dev/null -w '%{http_code}' "$1" || true; }
healthy() {
  for _ in $(seq 1 30); do
    [[ "$(code http://127.0.0.1:3060/)" == 200 && "$(code http://127.0.0.1:3060/ilanlar)" == 200 \
      && "$(code http://127.0.0.1:3061/auth/login)" == 200 && "$(code http://127.0.0.1:8097/api/v1/site_settings)" == 200 ]] && return 0
    sleep 2
  done
  return 1
}
if activate "$new" && healthy; then
  pm2 save >/dev/null
  echo "yayinda: $(cat "$new/REVISION") (onceki: $old)"
else
  echo "Saglik denetimi gecmedi, $old surumune donuluyor." >&2
  activate "$old"
  healthy || echo "Onceki surum de saglikli degil." >&2
  echo "Basarisiz surum incelenmek uzere duruyor: $new" >&2
  exit 1
fi
REMOTE
