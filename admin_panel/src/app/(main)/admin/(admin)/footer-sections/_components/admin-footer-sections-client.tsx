'use client';

// =============================================================
// FILE: admin/(admin)/footer-sections/_components/admin-footer-sections-client.tsx
// Footer yönetimi — woody navigation "Footer Düzeni" tabından uyarlandı.
// Footer bölümleri (sütunlar) + her bölüme bağlı linkler. Üst menü ayrı
// sayfada: /admin/menuitem.
// =============================================================

import * as React from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, ChevronRight, PanelBottom } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  useListFooterSectionsAdminQuery,
  useDeleteFooterSectionAdminMutation,
  useListMenuItemsAdminQuery,
  useDeleteMenuItemAdminMutation,
} from '@/integrations/hooks';
import type { AdminMenuItemDto, FooterSectionDto } from '@/integrations/shared';
import {
  FooterSectionDialog,
  MenuItemDialog,
} from '@/app/(main)/admin/_components/common/navigation-dialogs';

export default function AdminFooterSectionsClient() {
  const locale = 'tr';
  const [editingSection, setEditingSection] = React.useState<FooterSectionDto | null>(null);
  const [sectionOpen, setSectionOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<AdminMenuItemDto | null>(null);
  const [defaultSection, setDefaultSection] = React.useState<string | undefined>();
  const [itemOpen, setItemOpen] = React.useState(false);

  const { data: secResult, isLoading: secLoading } = useListFooterSectionsAdminQuery({
    locale,
    limit: 100,
  });
  const sections = (secResult?.items ?? []) as FooterSectionDto[];

  const { data: itemResult } = useListMenuItemsAdminQuery({
    location: 'footer',
    locale,
    limit: 500,
  });
  const items = (itemResult?.items ?? []) as AdminMenuItemDto[];

  const itemsBySection = React.useMemo(() => {
    const m = new Map<string, AdminMenuItemDto[]>();
    for (const it of items) {
      const sid = it.section_id || '__none__';
      const arr = m.get(sid) ?? [];
      arr.push(it);
      m.set(sid, arr);
    }
    for (const [, arr] of m) arr.sort((a, b) => a.display_order - b.display_order);
    return m;
  }, [items]);

  const [delSection] = useDeleteFooterSectionAdminMutation();
  const [delItem] = useDeleteMenuItemAdminMutation();

  const handleDeleteSection = async (s: FooterSectionDto) => {
    if (!confirm(`"${s.title}" bölümü silinsin mi? Bölüme bağlı linkler bölümsüz olur.`)) return;
    try {
      await delSection(s.id).unwrap();
      toast.success('Bölüm silindi');
    } catch (err: unknown) {
      toast.error(errMsg(err));
    }
  };

  const handleDeleteItem = async (it: AdminMenuItemDto) => {
    if (!confirm(`"${it.title}" silinsin mi?`)) return;
    try {
      await delItem({ id: it.id }).unwrap();
      toast.success('Silindi');
    } catch (err: unknown) {
      toast.error(errMsg(err));
    }
  };

  const noneLinks = itemsBySection.get('__none__') ?? [];

  return (
    <div className="space-y-6">
      {/* Başlık */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary">
          <PanelBottom className="size-4" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Navigasyon</span>
        </div>
        <h1 className="text-2xl font-semibold">Footer Yönetimi</h1>
        <p className="text-sm text-muted-foreground">
          Footer sütunlarını (bölüm) ve her sütundaki linkleri yönet. Üst menü ayrı sayfada:{' '}
          <span className="font-medium">/admin/menuitem</span>.
        </p>
      </div>

      {/* Araç çubuğu */}
      <div className="flex items-center gap-3">
        <Button
          onClick={() => {
            setEditingSection(null);
            setSectionOpen(true);
          }}
        >
          <Plus className="mr-2 size-4" />
          Yeni Bölüm
        </Button>
      </div>

      {/* Liste */}
      {secLoading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Yükleniyor…</div>
      ) : sections.length === 0 ? (
        <div className="py-16 text-center text-sm text-muted-foreground">
          Henüz footer bölümü yok. Üstten "Yeni Bölüm" ile başla.
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((sec) => {
            const links = itemsBySection.get(sec.id) ?? [];
            return (
              <Card key={sec.id}>
                <CardHeader className="flex flex-row items-center gap-3 pb-3">
                  <span className="w-8 font-mono text-xs text-muted-foreground">#{sec.display_order}</span>
                  <div className="flex-1">
                    <CardTitle className="text-base">
                      {sec.title || <em className="text-muted-foreground">başlıksız</em>}
                      {!sec.is_active && (
                        <span className="ml-2 rounded border bg-muted px-2 py-0.5 text-[10px] uppercase text-muted-foreground">
                          pasif
                        </span>
                      )}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">slug: {sec.slug}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Link ekle"
                    onClick={() => {
                      setEditingItem(null);
                      setDefaultSection(sec.id);
                      setItemOpen(true);
                    }}
                  >
                    <Plus className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Bölümü düzenle"
                    onClick={() => {
                      setEditingSection(sec);
                      setSectionOpen(true);
                    }}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon" title="Bölümü sil" onClick={() => handleDeleteSection(sec)}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </CardHeader>
                {links.length > 0 && (
                  <CardContent className="pt-0">
                    <div className="space-y-1.5 border-l-2 pl-4">
                      {links.map((link) => (
                        <div key={link.id} className="flex items-center gap-2 text-sm">
                          <ChevronRight className="size-3 text-muted-foreground" />
                          <span className="w-6 font-mono text-[10px] text-muted-foreground">#{link.display_order}</span>
                          <span className="flex-1">
                            {link.title}
                            {!link.is_active && (
                              <span className="ml-2 rounded border bg-muted px-1.5 py-0.5 text-[10px] uppercase text-muted-foreground">
                                pasif
                              </span>
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground">{link.url}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingItem(link);
                              setItemOpen(true);
                            }}
                          >
                            <Pencil className="size-3" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteItem(link)}>
                            <Trash2 className="size-3 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}

          {noneLinks.length > 0 && (
            <Card className="border-dashed">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-muted-foreground">
                  Bölümsüz Linkler ({noneLinks.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-1.5">
                  {noneLinks.map((link) => (
                    <div key={link.id} className="flex items-center gap-2 text-sm">
                      <span className="flex-1">{link.title}</span>
                      <span className="text-xs text-muted-foreground">{link.url}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditingItem(link);
                          setItemOpen(true);
                        }}
                      >
                        <Pencil className="size-3" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteItem(link)}>
                        <Trash2 className="size-3 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <FooterSectionDialog
        open={sectionOpen}
        onOpenChange={setSectionOpen}
        editing={editingSection}
        locale={locale}
      />
      <MenuItemDialog
        open={itemOpen}
        onOpenChange={setItemOpen}
        editing={editingItem}
        defaultLocation="footer"
        defaultSectionId={defaultSection}
        locale={locale}
        parents={[]}
        sections={sections}
      />
    </div>
  );
}

function errMsg(err: unknown): string {
  const e = err as { data?: { error?: { message?: string } } } | undefined;
  return e?.data?.error?.message || 'İşlem başarısız';
}
