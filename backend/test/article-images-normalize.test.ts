import { describe, expect, it } from "bun:test";

import { normalizeArticleImages } from "../src/modules/articles/article-images-normalize";

describe("article gallery normalization", () => {
  it("deduplicates stably and assigns one cover with contiguous order", () => {
    const result = normalizeArticleImages([
      { url: " /uploads/news/one.webp ", alt: " Bir ", display_order: 99 },
      { url: "/uploads/news/two.webp", alt: "İki", is_cover: true, display_order: 1 },
      { url: "/uploads/news/one.webp", alt: "tekrar", is_cover: true },
    ]);

    expect(result).toEqual([
      { url: "/uploads/news/one.webp", alt: "Bir", display_order: 0, is_cover: false },
      { url: "/uploads/news/two.webp", alt: "İki", display_order: 1, is_cover: true },
    ]);
  });

  it("uses the first image as cover when none is selected", () => {
    expect(normalizeArticleImages([
      { url: "https://cdn.example.com/a.webp" },
      { url: "https://cdn.example.com/b.webp" },
    ])).toEqual([
      { url: "https://cdn.example.com/a.webp", alt: null, is_cover: true, display_order: 0 },
      { url: "https://cdn.example.com/b.webp", alt: null, is_cover: false, display_order: 1 },
    ]);
  });
});
