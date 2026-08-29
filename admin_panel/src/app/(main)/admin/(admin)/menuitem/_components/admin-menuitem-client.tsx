'use client';

// =============================================================
// FILE: admin/(admin)/menuitem/_components/admin-menuitem-client.tsx
// Üst menü (header) yönetimi — woody navigation "Header Menü" tabından uyarlandı.
// Dropdown (parent/child) desteği. Footer buradan ayrı: /admin/footer-sections.
// =============================================================

import * as React from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, ChevronRight, Search, Menu as MenuIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  useListMenuItemsAdminQuery,
  useDeleteMenuItemAdminMutation,
} from '@/integrations/hooks';
import type { AdminMenuItemDto } from '@/integrations/shared';
import { MenuItemDialog } from '@/app/(main)/admin/_components/common/navigation-dialogs';

export default function AdminMenuItemClient() {
  const locale = 'tr';
  const [search, setSearch] = React.useState('');
  const [editing, setEditing] = React.useState<AdminMenuItemDto | null>(null);
  const [defaultParent, setDefaultParent] = React.useState<string | undefined>();
  const [open, setOpen] = React.useState(false);

  const { data: result, isLoading } = useListMenuItemsAdminQuery({
    location: 'header',
    locale,
    nested: true,
    limit: 500,
  });
  const items = (result?.items ?? []) as AdminMenuItemDto[];

  const allFlat = React.useMemo<AdminMenuItemDto[]>(() => {
    const acc: AdminMenuItemDto[] = [];
    for (const it of items) {
      acc.push(it);
      const kids = it.children;
      if (kids) for (const k of kids) acc.push(k);
    }
    return acc;
  }, [items]);

  const [del] = useDeleteMenuItemAdminMutation();

  const handleDelete = async (item: AdminMenuItemDto) => {
    if (!confirm(`"${item.title}" silinsin mi? Alt menüler de silinir.`)) return;
    try {
      await del({ id: item.id }).unwrap();
      toast.success('Silindi');
    } catch (err: unknown) {
      toast.error((err as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Silinemedi');
    }
  };

  const filtered = items.filter((i) =>
    search ? (i.title || '').toLowerCase().includes(search.toLowerCase()) : true,
  );

  return (
    <div className="space-y-6">
      {/* Başlık */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary">
          <MenuIcon className="size-4" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Navigasyon</span>
        </div>
        <h1 className="text-2xl font-semibold">Üst Menü Yönetimi</h1>
        <p className="text-sm text-muted-foreground">
          Sitenin üst menüsünü yönet. Alt menü (dropdown) için bir öğeye "＋" ile alt öğe ekle.
          Footer ayrı sayfada: <span className="font-medium">/admin/footer-sections</span>.
        </p>
      </div>

      {/* Araç çubuğu */}
      <div className="flex items-center gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Başlık ara…"
            className="pl-9"
          />
        </div>
        <Button
          className="ml-auto"
          onClick={() => {
            setEditing(null);
            setDefaultParent(undefined);
            setOpen(true);
          }}
        >
          <Plus className="mr-2 size-4" />
          Yeni Menü Öğesi
        </Button>
      </div>

      {/* Liste */}
      {isLoading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Yükleniyor…</div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center text-sm text-muted-foreground">
          Henüz menü öğesi yok. Üstten "Yeni Menü Öğesi" ile başla.
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((parent) => {
            const kids = parent.children ?? [];
            return (
              <Card key={parent.id}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 font-mono text-xs text-muted-foreground">#{parent.display_order}</span>
                    <div className="flex-1">
                      <div className="font-medium">
                        {parent.title || <em className="text-muted-foreground">başlıksız</em>}
                        {!parent.is_active && (
                          <span className="ml-2 rounded border bg-muted px-2 py-0.5 text-[10px] uppercase text-muted-foreground">
                            pasif
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {parent.url || <em>dropdown kök ({kids.length} alt öğe)</em>}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Alt menü ekle"
                      onClick={() => {
                        setEditing(null);
                        setDefaultParent(parent.id);
                        setOpen(true);
                      }}
                    >
                      <Plus className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Düzenle"
                      onClick={() => {
                        setEditing(parent);
                        setOpen(true);
                      }}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button variant="ghost" size="icon" title="Sil" onClick={() => handleDelete(parent)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>

                  {kids.length > 0 && (
                    <div className="mt-3 ml-8 space-y-1.5 border-l-2 pl-4">
                      {kids.map((kid) => (
                        <div key={kid.id} className="flex items-center gap-2 text-sm">
                          <ChevronRight className="size-3 text-muted-foreground" />
                          <span className="w-6 font-mono text-[10px] text-muted-foreground">#{kid.display_order}</span>
                          <span className="flex-1">
                            {kid.title}
                            {!kid.is_active && (
                              <span className="ml-2 rounded border bg-muted px-1.5 py-0.5 text-[10px] uppercase text-muted-foreground">
                                pasif
                              </span>
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground">{kid.url}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditing(kid);
                              setOpen(true);
                            }}
                          >
                            <Pencil className="size-3" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(kid)}>
                            <Trash2 className="size-3 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <MenuItemDialog
        open={open}
        onOpenChange={setOpen}
        editing={editing}
        defaultLocation="header"
        defaultParentId={defaultParent}
        locale={locale}
        parents={allFlat}
        sections={[]}
      />
    </div>
  );
}
