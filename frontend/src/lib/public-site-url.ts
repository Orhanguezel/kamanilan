const CANONICAL_PUBLIC_ORIGIN = "https://www.kamanilan.com";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

export function resolvePublicSiteUrl(
  raw = process.env.NEXT_PUBLIC_SITE_URL,
  nodeEnv = process.env.NODE_ENV,
): string {
  const candidate = String(raw ?? "").trim() || CANONICAL_PUBLIC_ORIGIN;
  try {
    const parsed = new URL(candidate);
    if (!['http:', 'https:'].includes(parsed.protocol)) return CANONICAL_PUBLIC_ORIGIN;
    if (nodeEnv === "production" && LOCAL_HOSTS.has(parsed.hostname)) {
      return CANONICAL_PUBLIC_ORIGIN;
    }
    return parsed.origin;
  } catch {
    return CANONICAL_PUBLIC_ORIGIN;
  }
}

export const PUBLIC_SITE_URL = resolvePublicSiteUrl();
