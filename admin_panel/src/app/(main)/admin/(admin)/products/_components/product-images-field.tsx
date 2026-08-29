"use client";

import { ArrowDown, ArrowUp, ImageIcon, Star, Trash2 } from "lucide-react";

import AdminImageUploadField from "@/components/common/AdminImageUploadField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizeProductAssets, productAssetKey } from "@/integrations/shared/product-assets";
import type { PropertyAssetInput } from "@/integrations/shared/product_admin.types";
import { resolveMediaUrl } from "@/lib/media-url";

type Props = {
  propertyId?: string;
  assets: PropertyAssetInput[];
  disabled?: boolean;
  onChange: (assets: PropertyAssetInput[]) => void;
};

export default function ProductImagesField({ propertyId, assets, disabled, onChange }: Props) {
  const normalized = normalizeProductAssets(assets);
  const cover = normalized.find((asset) => asset.is_cover);
  const coverKey = cover ? productAssetKey(cover) : undefined;

  const replaceUrls = (urls: string[]) => {
    const existing = new Map(normalized.map((asset) => [productAssetKey(asset), asset]));
    onChange(normalizeProductAssets(urls.map((url) => existing.get(url) ?? { url, kind: "image" }), coverKey));
  };

  const patchAt = (index: number, patch: Partial<PropertyAssetInput>) => {
    onChange(normalizeProductAssets(
      normalized.map((asset, current) => current === index ? { ...asset, ...patch } : asset),
      coverKey,
    ));
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= normalized.length) return;
    const next = [...normalized];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(normalizeProductAssets(next, coverKey));
  };

  const remove = (index: number) => {
    const next = normalized.filter((_, current) => current !== index);
    onChange(normalizeProductAssets(next, normalized[index]?.is_cover ? productAssetKey(next[0] ?? {}) : coverKey));
  };

  return (
    <div className="space-y-4">
      <AdminImageUploadField
        label="İlan görselleri"
        helperText="Birden fazla dosyayı tek seferde yükleyebilir veya medya kütüphanesinden ekleyebilirsiniz. Kapak, sıra ve alt metinler deterministik olarak kaydedilir."
        folder="properties"
        bucket="default"
        metadata={{ module: "properties", ...(propertyId ? { property_id: propertyId } : {}) }}
        multiple
        values={normalized.map((asset) => String(asset.url ?? "")).filter(Boolean)}
        onChangeMultiple={replaceUrls}
        onSelectAsCover={(url) => onChange(normalizeProductAssets(normalized, url))}
        coverValue={cover?.url ?? undefined}
        showPreview={false}
        disabled={disabled}
      />

      {!normalized.length ? (
        <div className="flex min-h-44 flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/20 text-center">
          <ImageIcon className="size-8 text-muted-foreground" />
          <p className="text-sm font-medium">Henüz ilan görseli eklenmedi</p>
          <p className="max-w-md text-xs text-muted-foreground">“Görseller Yükle” düğmesiyle toplu içe aktarım yapın.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {normalized.map((asset, index) => {
            const key = productAssetKey(asset);
            return (
              <div key={asset.id ?? key} className="grid gap-3 rounded-xl border bg-card p-3 sm:grid-cols-[160px_1fr_auto]">
                <div className="aspect-video overflow-hidden rounded-lg border bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={resolveMediaUrl(String(asset.url ?? ""))} alt={asset.alt || `İlan görseli ${index + 1}`} className="size-full object-cover" />
                </div>
                <div className="min-w-0 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">Görsel {index + 1}</span>
                    {asset.is_cover ? <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">Kapak</span> : null}
                  </div>
                  <Input value={asset.alt ?? ""} onChange={(event) => patchAt(index, { alt: event.target.value })} placeholder="Görsel açıklaması (alt metin)" disabled={disabled} />
                  <p className="truncate font-mono text-[11px] text-muted-foreground" title={key}>{key}</p>
                </div>
                <div className="flex items-start gap-1 sm:flex-col">
                  <Button type="button" size="icon" variant={asset.is_cover ? "default" : "outline"} title="Kapak yap" disabled={disabled || asset.is_cover} onClick={() => onChange(normalizeProductAssets(normalized, key))}><Star className="size-4" /></Button>
                  <Button type="button" size="icon" variant="outline" title="Yukarı taşı" disabled={disabled || index === 0} onClick={() => move(index, -1)}><ArrowUp className="size-4" /></Button>
                  <Button type="button" size="icon" variant="outline" title="Aşağı taşı" disabled={disabled || index === normalized.length - 1} onClick={() => move(index, 1)}><ArrowDown className="size-4" /></Button>
                  <Button type="button" size="icon" variant="outline" title="Sil" disabled={disabled} onClick={() => remove(index)}><Trash2 className="size-4" /></Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
