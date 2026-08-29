# WP-14 — İlan SEO / GSC dağıtım notu

Bu iş paketi yalnız yerelde tamamlandı; canlıya dağıtılmadı.

## Değişiklikler

- Admin ilan listesine istemci tarafında deterministik 0–100 SEO puanı ve sert kapı rozeti eklendi.
- İlan GSC durumları `gsc_url_index` önbelleğinden okunuyor.
- `POST /admin/properties/gsc/refresh` yalnız açık kullanıcı eyleminde aktif ilanları URL Inspection API ile yeniliyor.
- İlan detay formu dört sekmeye ayrıldı; Medya & SEO sekmesi canlı kontrol listesi ve GSC kartı içeriyor.

## Dağıtım sırası

1. Backend ve admin panel artefaktlarını oluştur.
2. Backend'i yeniden başlat.
3. Admin paneli yeniden başlat.
4. `/admin/ilanlar` listesini ve en az bir `/admin/ilanlar/:id` detayını doğrula.
5. Search Console OAuth ayarları mevcutsa “İndeks durumunu güncelle” butonunu çalıştır; yoksa beklenen 409 mesajını doğrula.

Şema değişikliği ve yedek gerektirmez.
