# WP-13 Sitemap ve GSC kurtarma notu

Bu paket yerelde hazırlandı. Kullanıcı ayrıca canlı deploy onayı vermeden kurulmaz.

## Production build ortamı

```dotenv
NEXT_PUBLIC_REST_API_ENDPOINT=https://www.kamanilan.com/api/v1
NEXT_PUBLIC_SITE_URL=https://www.kamanilan.com
GSC_PUBLIC_ORIGIN=https://www.kamanilan.com
GSC_SITE_URL=sc-domain:kamanilan.com
GOOGLE_REFRESH_TOKEN=
```

`GOOGLE_REFRESH_TOKEN`, Search Console `webmasters` kapsamını taşımalıdır. Secret
repository'ye yazılmaz.

## Kabul sırası

1. Frontend, backend ve admin panel production buildlerini kur.
2. Süreçleri mevcut PM2 release prosedürüyle yeniden başlat.
3. `/sitemap.xml`, `/haberler-sitemap.xml`, `/robots.txt` ve ana sayfa kaynağında
   `localhost` bulunmadığını doğrula.
4. Search Console'da ana sitemap ile haber sitemap'ini yeniden gönder.
5. Haber listesindeki `Google durumlarını yenile` düğmesini çalıştır.
6. İndekslenmeyen kritik URL'leri `Google'da indeks iste` bağlantısından URL
   Denetleme aracında manuel gönder.

Bu işlem yedek, dump veya release arşivi oluşturmaz.
