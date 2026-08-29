# Kaman İlan GSC ve indekslenme denetimi — 29 Ağustos 2026

## Sonuç

İndeks kaybının en önemli teknik nedeni canlı SEO çıktılarında public origin yerine
`http://localhost:3003` kullanılmasıdır. Canlı ana sitemap'teki 20 URL'nin ve haber
sitemap'indeki 16 URL'nin tamamı localhost origin ile yayınlanıyordu. Aynı yanlış
origin ana sayfa JSON-LD ve OpenGraph çıktısında da vardı.

WP-13 düzeltmesi production ortamında localhost origin'i reddeder ve tüm public SEO
URL'lerini `https://www.kamanilan.com` altında üretir. Yerel production smoke testinde
ana sitemap 20, haber sitemap'i 16 URL üretti; hatalı origin sayısı sıfırdı.

## Kaynak dosyalar ve veri aralığı

- `kamanilan.com-Coverage-2026-08-29.xlsx`: 31 Mayıs–21 Ağustos 2026
- `kamanilan.com-Performance-on-Search-2026-08-29.xlsx`: 30 Mayıs–26 Ağustos 2026
- Canlı HTTP kontrolü: 29 Ağustos 2026

Coverage dosyası URL listesi değil, durum bazında toplam sayıları içerir. Performance
dosyasındaki URL'ler ise gösterim alan örneklerdir; yeni 29 Ağustos haberlerinin
indeks durumunu kanıtlamaz.

## Bulgular

| Bulgu | Kanıt | Önem |
|---|---:|---|
| İndeksli sayfa kaybı | 1 Haziran: 141; 21 Ağustos: 39 | Kritik |
| İndekslenmeyen sayfa artışı | 1 Haziran: 107; 21 Ağustos: 262 | Kritik |
| Sunucu hatası | 135 URL | Kritik |
| `noindex` ile hariç | 58 URL | Yüksek |
| 404 | 17 URL | Yüksek |
| Tarandı fakat indekslenmedi | 17 URL | Yüksek |
| Keşfedildi fakat indekslenmedi | 5 URL | Orta |
| Arama performansı | 19 tıklama / 720 gösterim | Bilgi |
| Gösterim alan URL | 66 benzersiz URL; 9 haber | Bilgi |

İndeksli payı 1 Haziran'da yaklaşık `%56,9` iken 21 Ağustos'ta `%13,0` seviyesine
gerilemiştir. Coverage tablosundaki 262 indekslenmeyen URL'nin 135'i `%51,5` payla
5xx sınıfındadır.

Performance raporunda 9 haber URL'si toplam 514 gösterim ve 8 tıklama almıştır.
Bu, eski haberlerin bir bölümünün Google'da görünür olduğunu kanıtlar; 29 Ağustos'ta
yayınlanan 16 yeni haber hakkında sonuç üretmez.

## Canlı düğme sonucu

`Google durumlarını yenile` düğmesi canlı yönetici oturumuyla çalıştırıldı. Backend
`409 gsc_oauth_missing` döndürdü. Client ID ve client secret mevcut olsa da Search
Console `webmasters` kapsamına sahip OAuth refresh token yapılandırılmamıştır.

Bu token olmadan URL Inspection API gerçek indeks durumunu güncelleyemez. Excel
raporundaki toplu değerler URL Inspection sonucu gibi veritabanına yazılmamalıdır.

## Google indeks isteği sınırı

Normal haber sayfaları Google Indexing API'ye programatik gönderilemez. Google bu
API'yi yalnız `JobPosting` veya `BroadcastEvent` içeren canlı yayın sayfaları için
destekler. Normal haberler için önerilen yol:

1. Düzeltilmiş sitemap ve haber sitemap'ini Search Console'a yeniden gönder.
2. Kritik yeni haberleri URL Denetleme ekranında açıp `Dizine eklenmesini iste`
   işlemini manuel çalıştır.
3. OAuth refresh token yapılandırıldıktan sonra paneldeki durum yenileme düğmesini
   çalıştır.

Panel başlığına resmi URL Denetleme ekranını açan `Google'da indeks iste` bağlantısı
eklendi. Toplu URL'ler için Google'ın önerdiği yöntem sitemap ve güncel `lastmod`
değerleridir.

Resmi kaynaklar:

- https://support.google.com/webmasters/answer/12482179
- https://developers.google.com/search/apis/indexing-api/v3/quickstart

## Yayın sonrası kabul

- `/sitemap.xml` ve `/haberler-sitemap.xml` içinde localhost değeri bulunmamalı.
- Ana sayfa, haber ve ilan kaynaklarında canonical, OpenGraph ve JSON-LD URL'leri
  `https://www.kamanilan.com` olmalı.
- Search Console'da iki sitemap yeniden gönderilmeli.
- OAuth refresh token tanımlandıktan sonra 16 haber için durum yenilemesi yeniden
  çalıştırılmalı.

Bu çalışma yedek, dump veya release arşivi üretmez.
