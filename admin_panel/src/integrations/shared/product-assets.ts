import type { PropertyAssetInput } from "./product_admin.types";

const assetKey = (asset: PropertyAssetInput): string =>
  String(asset.url ?? asset.asset_id ?? "").trim();

export function normalizeProductAssets(
  assets: PropertyAssetInput[],
  requestedCover?: string,
): PropertyAssetInput[] {
  const seen = new Set<string>();
  const unique = assets.flatMap((asset) => {
    const url = String(asset.url ?? "").trim() || null;
    const assetId = String(asset.asset_id ?? "").trim() || null;
    const key = url ?? assetId;
    if (!key || seen.has(key)) return [];
    seen.add(key);
    return [{
      ...asset,
      asset_id: assetId,
      url,
      alt: String(asset.alt ?? "").trim() || null,
      kind: asset.kind ?? "image",
    }];
  });

  const wanted = String(requestedCover ?? "").trim();
  const coverKey =
    (wanted && unique.some((asset) => assetKey(asset) === wanted) ? wanted : "") ||
    assetKey(unique.find((asset) => asset.is_cover) ?? {}) ||
    assetKey(unique[0] ?? {});

  return unique.map((asset, index) => ({
    ...asset,
    is_cover: assetKey(asset) === coverKey,
    display_order: index,
  }));
}

export function productAssetKey(asset: PropertyAssetInput): string {
  return assetKey(asset);
}
