# WP-15 — İlan Çoklu Görsel Deploy Notu

## Kapsam

- `/admin/ilanlar` satırlarında SEO puanı, sert kapı ve Google indeks önbelleği görünür.
- `/admin/ilanlar/:id` Genel, İçerik, Medya & SEO ve Yayın & Özellikler sekmelerini kullanır.
- Medya & SEO sekmesinde toplu yükleme/kütüphane seçimi, kapak seçimi, alt metin,
  silme ve deterministik sıralama bulunur.
- Mevcut `property_assets` tablosu kullanılır; şema değişikliği yoktur.

## Canlıya Alma

Bu iş paketi yalnız yerelde tamamlandı. Yedek veya veritabanı dökümü üretilmedi.
Canlı deploy, müşteri sitesinde görünür değişiklik kuralı gereği ayrıca kullanıcı
onayıyla uygulanmalıdır.

Önerilen sıra:

1. Güncel commit'i sunucu çalışma ağacına al.
2. `backend/` altında `bun run build` çalıştır.
3. `admin_panel/` altında `bun run build` çalıştır.
4. Mevcut PM2 süreç adlarını doğrulayıp yalnız backend ve admin süreçlerini yeniden başlat.
5. Canlıda `/admin/ilanlar` ve örnek bir `/admin/ilanlar/:id` kaydını yönetici oturumuyla doğrula.

## Kabul Kanıtı

- `bun test ./test/product-assets-normalize.test.ts ./test/product-seo-quality.test.ts`: 5 geçti
- `backend bun run build`: geçti
- `admin_panel bun run build`: geçti
- Playwright yerel smoke: listede SEO/GSC, detayda dört sekme ve çoklu görsel kontrolleri görünür; konsol hatası yok
