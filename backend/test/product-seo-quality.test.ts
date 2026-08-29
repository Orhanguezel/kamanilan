import { scoreProductSeoQuality } from "../../admin_panel/src/integrations/shared/product-seo-quality";
import { describe, expect, test } from "bun:test";

const readyListing = {
  title: "Kaman Merkezde Bahçeli Müstakil Ev İlanı",
  slug: "kaman-merkezde-bahceli-mustakil-ev-ilani",
  excerpt: "Kaman merkezde ulaşımı kolay, geniş bahçeli ve kullanıma hazır müstakil ev için ayrıntılı ilan bilgileri.",
  description: Array.from({ length: 110 }, (_, index) => (index % 12 === 0 ? "Kaman" : "özellik")).join(" "),
  category_id: "category-1",
  city: "Kırşehir",
  district: "Kaman",
  status: "satılık",
  price: 2500000,
  currency: "TRY",
  image_url: "/uploads/ilan.webp",
  alt: "Kaman merkezde bahçeli müstakil ev",
  meta_title: "Kaman Merkezde Bahçeli Müstakil Ev İlanı",
  meta_description:
    "Kaman merkezde yer alan bahçeli müstakil evin konumu, kullanım alanları, ulaşım olanakları ve satış ayrıntıları hakkında güncel ilan bilgisi.",
  tag_ids: ["tag-1"],
};

describe("scoreProductSeoQuality", () => {
  test("eksiksiz ilan sert kapıyı geçer ve yayına hazırdır", () => {
    const result = scoreProductSeoQuality(readyListing);
    expect(result.gate_passed).toBe(true);
    expect(result.level).toBe("ready");
    expect(result.score).toBeGreaterThanOrEqual(80);
  });

  test("görselsiz ve kısa açıklamalı ilan yayın kapısında kalır", () => {
    const result = scoreProductSeoQuality({ ...readyListing, description: "Kısa açıklama", image_url: "" });
    expect(result.gate_passed).toBe(false);
    expect(result.level).toBe("fail");
    expect(result.checks.descriptionDepth).toBe(false);
    expect(result.checks.image).toBe(false);
  });
});
