-- Google Search Console URL Inspection cache.
-- Hal Fiyatlari'ndaki gsc_url_index deseni Kaman Ilan'a uyarlanmistir.
CREATE TABLE IF NOT EXISTS `gsc_url_index` (
  `url`            VARCHAR(1000) NOT NULL,
  `verdict`        VARCHAR(64)       NULL,
  `coverage_state` VARCHAR(255)      NULL,
  `last_crawl`     DATETIME(3)       NULL,
  `checked_at`     DATETIME(3)       NULL,

  PRIMARY KEY (`url`(255)),
  KEY `idx_gsc_url_verdict` (`verdict`),
  KEY `idx_gsc_url_checked` (`checked_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
