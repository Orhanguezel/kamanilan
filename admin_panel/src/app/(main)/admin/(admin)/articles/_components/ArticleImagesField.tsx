"use client";

import { ArrowDown, ArrowUp, ImageIcon, Star, Trash2 } from "lucide-react";

import AdminImageUploadField from "@/components/common/AdminImageUploadField";
import { Button } from "@/components/ui/button";
import { resolveMediaUrl } from "@/lib/media-url";
import type { ArticleImageDto } from "@/integrations/shared";

type Props = {
  articleId?: number;
  images: ArticleImageDto[];
  disabled?: boolean;
  onChange: (images: ArticleImageDto[]) => void;
};

function normalize(images: ArticleImageDto[], coverUrl?: string): ArticleImageDto[] {
  const seen = new Set<string>();
  const unique = images.filter((image) => {
    const url = image.url.trim();
    if (!url || seen.has(url)) return false;
    seen.add(url);
    return true;
  });
  const requested = coverUrl || unique.find((image) => image.is_cover)?.url || unique[0]?.url;
  return unique.map((image, index) => ({
    ...image,
    url: image.url.trim(),
    is_cover: image.url === requested,
    display_order: index,
  }));
}

export default function ArticleImagesField({ articleId, images, disabled, onChange }: Props) {
  const normalized = normalize(images);
  const cover = normalized.find((image) => image.is_cover)?.url;

  const replaceUrls = (urls: string[]) => {
    const existing = new Map(normalized.map((image) => [image.url, image]));
    onChange(
      normalize(
        urls.map(
          (url, index) =>
            existing.get(url) ?? {
              url,
              alt: null,
              is_cover: index === 0,
              display_order: index,
            },
        ),
      ),
    );
  };

  const patchAt = (index: number, patch: Partial<ArticleImageDto>) => {
    onChange(normalize(normalized.map((image, current) => (current === index ? { ...image, ...patch } : image))));
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= normalized.length) return;
    const next = [...normalized];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(normalize(next, cover));
  };

  const remove = (index: number) => {
    const next = normalized.filter((_, current) => current !== index);
    onChange(normalize(next, normalized[index]?.is_cover ? next[0]?.url : cover));
  };

  return (
    <div className="space-y-4">
      <AdminImageUploadField
        label="Haber görselleri"
        helperText="Bilgisayardan birden fazla dosya aktarabilir veya medya kütüphanesinden seçebilirsiniz. İlk görsel otomatik kapaktır."
        folder="news/articles"
        bucket="default"
        metadata={{ module: "articles", ...(articleId ? { article_id: articleId } : {}) }}
        multiple
        values={normalized.map((image) => image.url)}
        onChangeMultiple={replaceUrls}
        onSelectAsCover={(url) => onChange(normalize(normalized, url))}
        coverValue={cover}
        showPreview={false}
        disabled={disabled}
      />

      {!normalized.length ? (
        <div className="flex min-h-44 flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/20 text-center">
          <ImageIcon className="size-8 text-muted-foreground" />
          <p className="text-sm font-medium">Henüz görsel eklenmedi</p>
          <p className="max-w-md text-xs text-muted-foreground">
            Yukarıdaki “Görseller Yükle” düğmesiyle toplu içe aktarım yapın.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {normalized.map((image, index) => (
            <div
              key={image.id ?? image.url}
              className="grid gap-3 rounded-xl border bg-card p-3 sm:grid-cols-[160px_1fr_auto]"
            >
              <div className="aspect-video overflow-hidden rounded-lg border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveMediaUrl(image.url)}
                  alt={image.alt || `Haber görseli ${index + 1}`}
                  className="size-full object-cover"
                />
              </div>
              <div className="min-w-0 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">Görsel {index + 1}</span>
                  {image.is_cover ? (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                      Kapak
                    </span>
                  ) : null}
                </div>
                <input
                  value={image.alt ?? ""}
                  onChange={(event) => patchAt(index, { alt: event.target.value })}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  placeholder="Görsel açıklaması (alt metin)"
                  disabled={disabled}
                />
                <p className="truncate font-mono text-[11px] text-muted-foreground" title={image.url}>
                  {image.url}
                </p>
              </div>
              <div className="flex items-start gap-1 sm:flex-col">
                <Button
                  type="button"
                  size="icon"
                  variant={image.is_cover ? "default" : "outline"}
                  title="Kapak yap"
                  disabled={disabled || image.is_cover}
                  onClick={() => onChange(normalize(normalized, image.url))}
                >
                  <Star className="size-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  title="Yukarı taşı"
                  disabled={disabled || index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp className="size-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  title="Aşağı taşı"
                  disabled={disabled || index === normalized.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown className="size-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  title="Sil"
                  disabled={disabled}
                  onClick={() => remove(index)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
