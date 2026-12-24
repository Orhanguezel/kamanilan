#!/usr/bin/env bash
# Site + panel yayini: temiz origin/main secili isci bilgisayarda derlenir (lola-site-derle).
# Backend ayri yayinlanir (../packages/yayin/arka-uc.sh kamanilan); bu surumde yalniz ona baglanti durur.
# Saglik denetimi gecmezse onceki surume doner. Sunucuda derleme yok.
#   DEPLOY_SERVER=<ssh adi> deploy/push-web-release.sh                 derler ve yayinlar (sunucunun yayin kilidi gerekir)
#   DEPLOY_SERVER=<ssh adi> deploy/push-web-release.sh --yalniz-derle  derler, sunucuya hicbir sey gondermez
set -euo pipefail
export LC_ALL=C

BUILD_ONLY=0
case "${1:-}" in "") ;; --yalniz-derle) BUILD_ONLY=1 ;; *) echo "Bilinmeyen secenek: $1" >&2; exit 2 ;; esac
SERVER="${DEPLOY_SERVER:?DEPLOY_SERVER gerekli (kullanici@sunucu ya da ssh takma adi)}"
BASE="${DEPLOY_BASE:-/var/www/vps-guezel/kamanilan}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
[[ "$BASE" =~ ^/var/www/[a-zA-Z0-9/_-]+$ ]] || { echo "Gecersiz DEPLOY_BASE" >&2; exit 2; }
cd "$ROOT"

git fetch -q origin main
[[ -z "$(git status --porcelain --untracked-files=no)" ]] || { echo "Calisma agaci temiz degil." >&2; exit 1; }
REV="$(git rev-parse HEAD)"
[[ "$REV" == "$(git rev-parse origin/main)" ]] || { echo "Yalniz origin/main yayinlanir." >&2; exit 1; }
[[ "$BUILD_ONLY" == 1 ]] || "$ROOT/../../calisma-plani/yayin-kapisi" "${LOLA_ARAC:?LOLA_ARAC gerekli}" "$SERVER"
STAGE="$(mktemp -d)" BUILD="$(mktemp -d)"
trap 'rm -rf -- "${STAGE:?}" "${BUILD:?}"' EXIT
git archive "$REV" frontend admin_panel deploy | tar -x -C "$BUILD"

SITE_URL="$(ssh "$SERVER" "sed -nE 's/^NEXT_PUBLIC_SITE_URL=\"?(https:[^\" ]+[^\"\/ ]).*/\1/p' '$BASE/shared/frontend/.env' | tail -n 1")"
[[ "$SITE_URL" =~ ^https://[a-z0-9.-]+$ ]] || { echo "Site adresi okunamadi." >&2; exit 1; }
# Google girisi: sitedeki kimlik backend'in dogruladigi kimlikle ayni olmali, tek kaynak backend ayaridir (gizli deger degildir).
GOOGLE_ID="$(ssh "$SERVER" "sed -nE 's/^GOOGLE_CLIENT_ID=\"?([0-9a-z.-]+)\"?$/\1/p' '$BASE/shared/backend/.env' | tail -n 1")"
[[ "$GOOGLE_ID" == *.apps.googleusercontent.com ]] || { echo "Google istemci kimligi okunamadi." >&2; exit 1; }
build() { YALNIZ_DERLE=1 DERLEME_KOPYASI="$BUILD" lola-site-derle "$SERVER" "$BASE/shared" "$REV" "$1/.next" .next-yeni -- "$2"; }
site_command="export NEXT_PUBLIC_GOOGLE_CLIENT_ID=$GOOGLE_ID; bun run build"
# Panel API'yi ayni alan adindan goreli /api/v1 ile cagirir (nginx backend'e yollar). 23.12.2026: sunucudaki .env'de
# adres `/api` diye eksikti, onunla derlenen panelin butun istekleri 404 dondu. Adresler bu yuzden kaynakta durur.
panel_command="NEXT_PUBLIC_DEFAULT_LOCALE=tr NEXT_PUBLIC_APP_ENV=production NEXT_PUBLIC_API_URL='' NEXT_PUBLIC_API_ORIGIN='' \
NEXT_PUBLIC_API_BASE=/api/v1 NEXT_PUBLIC_API_BASE_URL='$SITE_URL/api/v1' NEXT_PUBLIC_MEDIA_URL='$SITE_URL' \
NEXT_PUBLIC_SOCKET_URL='$SITE_URL' NEXT_PUBLIC_SITE_URL='$SITE_URL' bun run build"
jobs=()
build frontend "$site_command" & jobs+=($!)
build admin_panel "$panel_command" & jobs+=($!)
failed=0; for j in "${jobs[@]}"; do wait "$j" || failed=1; done
[[ "$failed" == 0 ]] || { echo "Derleme basarisiz, sunucu degismedi." >&2; exit 1; }
if grep -rqE '"https?://[^"]*/api/?"' "$BUILD/admin_panel/.next/static/chunks"; then
  echo "Panele surumsuz API adresi (/api) gomulmus." >&2; exit 1
fi

grep -rqF "$GOOGLE_ID" "$BUILD/frontend/.next/static" || { echo "Google girisi pakete girmemis." >&2; exit 1; }

cd "$BUILD"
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
cp -R deploy "$STAGE/deploy"
printf '%s\n' "$REV" > "$STAGE/REVISION"
[[ "$BUILD_ONLY" == 0 ]] || { echo "Yalniz derlendi, sunucu degismedi ($(du -sh "$STAGE" | cut -f1))."; exit 0; }

NEW="$BASE/releases/${REV:0:7}"
tar -C "$STAGE" -czf - . | ssh "$SERVER" "test ! -e '$NEW' && mkdir -p -- '$NEW' && tar -xzf - -C '$NEW'"
ssh "$SERVER" bash -s -- "$BASE" "$NEW" <<'REMOTE'
set -euo pipefail
export LC_ALL=C
base="${1:?}" new="${2:?}"
exec 9>"$base/tmp/.yayin.lock"; flock -n 9
old="$(readlink -f "$base/current")"
[[ -L "$base/backend" && -s "$base/backend/dist/index.js" ]] || { echo "Backend yayinda degil: once packages/yayin/arka-uc.sh kamanilan" >&2; exit 1; }
ln -s ../../backend "$new/backend"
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
