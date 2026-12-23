#!/usr/bin/env bash
# Site ve paneli canli ayarlarla yerelde derler; ardindan push-web-release.sh yayinlar.
# Kullanim: ./deploy/build-web.sh [frontend] [admin_panel]   (bos: ikisi)
#
# Panel API'yi ayni alan adindan goreli /api/v1 ile cagirir (nginx backend'e yollar).
# 23.12.2026: sunucudaki .env'de adres `/api` diye eksikti; onunla derlenen panelin
# butun istekleri 404 dondu. Panel adresleri bu yuzden burada, kaynakta durur.
set -euo pipefail
export LC_ALL=C

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SITE_URL="${SITE_URL:-https://www.kamanilan.com}"
export NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
(( $# > 0 )) || set -- frontend admin_panel
for app in "$@"; do
  case "$app" in
    frontend)
      [[ -f "$ROOT/frontend/.env.production" ]] || { echo "frontend/.env.production yok." >&2; exit 1; }
      (cd "$ROOT/frontend" && bun run build)
      ;;
    admin_panel)
      (
        cd "$ROOT/admin_panel"
        export NEXT_PUBLIC_DEFAULT_LOCALE=tr NEXT_PUBLIC_APP_ENV=production \
          NEXT_PUBLIC_API_URL='' NEXT_PUBLIC_API_ORIGIN='' NEXT_PUBLIC_API_BASE=/api/v1 \
          NEXT_PUBLIC_API_BASE_URL="$SITE_URL/api/v1" NEXT_PUBLIC_MEDIA_URL="$SITE_URL" \
          NEXT_PUBLIC_SOCKET_URL="$SITE_URL" NEXT_PUBLIC_SITE_URL="$SITE_URL"
        bun run build
      )
      if grep -rqE '"https?://[^"]*/api/?"' "$ROOT/admin_panel/.next/static/chunks"; then
        echo "Panele surumsuz API adresi (/api) gomulmus." >&2; exit 1
      fi
      ;;
    *) echo "Bilinmeyen uygulama: $app" >&2; exit 2 ;;
  esac
done
