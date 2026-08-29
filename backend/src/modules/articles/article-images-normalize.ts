import type { ArticleImageInput } from "./validation";

export function normalizeArticleImages(images: ArticleImageInput[]): ArticleImageInput[] {
  const seen = new Set<string>();
  const unique = images.flatMap((image) => {
    const url = image.url.trim();
    if (!url || seen.has(url)) return [];
    seen.add(url);
    return [{ ...image, url, alt: image.alt?.trim() || null }];
  });
  const explicitCover = unique.findIndex((image) => image.is_cover === true);
  const coverIndex = explicitCover >= 0 ? explicitCover : unique.length ? 0 : -1;
  return unique.map((image, index) => ({
    ...image,
    is_cover: index === coverIndex,
    display_order: index,
  }));
}
