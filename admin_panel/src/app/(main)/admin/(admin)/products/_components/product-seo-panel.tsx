"use client";

import * as React from "react";

import { Check, ExternalLink, Gauge, Lightbulb, RefreshCw, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProductGscStatus } from "@/integrations/shared/product_admin.types";
import {
  PRODUCT_SEO_CHECK_META,
  type ProductSeoCheckCode,
  type ProductSeoQualityInput,
  type ProductSeoQualityScore,
  scoreProductSeoQuality,
} from "@/integrations/shared/product-seo-quality";
import { cn } from "@/lib/utils";

const LEVEL_META: Record<ProductSeoQualityScore["level"], { label: string; text: string; ring: string; bar: string }> =
  {
    ready: { label: "Yayına hazır", text: "text-emerald-600", ring: "border-emerald-500/40", bar: "bg-emerald-500" },
    publishable: { label: "Geliştirilmeli", text: "text-amber-600", ring: "border-amber-500/40", bar: "bg-amber-500" },
    fail: { label: "Yayınlanamaz", text: "text-red-600", ring: "border-red-500/40", bar: "bg-red-500" },
  };

const GSC_CLASS: Record<ProductGscStatus["category"], string> = {
  indexed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  not_indexed: "border-amber-200 bg-amber-50 text-amber-700",
  issue: "border-red-200 bg-red-50 text-red-700",
  not_checked: "border-border bg-muted/40 text-muted-foreground",
};

const formatDateTime = (value: string | null | undefined) => {
  if (!value) return "Henüz denetlenmedi";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("tr-TR");
};

export default function ProductSeoPanel({
  input,
  gsc,
  refreshing,
  onRefresh,
}: {
  input: ProductSeoQualityInput;
  gsc?: ProductGscStatus | null;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const score = React.useMemo(() => scoreProductSeoQuality(input), [input]);
  const level = LEVEL_META[score.level];
  const groups = React.useMemo(() => {
    const grouped = new Map<string, Array<{ code: ProductSeoCheckCode; ok: boolean }>>();
    for (const [code, ok] of Object.entries(score.checks) as Array<[ProductSeoCheckCode, boolean]>) {
      const group = PRODUCT_SEO_CHECK_META[code].group;
      grouped.set(group, [...(grouped.get(group) ?? []), { code, ok }]);
    }
    return Array.from(grouped.entries());
  }, [score.checks]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Gauge className="h-4 w-4 text-primary" />
            İlan SEO Kalitesi
          </CardTitle>
          <CardDescription className="text-xs">Yazarken canlı puanlanır · hedef 80+</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "flex size-16 shrink-0 flex-col items-center justify-center rounded-full border-4 bg-muted/30",
                level.ring,
              )}
            >
              <span className={cn("text-xl font-black leading-none", level.text)}>{score.score}</span>
              <span className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">/ 100</span>
            </div>
            <div className="space-y-1.5">
              <div className={cn("text-sm font-bold", level.text)}>{level.label}</div>
              <span
                className={cn(
                  "inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                  score.gate_passed ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-600",
                )}
              >
                {score.gate_passed ? "Sert kapı geçti" : "Sert kapı kaldı"}
              </span>
              <div className="h-1.5 w-40 overflow-hidden rounded-full bg-muted">
                <div className={cn("h-full rounded-full", level.bar)} style={{ width: `${score.score}%` }} />
              </div>
            </div>
            <div className="ml-auto rounded-lg border bg-muted/20 px-3 py-2 text-center">
              <div className="text-sm font-bold">{score.word_count}</div>
              <div className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Kelime</div>
            </div>
          </div>

          <div className="space-y-3">
            {groups.map(([group, checks]) => (
              <div key={group} className="space-y-1">
                <div className="text-[9px] font-bold uppercase tracking-[0.15em] text-muted-foreground">{group}</div>
                {checks.map(({ code, ok }) => {
                  const meta = PRODUCT_SEO_CHECK_META[code];
                  return (
                    <div key={code} className="flex items-center gap-2 text-xs">
                      <span
                        className={cn(
                          "flex size-4 items-center justify-center rounded-full",
                          ok ? "bg-emerald-500/15 text-emerald-600" : "bg-red-500/15 text-red-600",
                        )}
                      >
                        {ok ? <Check className="size-3" /> : <X className="size-3" />}
                      </span>
                      <span className={ok ? "" : "text-muted-foreground"}>{meta.label}</span>
                      <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                        {ok ? `+${meta.points}` : "0"}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {score.recommendations.length ? (
            <div className="space-y-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-amber-600">
                <Lightbulb className="size-3.5" />
                Öneriler
              </div>
              {score.recommendations.map((recommendation) => (
                <p key={recommendation} className="text-xs text-muted-foreground">
                  → {recommendation}
                </p>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {!onRefresh && !gsc ? null : (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Search className="h-4 w-4 text-primary" />
              Google indeks durumu
            </CardTitle>
            <CardDescription className="text-xs">Search Console URL Denetleme önbelleği</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <span
              className={cn(
                "inline-flex rounded-full border px-2.5 py-1 text-xs font-medium",
                GSC_CLASS[gsc?.category ?? "not_checked"],
              )}
            >
              {gsc?.label ?? "Google: Denetlenmedi"}
            </span>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>Son kontrol: {formatDateTime(gsc?.checked_at)}</p>
              {gsc?.coverage_state ? <p>Kapsam: {gsc.coverage_state}</p> : null}
              {gsc?.last_crawl ? <p>Son tarama: {formatDateTime(gsc.last_crawl)}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              {onRefresh ? (
                <Button
                  className="w-full sm:w-auto"
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onRefresh}
                  disabled={refreshing}
                >
                  <RefreshCw className={cn("mr-2 size-4", refreshing && "animate-spin")} />
                  Durumu güncelle
                </Button>
              ) : null}
              {gsc?.url ? (
                <Button className="w-full sm:w-auto" type="button" size="sm" variant="outline" asChild>
                  <a
                    href={`https://search.google.com/search-console/inspect?resource_id=${encodeURIComponent("sc-domain:kamanilan.com")}&id=${encodeURIComponent(gsc.url)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink className="mr-2 size-4" />
                    Search Console’da aç
                  </a>
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
