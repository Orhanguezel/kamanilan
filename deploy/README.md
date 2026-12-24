# Kamanilan Deploy

- `deploy/push-web-release.sh`: site ve panel yayini. Derleme secili isci bilgisayarda yapilir, sunucuda derleme yok.
- `../packages/yayin/arka-uc.sh kamanilan`: backend yayini; isci bilgisayarda derler, sunucuda dener, gecer, sorunda geri doner
- `deploy/docker-compose.yml`: container tabanli calistirma
- `deploy/nginx/*.conf`: production Nginx site config kaynaklari

## Site ve panel yayini

```bash
DEPLOY_SERVER=<ssh adi> deploy/push-web-release.sh --yalniz-derle   # derler, sunucuya hicbir sey gondermez
DEPLOY_SERVER=<ssh adi> deploy/push-web-release.sh                  # derler ve yayinlar
```

- Yalniz temiz ve gonderilmis `origin/main` yayinlanir; koordinator kilidi gerekir.
- Site ayarlari sunucudaki `shared/frontend/.env` dosyasindan okunur; panel adresleri betikte durur.
- Surum `releases/<kisa sha>` altina acilir, `current` baglantisi ona doner; saglik denetimi gecmezse onceki surume donulur.
- `.env` dosyalari ve `uploads/` `shared/` altinda kalir.
- Backend bu yayinla degismez; surumde yalniz calisan backend'e baglanti durur.

## Nginx

1. `deploy/nginx/kamanilan.com.conf` dosyasini `/etc/nginx/sites-available/kamanilan.com` olarak kur
2. `deploy/nginx/panel.kamanilan.com.conf` dosyasini `/etc/nginx/sites-available/panel.kamanilan.com` olarak kur
3. `sudo nginx -t`
4. `sudo systemctl reload nginx`

Bu dosyalar production CSP allowlist'ini da tasir. Google login, GTM, GA ve Facebook entegrasyonlari icin gerekli `connect-src` origin'leri burada tanimlidir.

## Docker secenegi

1. `cp deploy/.env.example deploy/.env`
2. `deploy/.env` icinde domain, port ve secret degerlerini doldur
3. `docker compose --env-file deploy/.env -f deploy/docker-compose.yml build`
4. `docker compose --env-file deploy/.env -f deploy/docker-compose.yml up -d`
