export type ProductSeoQualityInput = {
  title?: string | null;
  slug?: string | null;
  excerpt?: string | null;
  description?: string | null;
  category_id?: string | null;
  city?: string | null;
  district?: string | null;
  status?: string | null;
  price?: number | string | null;
  currency?: string | null;
  image_url?: string | null;
  alt?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  tag_ids?: string[] | null;
  variant_values?: unknown[] | Record<string, string> | null;
};

export type ProductSeoCheckCode =
  | "title"
  | "description"
  | "descriptionDepth"
  | "classification"
  | "titleLength"
  | "slug"
  | "excerpt"
  | "image"
  | "alt"
  | "metaTitle"
  | "metaDescription"
  | "price"
  | "status"
  | "localContext"
  | "attributes";

export const PRODUCT_SEO_CHECK_META: Record<
  ProductSeoCheckCode,
  { group: string; label: string; points: number; recommendation: string }
> = {
  title: {
    group: "Zorunlu",
    label: "Başlık mevcut",
    points: 10,
    recommendation: "İlana açıklayıcı bir başlık ekleyin.",
  },
  description: {
    group: "Zorunlu",
    label: "Açıklama mevcut",
    points: 10,
    recommendation: "İlan açıklamasını doldurun.",
  },
  descriptionDepth: {
    group: "Zorunlu",
    label: "Açıklama en az 100 kelime",
    points: 10,
    recommendation: "Açıklamayı en az 100 özgün kelimeye tamamlayın.",
  },
  classification: {
    group: "Zorunlu",
    label: "Kategori, il ve ilçe seçili",
    points: 10,
    recommendation: "Kategori, il ve ilçe bilgilerini eksiksiz seçin.",
  },
  titleLength: {
    group: "Arama görünümü",
    label: "Başlık 20–70 karakter",
    points: 5,
    recommendation: "Başlığı 20–70 karakter aralığında tutun.",
  },
  slug: {
    group: "Arama görünümü",
    label: "Okunabilir URL adresi",
    points: 5,
    recommendation: "Kısa, küçük harfli ve tireli bir slug kullanın.",
  },
  excerpt: {
    group: "Arama görünümü",
    label: "Özet 70–180 karakter",
    points: 5,
    recommendation: "İlanı özetleyen 70–180 karakterlik kısa metin ekleyin.",
  },
  image: {
    group: "Arama görünümü",
    label: "Kapak görseli mevcut",
    points: 8,
    recommendation: "İlana özgün bir kapak görseli ekleyin.",
  },
  alt: {
    group: "Arama görünümü",
    label: "Görsel alt metni mevcut",
    points: 5,
    recommendation: "Kapak görseline açıklayıcı alt metin yazın.",
  },
  metaTitle: {
    group: "Arama görünümü",
    label: "Meta başlık 30–60 karakter",
    points: 6,
    recommendation: "Meta başlığı 30–60 karakter aralığında yazın.",
  },
  metaDescription: {
    group: "Arama görünümü",
    label: "Meta açıklama 120–160 karakter",
    points: 6,
    recommendation: "Meta açıklamayı 120–160 karakter aralığında yazın.",
  },
  price: {
    group: "İlan kalitesi",
    label: "Fiyat ve para birimi mevcut",
    points: 5,
    recommendation: "Fiyat ve para birimini girin.",
  },
  status: {
    group: "İlan kalitesi",
    label: "İlan durumu mevcut",
    points: 5,
    recommendation: "Satılık, kiralık gibi ilan durumunu belirtin.",
  },
  localContext: {
    group: "İlan kalitesi",
    label: "Başlık veya açıklamada konum var",
    points: 5,
    recommendation: "İl veya ilçe bilgisini başlık ya da açıklamada doğal biçimde kullanın.",
  },
  attributes: {
    group: "İlan kalitesi",
    label: "Etiket veya özellik bilgisi mevcut",
    points: 5,
    recommendation: "İlanı açıklayan en az bir etiket veya özellik değeri ekleyin.",
  },
};

export type ProductSeoQualityScore = {
  score: number;
  level: "ready" | "publishable" | "fail";
  gate_passed: boolean;
  word_count: number;
  checks: Record<ProductSeoCheckCode, boolean>;
  recommendations: string[];
};

const plainText = (value: string | null | undefined) =>
  String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const readableSlug = (value: string | null | undefined) =>
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(value ?? "").trim());

export function scoreProductSeoQuality(input: ProductSeoQualityInput): ProductSeoQualityScore {
  const title = plainText(input.title);
  const description = plainText(input.description);
  const excerpt = plainText(input.excerpt);
  const metaTitle = plainText(input.meta_title);
  const metaDescription = plainText(input.meta_description);
  const city = plainText(input.city);
  const district = plainText(input.district);
  const wordCount = description ? description.split(/\s+/u).filter(Boolean).length : 0;
  const haystack = `${title} ${description}`.toLocaleLowerCase("tr-TR");
  const hasAttributes = Array.isArray(input.tag_ids)
    ? input.tag_ids.length > 0
    : Array.isArray(input.variant_values)
      ? input.variant_values.length > 0
      : Object.values(input.variant_values ?? {}).some((value) => String(value).trim());

  const checks: Record<ProductSeoCheckCode, boolean> = {
    title: title.length > 0,
    description: description.length > 0,
    descriptionDepth: wordCount >= 100,
    classification: Boolean(input.category_id && city && district),
    titleLength: title.length >= 20 && title.length <= 70,
    slug: readableSlug(input.slug),
    excerpt: excerpt.length >= 70 && excerpt.length <= 180,
    image: Boolean(String(input.image_url ?? "").trim()),
    alt: plainText(input.alt).length >= 8,
    metaTitle: metaTitle.length >= 30 && metaTitle.length <= 60,
    metaDescription: metaDescription.length >= 120 && metaDescription.length <= 160,
    price: input.price !== null && input.price !== undefined && String(input.price) !== "" && Boolean(input.currency),
    status: Boolean(plainText(input.status)),
    localContext: [city, district].filter(Boolean).some((place) => haystack.includes(place.toLocaleLowerCase("tr-TR"))),
    attributes: hasAttributes,
  };

  const score = (Object.entries(checks) as Array<[ProductSeoCheckCode, boolean]>).reduce(
    (total, [code, ok]) => total + (ok ? PRODUCT_SEO_CHECK_META[code].points : 0),
    0,
  );
  const gatePassed =
    checks.title && checks.description && checks.descriptionDepth && checks.classification && checks.image;
  return {
    score,
    gate_passed: gatePassed,
    level: !gatePassed ? "fail" : score >= 80 ? "ready" : "publishable",
    word_count: wordCount,
    checks,
    recommendations: (Object.entries(checks) as Array<[ProductSeoCheckCode, boolean]>)
      .filter(([, ok]) => !ok)
      .map(([code]) => PRODUCT_SEO_CHECK_META[code].recommendation),
  };
}
