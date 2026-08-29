import { env } from "@/core/env";
import { pool } from "@/db/client";
import type { RowDataPacket } from "mysql2";
import { loadSettingsMap } from "@vps/shared-backend/modules/siteSettings/helpers/service";

export type ArticleGscCategory = "indexed" | "not_indexed" | "issue" | "not_checked";

export type ArticleGscStatus = {
  url: string;
  category: ArticleGscCategory;
  label: string;
  verdict: string | null;
  coverage_state: string | null;
  last_crawl: string | null;
  checked_at: string | null;
};

type GscCacheRow = RowDataPacket & {
  url: string;
  verdict: string | null;
  coverage_state: string | null;
  last_crawl: string | null;
  checked_at: string | null;
};

const GOOGLE_SETTINGS = [
  "google_ads_client_id",
  "google_ads_client_secret",
  "google_ads_refresh_token",
  "gsc_site_url",
] as const;

function publicOrigin(): string {
  const configured = process.env.GSC_PUBLIC_ORIGIN || env.FRONTEND_URL || "https://www.kamanilan.com";
  try {
    const parsed = new URL(configured);
    if (process.env.NODE_ENV === "production" && ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname)) {
      return "https://www.kamanilan.com";
    }
    return parsed.origin;
  } catch {
    return "https://www.kamanilan.com";
  }
}

export function articlePublicUrl(slug: string): string {
  return `${publicOrigin()}/haberler/${encodeURIComponent(slug)}`;
}

export function propertyPublicUrl(slug: string): string {
  return `${publicOrigin()}/ilan/${encodeURIComponent(slug)}`;
}

export function classifyArticleGsc(
  verdict: string | null,
  coverage: string | null,
): Pick<ArticleGscStatus, "category" | "label"> {
  const normalized = `${verdict ?? ""} ${coverage ?? ""}`.toLocaleLowerCase("tr-TR");
  if (!verdict && !coverage) return { category: "not_checked", label: "Google: Denetlenmedi" };
  if (normalized.includes("submitted and indexed") || (verdict ?? "").toUpperCase() === "PASS") {
    return { category: "indexed", label: "Google: İndeksli" };
  }
  if (/noindex|redirect|duplicate|soft 404|not found|error/.test(normalized)) {
    return { category: "issue", label: "Google: İndeks sorunu" };
  }
  if (/not indexed|discovered|crawled|unknown to google/.test(normalized)) {
    return { category: "not_indexed", label: "Google: İndekslenmedi" };
  }
  return { category: "not_checked", label: "Google: Durum belirsiz" };
}

function toIso(value: string | Date | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function buildStatus(url: string, row?: GscCacheRow): ArticleGscStatus {
  const verdict = row?.verdict ?? null;
  const coverage = row?.coverage_state ?? null;
  return {
    url,
    ...classifyArticleGsc(verdict, coverage),
    verdict,
    coverage_state: coverage,
    last_crawl: toIso(row?.last_crawl),
    checked_at: toIso(row?.checked_at),
  };
}

async function readGscStatuses(
  slugs: string[],
  urlForSlug: (slug: string) => string,
): Promise<Map<string, ArticleGscStatus>> {
  const urls = slugs.filter(Boolean).map(urlForSlug);
  const rowsByUrl = new Map<string, GscCacheRow>();
  if (urls.length) {
    try {
      const placeholders = urls.map(() => "?").join(",");
      const [rows] = await pool.query<GscCacheRow[]>(
        `SELECT url, verdict, coverage_state, last_crawl, checked_at
         FROM gsc_url_index WHERE url IN (${placeholders})`,
        urls,
      );
      for (const row of rows) rowsByUrl.set(row.url, row);
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code !== "ER_NO_SUCH_TABLE") throw error;
    }
  }

  const bySlug = new Map<string, ArticleGscStatus>();
  for (const slug of slugs) {
    const url = urlForSlug(slug);
    bySlug.set(slug, buildStatus(url, rowsByUrl.get(url)));
  }
  return bySlug;
}

export function readArticleGscStatuses(slugs: string[]): Promise<Map<string, ArticleGscStatus>> {
  return readGscStatuses(slugs, articlePublicUrl);
}

export function readPropertyGscStatuses(slugs: string[]): Promise<Map<string, ArticleGscStatus>> {
  return readGscStatuses(slugs, propertyPublicUrl);
}

