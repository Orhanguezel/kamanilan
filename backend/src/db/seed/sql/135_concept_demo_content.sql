-- Geçici haber konsept kabul içeriği.
-- Marker: concept-demo-2026
-- Silme: backend/scripts/sql/remove-concept-demo.sql
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT IGNORE INTO `articles`
  (`uuid`, `locale`, `title`, `slug`, `excerpt`, `content`, `category`,
   `cover_image_url`, `alt`, `author`, `source`, `tags`, `reading_time`,
   `meta_title`, `meta_description`, `is_published`, `is_featured`,
   `display_order`, `published_at`)
VALUES
  ('cd26a001-0000-4000-8000-000000000001', 'tr',
   'Kaman''da Haftanın Yerel Pazar Gündemi', 'concept-demo-kaman-yerel-pazar-gundemi',
   'Üreticiler, esnaf ve alıcıları ilgilendiren haftanın öne çıkan yerel pazar başlıkları.',
   '<p>Bu haber, yeni ana sayfa tasarımının içerik görünümünü doğrulamak için hazırlanmış geçici örnek içeriktir.</p>',
   'yerel',
   '/images/home/kaman-walnut-orchard.webp',
   'Yerel pazarda taze ürün tezgahları', 'Kaman İlan Haber', 'Kaman İlan',
   'concept-demo-2026, Kaman, yerel pazar', 2,
   'Kaman Yerel Pazar Gündemi', 'Kaman''ın yerel pazarından haftanın öne çıkan başlıkları.',
   1, 1, 1, NOW(3)),

  ('cd26a002-0000-4000-8000-000000000002', 'tr',
   'Yeni Hasat Dönemi İçin Üretici Hazırlıkları Başladı', 'concept-demo-yeni-hasat-uretici-hazirliklari',
   'Kamanlı üreticiler yeni sezon öncesi bahçe bakım ve hasat planlarını tamamlıyor.',
   '<p>Bu haber, yeni ana sayfa tasarımının içerik görünümünü doğrulamak için hazırlanmış geçici örnek içeriktir.</p>',
   'ekonomi',
   '/images/home/kaman-walnut-orchard.webp',
   'Hasat hazırlığı yapan yerel üretici', 'Kaman İlan Haber', 'Kaman İlan',
   'concept-demo-2026, hasat, üretici', 2,
   'Kaman''da Yeni Hasat Hazırlıkları', 'Kamanlı üreticilerin yeni hasat dönemi hazırlıkları.',
   1, 0, 2, DATE_SUB(NOW(3), INTERVAL 1 DAY)),

  ('cd26a003-0000-4000-8000-000000000003', 'tr',
   'İlçede Küçük İşletmeler İçin Dijital İlan Dönemi', 'concept-demo-kucuk-isletmeler-dijital-ilan',
   'Yerel işletmeler hizmetlerini ve fırsatlarını dijital ilanlarla daha geniş kitlelere ulaştırıyor.',
   '<p>Bu haber, yeni ana sayfa tasarımının içerik görünümünü doğrulamak için hazırlanmış geçici örnek içeriktir.</p>',
   'teknoloji',
   '/images/home/kaman-stone-house.webp',
   'Dijital satış kullanan küçük işletme', 'Kaman İlan Haber', 'Kaman İlan',
   'concept-demo-2026, esnaf, dijital ilan', 2,
   'Kaman Esnafı İçin Dijital İlan Dönemi', 'Kaman''daki işletmeler dijital ilanlarla yeni müşterilere ulaşıyor.',
   1, 0, 3, DATE_SUB(NOW(3), INTERVAL 2 DAY)),

  ('cd26a004-0000-4000-8000-000000000004', 'tr',
   'Kaman ve Köylerinde Hafta Sonu Etkinlikleri', 'concept-demo-kaman-hafta-sonu-etkinlikleri',
   'Aileler, gençler ve üreticiler için bu hafta sonunun yerel etkinlik seçkisi.',
   '<p>Bu haber, yeni ana sayfa tasarımının içerik görünümünü doğrulamak için hazırlanmış geçici örnek içeriktir.</p>',
   'kultur',
   '/images/home/kaman-tractor.webp',
   'Kaman çevresinde hafta sonu', 'Kaman İlan Haber', 'Kaman İlan',
   'concept-demo-2026, etkinlik, Kaman', 2,
   'Kaman Hafta Sonu Etkinlikleri', 'Kaman ve köylerindeki hafta sonu etkinlikleri.',
   1, 0, 4, DATE_SUB(NOW(3), INTERVAL 3 DAY));
