"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { FileText, ImageIcon, MessageSquare, Search, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { useAdminT } from "@/app/(main)/admin/_components/common/useAdminT";
import RichContentEditor from "@/app/(main)/admin/_components/common/RichContentEditor";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AiEnhanceResult, ArticleCategory, ArticleDto, ArticleImageDto } from "@/integrations/shared";

import ArticleImagesField from "./ArticleImagesField";
import ArticleSeoPanel from "./ArticleSeoPanel";

export type ArticlesFormValues = {
  id?: number;
  locale: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: ArticleCategory | "";
  cover_image_url: string;
  alt: string;
  images: ArticleImageDto[];
  video_url: string;
  author: string;
  source: string;
  source_url: string;
  tags: string;
  reading_time: number;
  meta_title: string;
  meta_description: string;
  is_published: boolean;
  is_featured: boolean;
  display_order: number;
};

export type ArticlesFormProps = {
  mode: "create" | "edit";
  initialData?: ArticleDto;
  loading: boolean;
  saving: boolean;
  enhancing?: boolean;
  commentsPanel?: React.ReactNode;
  onSubmit: (values: ArticlesFormValues) => void | Promise<void>;
  onCancel?: () => void;
  onAiEnhance?: () => Promise<AiEnhanceResult | undefined>;
};