async function googleCredentials() {
  const settings = await loadSettingsMap({ keys: [...GOOGLE_SETTINGS], localeCandidates: ["*"] });
  const clientId = (settings.get("google_ads_client_id") || env.GOOGLE_CLIENT_ID || "").trim();
  const clientSecret = (settings.get("google_ads_client_secret") || env.GOOGLE_CLIENT_SECRET || "").trim();
  const refreshToken = (settings.get("google_ads_refresh_token") || process.env.GOOGLE_REFRESH_TOKEN || "").trim();
  const siteUrl = (settings.get("gsc_site_url") || process.env.GSC_SITE_URL || "sc-domain:kamanilan.com").trim();
  if (!clientId || !clientSecret || !refreshToken) throw new Error("gsc_oauth_missing");
  return { clientId, clientSecret, refreshToken, siteUrl };
}

async function googleAccessToken(): Promise<{ token: string; siteUrl: string }> {
  const credentials = await googleCredentials();
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: credentials.clientId,
    client_secret: credentials.clientSecret,
    refresh_token: credentials.refreshToken,
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    signal: AbortSignal.timeout(15_000),
  });
  const data = await response.json().catch(() => null) as { access_token?: string; error?: string } | null;
  if (!response.ok || !data?.access_token) throw new Error(data?.error || "gsc_oauth_failed");
  return { token: data.access_token, siteUrl: credentials.siteUrl };
}

async function inspectUrl(url: string, auth: { token: string; siteUrl: string }) {
  const response = await fetch("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
    method: "POST",
    headers: { Authorization: `Bearer ${auth.token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ inspectionUrl: url, siteUrl: auth.siteUrl }),
    signal: AbortSignal.timeout(20_000),
  });
  const data = await response.json().catch(() => null) as {
    inspectionResult?: { indexStatusResult?: Record<string, unknown> };
    error?: { message?: string };
  } | null;
  if (!response.ok) throw new Error(data?.error?.message || "gsc_inspect_failed");
  const result = data?.inspectionResult?.indexStatusResult ?? {};
  return {
    verdict: String(result.verdict ?? "") || null,
    coverage: String(result.coverageState ?? "") || null,
    lastCrawl: String(result.lastCrawlTime ?? "") || null,
  };
}

function toMysqlDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 19).replace("T", " ");
}

async function saveInspection(url: string, result: Awaited<ReturnType<typeof inspectUrl>>) {
  await pool.execute(
    `INSERT INTO gsc_url_index (url, verdict, coverage_state, last_crawl, checked_at)
     VALUES (?, ?, ?, ?, NOW(3))
     ON DUPLICATE KEY UPDATE verdict = VALUES(verdict), coverage_state = VALUES(coverage_state),
       last_crawl = VALUES(last_crawl), checked_at = VALUES(checked_at)`,
    [url, result.verdict, result.coverage, toMysqlDate(result.lastCrawl)],
  );
}

async function refreshUrls(urls: string[]): Promise<{ total: number; checked: number; failed: number }> {
  if (!urls.length) return { total: 0, checked: 0, failed: 0 };
  const auth = await googleAccessToken();
  let cursor = 0;
  let checked = 0;
  let failed = 0;

  async function worker() {
    while (cursor < urls.length) {
      const url = urls[cursor++];
      try {
        const result = await inspectUrl(url, auth);
        await saveInspection(url, result);
        checked += 1;
      } catch {
        failed += 1;
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(3, urls.length) }, () => worker()));
  return { total: urls.length, checked, failed };
}

export async function refreshPublishedArticleGsc(): Promise<{ total: number; checked: number; failed: number }> {
  const [rows] = await pool.query<Array<RowDataPacket & { slug: string }>>(
    "SELECT slug FROM articles WHERE is_published = 1 ORDER BY id ASC",
  );
  return refreshUrls(rows.map((row) => articlePublicUrl(row.slug)));
}

export async function refreshActivePropertyGsc(): Promise<{ total: number; checked: number; failed: number }> {
  const [rows] = await pool.query<Array<RowDataPacket & { slug: string }>>(
    "SELECT slug FROM properties WHERE is_active = 1 ORDER BY created_at ASC",
  );
  return refreshUrls(rows.map((row) => propertyPublicUrl(row.slug)));
}
