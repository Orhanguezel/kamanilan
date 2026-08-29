import { describe, expect, it } from "bun:test";

process.env.JWT_SECRET ||= "test-jwt-secret";
process.env.COOKIE_SECRET ||= "test-cookie-secret";

const { articlePublicUrl, propertyPublicUrl, classifyArticleGsc } = await import("../src/modules/articles/gsc-index");

describe("article GSC status classification", () => {
  it("marks PASS and submitted pages as indexed", () => {
    expect(classifyArticleGsc("PASS", "Submitted and indexed").category).toBe("indexed");
  });

  it("keeps discovered and crawled pages separate from indexed pages", () => {
    expect(classifyArticleGsc("NEUTRAL", "Discovered - currently not indexed").category).toBe("not_indexed");
    expect(classifyArticleGsc("NEUTRAL", "Crawled - currently not indexed").category).toBe("not_indexed");
  });

  it("surfaces explicit coverage problems", () => {
    expect(classifyArticleGsc("FAIL", "Excluded by noindex tag").category).toBe("issue");
    expect(classifyArticleGsc("FAIL", "Duplicate without user-selected canonical").category).toBe("issue");
  });

  it("does not infer index state when Google has not inspected the URL", () => {
    expect(classifyArticleGsc(null, null)).toEqual({
      category: "not_checked",
      label: "Google: Denetlenmedi",
    });
  });

  it("never asks Google to inspect a localhost URL in production", () => {
    const previousNodeEnv = process.env.NODE_ENV;
    const previousOrigin = process.env.GSC_PUBLIC_ORIGIN;
    process.env.NODE_ENV = "production";
    process.env.GSC_PUBLIC_ORIGIN = "http://localhost:3003";
    try {
      expect(articlePublicUrl("ornek-haber")).toBe(
        "https://www.kamanilan.com/haberler/ornek-haber",
      );
      expect(propertyPublicUrl("ornek-ilan")).toBe(
        "https://www.kamanilan.com/ilan/ornek-ilan",
      );
    } finally {
      if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = previousNodeEnv;
      if (previousOrigin === undefined) delete process.env.GSC_PUBLIC_ORIGIN;
      else process.env.GSC_PUBLIC_ORIGIN = previousOrigin;
    }
  });
});