const toBool = (value: unknown) => Boolean(value);
const toNum = (value: unknown, fallback = 0) => {
  const parsed = typeof value === "number" ? value : Number(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : fallback;
};

const slugify = (value: string) =>
  value
    .trim()
    .replace(/[çÇ]/g, "c")
    .replace(/[ğĞ]/g, "g")
    .replace(/[ıİI]/g, "i")
    .replace(/[öÖ]/g, "o")
    .replace(/[şŞ]/g, "s")
    .replace(/[üÜ]/g, "u")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const CATEGORY_OPTIONS: { value: ArticleCategory; label: string }[] = [
  { value: "gundem", label: "Gündem" },
  { value: "spor", label: "Spor" },
  { value: "ekonomi", label: "Ekonomi" },
  { value: "teknoloji", label: "Teknoloji" },
  { value: "kultur", label: "Kültür & Sanat" },
  { value: "saglik", label: "Sağlık" },
  { value: "dunya", label: "Dünya" },
  { value: "yerel", label: "Yerel" },
  { value: "genel", label: "Genel" },
];

function legacyImage(initial: ArticleDto): ArticleImageDto[] {
  const url = initial.cover_image_url ?? initial.cover_url;
  if (!url) return [];
  return [{ url, asset_id: initial.cover_asset_id, alt: initial.alt, is_cover: true, display_order: 0 }];
}

const buildInitialValues = (initial?: ArticleDto): ArticlesFormValues => {
  if (!initial)
    return {
      locale: "tr",
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      category: "",
      cover_image_url: "",
      alt: "",
      images: [],
      video_url: "",
      author: "",
      source: "",
      source_url: "",
      tags: "",
      reading_time: 0,
      meta_title: "",
      meta_description: "",
      is_published: false,
      is_featured: false,
      display_order: 0,
    };
  const images = initial.images?.length ? initial.images : legacyImage(initial);
  const cover = images.find((image) => image.is_cover) ?? images[0];
  return {
    id: initial.id,
    locale: initial.locale ?? "tr",
    title: initial.title ?? "",
    slug: initial.slug ?? "",
    excerpt: initial.excerpt ?? "",
    content: initial.content ?? "",
    category: initial.category ?? "",
    cover_image_url: cover?.url ?? "",
    alt: cover?.alt ?? "",
    images,
    video_url: initial.video_url ?? "",
    author: initial.author ?? "",
    source: initial.source ?? "",
    source_url: initial.source_url ?? "",
    tags: initial.tags ?? "",
    reading_time: toNum(initial.reading_time),
    meta_title: initial.meta_title ?? "",
    meta_description: initial.meta_description ?? "",
    is_published: toBool(initial.is_published),
    is_featured: toBool(initial.is_featured),
    display_order: toNum(initial.display_order),
  };
};

const sectionClass = "space-y-4 rounded-xl border bg-card p-4";
const inputClass = "w-full rounded-md border bg-background px-3 py-2 text-sm";

export function ArticlesForm({
  mode,
  initialData,
  loading,
  saving,
  enhancing = false,
  commentsPanel,
  onSubmit,
  onCancel,
  onAiEnhance,
}: ArticlesFormProps) {
  const t = useAdminT("admin.articles");
  const [values, setValues] = useState(() => buildInitialValues(initialData));
  const [slugTouched, setSlugTouched] = useState(false);
  const disabled = loading || saving || enhancing;

  useEffect(() => {
    setValues(buildInitialValues(initialData));
    setSlugTouched(false);
  }, [initialData]);

  const set = (patch: Partial<ArticlesFormValues>) => setValues((current) => ({ ...current, ...patch }));
  const setImages = (images: ArticleImageDto[]) => {
    const cover = images.find((image) => image.is_cover) ?? images[0];
    set({ images, cover_image_url: cover?.url ?? "", alt: cover?.alt ?? "" });
  };

  const handleAiEnhance = async () => {
    if (!onAiEnhance) return;
    try {
      const result = await onAiEnhance();
      if (!result) return;
      setValues((current) => ({
        ...current,
        ...(result.title ? { title: result.title } : {}),
        ...(result.excerpt ? { excerpt: result.excerpt } : {}),
        ...(result.content ? { content: result.content } : {}),
        ...(result.meta_title ? { meta_title: result.meta_title } : {}),
        ...(result.meta_description ? { meta_description: result.meta_description } : {}),
        ...(result.tags ? { tags: result.tags } : {}),
      }));
      toast.success(t("ai.enhanced"));
    } catch {
      toast.error(t("errors.generic"));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    if (!values.title.trim() || !values.slug.trim()) {
      toast.error(t("form.validation.requiredFields"));
      return;
    }
    void onSubmit({ ...values, title: values.title.trim(), slug: values.slug.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="sticky top-0 z-20 rounded-xl border bg-background/95 p-4 shadow-sm backdrop-blur">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-lg font-semibold">
              {mode === "create" ? t("form.titles.create") : t("form.titles.edit")}
            </h1>
            <p className="text-xs text-muted-foreground">
              İçerik, görseller, yayın ve SEO alanları ayrı sekmelerde yönetilir.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {values.images.length ? (
              <span className="rounded-full bg-muted px-3 py-1 text-xs">{values.images.length} görsel</span>
            ) : null}
            {onCancel ? (
              <Button type="button" variant="outline" size="sm" onClick={onCancel} disabled={disabled}>
                {t("actions.back")}
              </Button>
            ) : null}
            <Button type="submit" size="sm" disabled={disabled}>
              {saving ? t("actions.saving") : mode === "create" ? t("actions.create") : t("actions.save")}
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="content" className="gap-4">
        <div className="overflow-x-auto pb-1">
          <TabsList className="h-11 min-w-max rounded-full bg-muted/70 p-1">
            <TabsTrigger value="content" className="rounded-full px-4">
              <FileText />
              İçerik
            </TabsTrigger>
            <TabsTrigger value="images" className="rounded-full px-4">
              <ImageIcon />
              Görseller <span className="text-[10px] opacity-60">{values.images.length}</span>
            </TabsTrigger>
            <TabsTrigger value="publish" className="rounded-full px-4">
              <Send />
              Yayın
            </TabsTrigger>
            <TabsTrigger value="seo" className="rounded-full px-4">
              <Search />
              SEO
            </TabsTrigger>
            {commentsPanel ? (
              <TabsTrigger value="comments" className="rounded-full px-4">
                <MessageSquare />
                Yorumlar
              </TabsTrigger>
            ) : null}
          </TabsList>
        </div>

        <TabsContent value="content" className="space-y-4">
          <div className={sectionClass}>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.title")} *</label>
              <input
                className={inputClass}
                value={values.title}
                required
                disabled={disabled}
                onChange={(event) => {
                  const title = event.target.value;
                  set({ title, ...(!slugTouched ? { slug: slugify(title) } : {}) });
                }}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.slug")} *</label>
              <input
                className={`${inputClass} font-mono`}
                value={values.slug}
                required
                disabled={disabled}
                onFocus={() => setSlugTouched(true)}
                onChange={(event) => {
                  setSlugTouched(true);
                  set({ slug: event.target.value });
                }}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.excerpt")}</label>
              <textarea
                className={inputClass}
                rows={3}
                value={values.excerpt}
                disabled={disabled}
                onChange={(event) => set({ excerpt: event.target.value })}
              />
            </div>
            <RichContentEditor
              label={t("form.fields.content")}
              value={values.content}
              onChange={(content) => set({ content })}
              disabled={disabled}
              height="440px"
            />
          </div>
          {onAiEnhance && mode === "edit" ? (
            <div className="flex items-center justify-between gap-4 rounded-xl border border-violet-200 bg-violet-50/50 p-4 dark:border-violet-900 dark:bg-violet-950/20">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="size-4 text-violet-500" />
                  {t("ai.title")}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{t("ai.description")}</p>
              </div>
              <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={handleAiEnhance}>
                {enhancing ? t("ai.enhancing") : t("ai.enhance")}
              </Button>
            </div>
          ) : null}
        </TabsContent>

        <TabsContent value="images" className="space-y-4">
          <ArticleImagesField articleId={values.id} images={values.images} disabled={disabled} onChange={setImages} />
          <div className={sectionClass}>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.videoUrl")}</label>
              <input
                type="url"
                className={`${inputClass} font-mono`}
                value={values.video_url}
                disabled={disabled}
                placeholder="https://youtube.com/watch?v=..."
                onChange={(event) => set({ video_url: event.target.value })}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="publish" className="grid gap-4 lg:grid-cols-2">
          <div className={sectionClass}>
            <h2 className="text-sm font-semibold">Yayın durumu</h2>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={values.is_published}
                disabled={disabled}
                onChange={(event) => set({ is_published: event.target.checked })}
              />
              {t("form.fields.isPublished")}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={values.is_featured}
                disabled={disabled}
                onChange={(event) => set({ is_featured: event.target.checked })}
              />
              {t("form.fields.isFeatured")}
            </label>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.displayOrder")}</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                value={values.display_order}
                disabled={disabled}
                onChange={(event) => set({ display_order: toNum(event.target.value) })}
              />
            </div>
          </div>
          <div className={sectionClass}>
            <h2 className="text-sm font-semibold">Sınıflandırma</h2>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.category")}</label>
              <select
                className={inputClass}
                value={values.category}
                disabled={disabled}
                onChange={(event) => set({ category: event.target.value as ArticleCategory | "" })}
              >
                <option value="">{t("form.fields.categoryPlaceholder")}</option>
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.tags")}</label>
              <input
                className={inputClass}
                value={values.tags}
                disabled={disabled}
                onChange={(event) => set({ tags: event.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.locale")}</label>
              <input
                className={inputClass}
                value={values.locale}
                disabled={disabled}
                onChange={(event) => set({ locale: event.target.value })}
              />
            </div>
          </div>
          <div className={`${sectionClass} lg:col-span-2`}>
            <h2 className="text-sm font-semibold">Yazar ve kaynak</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.author")}</label>
                <input
                  className={inputClass}
                  value={values.author}
                  disabled={disabled}
                  onChange={(event) => set({ author: event.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.source")}</label>
                <input
                  className={inputClass}
                  value={values.source}
                  disabled={disabled}
                  onChange={(event) => set({ source: event.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.sourceUrl")}</label>
                <input
                  type="url"
                  className={`${inputClass} font-mono`}
                  value={values.source_url}
                  disabled={disabled}
                  onChange={(event) => set({ source_url: event.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.readingTime")}</label>
                <input
                  type="number"
                  min={0}
                  className={inputClass}
                  value={values.reading_time}
                  disabled={disabled}
                  onChange={(event) => set({ reading_time: toNum(event.target.value) })}
                />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="seo" className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className={sectionClass}>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.metaTitle")}</label>
              <input
                className={inputClass}
                value={values.meta_title}
                disabled={disabled}
                onChange={(event) => set({ meta_title: event.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{t("form.fields.metaDescription")}</label>
              <textarea
                className={inputClass}
                rows={5}
                value={values.meta_description}
                disabled={disabled}
                onChange={(event) => set({ meta_description: event.target.value })}
              />
            </div>
          </div>
          <ArticleSeoPanel
            input={{
              title: values.title,
              excerpt: values.excerpt,
              content: values.content,
              meta_title: values.meta_title,
              meta_description: values.meta_description,
              image_url: values.cover_image_url,
            }}
          />
        </TabsContent>

        {commentsPanel ? <TabsContent value="comments">{commentsPanel}</TabsContent> : null}
      </Tabs>
    </form>
  );
}
