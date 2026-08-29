import { describe, expect, test } from "bun:test";

import { normalizeProductAssets } from "../../admin_panel/src/integrations/shared/product-assets";

describe("normalizeProductAssets", () => {
  test("tekrarlari kararlı biçimde siler, tek kapak ve kesintisiz sıra üretir", () => {
    const result = normalizeProductAssets([
      { url: " /uploads/properties/one.webp ", alt: " Birinci ", display_order: 8 },
      { url: "/uploads/properties/two.webp", alt: "İkinci", is_cover: true, display_order: 3 },
      { url: "/uploads/properties/one.webp", alt: "Tekrar", is_cover: true },
    ]);

    expect(result).toEqual([
      { url: "/uploads/properties/one.webp", asset_id: null, alt: "Birinci", kind: "image", display_order: 0, is_cover: false },
      { url: "/uploads/properties/two.webp", asset_id: null, alt: "İkinci", kind: "image", display_order: 1, is_cover: true },
    ]);
  });

  test("istenen kapagi korur ve kapak silinince ilk gorseli secer", () => {
    const assets = normalizeProductAssets([
      { url: "/a.webp" },
      { url: "/b.webp" },
    ], "/b.webp");
    expect(assets.map((asset) => asset.is_cover)).toEqual([false, true]);
    expect(normalizeProductAssets([assets[0]])[0]?.is_cover).toBe(true);
  });

  test("yalniz asset_id bulunan kaydi da korur", () => {
    expect(normalizeProductAssets([{ asset_id: "11111111-1111-4111-8111-111111111111" }])).toEqual([
      {
        asset_id: "11111111-1111-4111-8111-111111111111",
        url: null,
        alt: null,
        kind: "image",
        is_cover: true,
        display_order: 0,
      },
    ]);
  });
});
