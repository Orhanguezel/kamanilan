import { describe, expect, it } from "bun:test";
import { resolvePublicSiteUrl } from "./public-site-url";

describe("public site URL", () => {
  it("never emits localhost in production SEO output", () => {
    expect(resolvePublicSiteUrl("http://localhost:3003", "production")).toBe(
      "https://www.kamanilan.com",
    );
    expect(resolvePublicSiteUrl("http://127.0.0.1:3003", "production")).toBe(
      "https://www.kamanilan.com",
    );
  });

  it("keeps localhost available for development", () => {
    expect(resolvePublicSiteUrl("http://localhost:3003/", "development")).toBe(
      "http://localhost:3003",
    );
  });

  it("normalizes the canonical production origin", () => {
    expect(resolvePublicSiteUrl("https://www.kamanilan.com/seo/path", "production")).toBe(
      "https://www.kamanilan.com",
    );
  });

  it("falls back safely for invalid values", () => {
    expect(resolvePublicSiteUrl("not-a-url", "production")).toBe(
      "https://www.kamanilan.com",
    );
  });
});
