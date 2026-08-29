# WP-12 Haber SEO ve GSC indeks durumu

Bu paket yalnız yerelde hazırlanır. Kullanıcı ayrıca onay vermeden canlıya kurulmaz.

## Ortam

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REFRESH_TOKEN` (Search Console `webmasters` kapsamını taşıyan OAuth token)
- `GSC_SITE_URL=sc-domain:kamanilan.com`
- `GSC_PUBLIC_ORIGIN=https://www.kamanilan.com`

Aynı değerler `site_settings` içindeki `google_ads_client_id`,
`google_ads_client_secret`, `google_ads_refresh_token` ve `gsc_site_url`
anahtarlarından da okunabilir. Veritabanı ayarları ortam değişkenlerinden önce gelir.

## Kurulum sırası

1. Release buildlerini kur.
2. `bun run db:seed:nodrop --only=136` ile yalnız `gsc_url_index` tablosunu oluştur.
3. Backend ve admin panel süreçlerini yeniden başlat.
4. Haber listesinde `Google durumlarını yenile` düğmesine bir kez bas.
5. Satırlarda SEO puanı ve Google indeks rozetlerini doğrula.

Bu işlem yedek, dump veya release arşivi üretmez.
