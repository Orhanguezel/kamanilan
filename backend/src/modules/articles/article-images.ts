import { randomUUID } from "crypto";

import { db } from "@/db/client";
import { asc, eq } from "drizzle-orm";

import { articleImages, articles, type ArticleImageRow } from "./schema";
import type { ArticleImageInput } from "./validation";
import { normalizeArticleImages } from "./article-images-normalize";

export type ArticleImageView = {
  id: string;
  asset_id: string | null;
  url: string;
  alt: string | null;
  is_cover: boolean;
  display_order: number;
};

export async function listArticleImages(articleId: number): Promise<ArticleImageView[]> {
  const rows = await db.select().from(articleImages)
    .where(eq(articleImages.article_id, articleId))
    .orderBy(asc(articleImages.display_order), asc(articleImages.id));
  return rows.map(toView);
}

export async function replaceArticleImages(articleId: number, input: ArticleImageInput[]): Promise<void> {
  const normalized = normalizeArticleImages(input);
  const existing = await db.select().from(articleImages).where(eq(articleImages.article_id, articleId));
  const idsByUrl = new Map(existing.map((image) => [image.url, image.id]));
  const cover = normalized.find((image) => image.is_cover) ?? null;

  await db.transaction(async (tx) => {
    await tx.delete(articleImages).where(eq(articleImages.article_id, articleId));
    if (normalized.length) {
      await tx.insert(articleImages).values(normalized.map((image) => ({
        id: idsByUrl.get(image.url) ?? randomUUID(),
        article_id: articleId,
        asset_id: image.asset_id ?? null,
        url: image.url,
        alt: image.alt ?? null,
        is_cover: image.is_cover ? 1 : 0,
        display_order: image.display_order ?? 0,
      })));
    }
    await tx.update(articles).set({
      cover_image_url: cover?.url ?? null,
      cover_asset_id: cover?.asset_id ?? null,
      alt: cover?.alt ?? null,
    }).where(eq(articles.id, articleId));
  });
}

function toView(row: ArticleImageRow): ArticleImageView {
  return {
    id: row.id,
    asset_id: row.asset_id ?? null,
    url: row.url,
    alt: row.alt ?? null,
    is_cover: row.is_cover === 1,
    display_order: row.display_order,
  };
}
