'use client';

// =============================================================
// FILE: src/app/(main)/admin/_components/common/navigation-dialogs.tsx
// Menü öğesi + Footer bölümü form dialog'ları — /admin/menuitem ve
// /admin/footer-sections sayfaları ortak kullanır.
// Kaynak: woody navigation.tsx (kamanilan shadcn token'larına uyarlandı).
// =============================================================

import * as React from 'react';
import { toast } from 'sonner';
import { Save } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  useCreateMenuItemAdminMutation,
  useUpdateMenuItemAdminMutation,
  useCreateFooterSectionAdminMutation,
  useUpdateFooterSectionAdminMutation,
} from '@/integrations/hooks';
import type {
  AdminMenuItemDto,
  AdminMenuItemCreatePayload,
  FooterSectionDto,
  FooterSectionCreatePayload,
} from '@/integrations/shared';

export const NAV_LOCALES: Array<{ value: string; label: string }> = [
  { value: 'tr', label: 'Türkçe' },
];

// -------------------------------------------------------------
// Menü Öğesi Dialog
// -------------------------------------------------------------

type MenuFormState = {
  title: string;
  url: string;
  location: 'header' | 'footer';
  parent_id: string;
  section_id: string;
  display_order: number;
  is_active: boolean;
  icon: string;
};

const emptyMenuForm: MenuFormState = {
  title: '',
  url: '',
  location: 'header',
  parent_id: '',
  section_id: '',
  display_order: 0,
  is_active: true,
  icon: '',
};

export function MenuItemDialog({
  open,
  onOpenChange,
  editing,
  defaultLocation,
  defaultSectionId,
  defaultParentId,
  locale,
  parents,
  sections,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing: AdminMenuItemDto | null;
  defaultLocation: 'header' | 'footer';
  defaultSectionId?: string;
  defaultParentId?: string;
  locale: string;
  parents: AdminMenuItemDto[];
  sections: FooterSectionDto[];
}) {
  const [form, setForm] = React.useState<MenuFormState>(emptyMenuForm);
  const [create, { isLoading: creating }] = useCreateMenuItemAdminMutation();
  const [update, { isLoading: updating }] = useUpdateMenuItemAdminMutation();

  React.useEffect(() => {
    if (editing) {
      setForm({
        title: editing.title || '',
        url: editing.url || '',
        location: editing.location,
        parent_id: editing.parent_id || '',
        section_id: editing.section_id || '',
        display_order: editing.display_order || 0,
        is_active: !!editing.is_active,
        icon: editing.icon || '',
      });
    } else {
      setForm({
        ...emptyMenuForm,
        location: defaultLocation,
        parent_id: defaultParentId || '',
        section_id: defaultSectionId || '',
      });
    }
  }, [editing, defaultLocation, defaultSectionId, defaultParentId, open]);

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error('Başlık zorunlu');
      return;
    }
    const payload: AdminMenuItemCreatePayload = {
      title: form.title.trim(),
      url: form.url.trim() || null,
      type: 'custom',
      location: form.location,
      parent_id: form.parent_id || null,
      section_id: form.section_id || null,
      display_order: form.display_order,
      is_active: form.is_active,
      icon: form.icon.trim() || null,
      locale,
    };
    try {
      if (editing) {
        await update({ id: editing.id, data: payload }).unwrap();
        toast.success('Menü öğesi güncellendi');
      } else {
        await create(payload).unwrap();
        toast.success('Menü öğesi oluşturuldu');
      }
      onOpenChange(false);
    } catch (err: unknown) {
      toast.error(errMsg(err));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{editing ? 'Menü Öğesi Düzenle' : 'Yeni Menü Öğesi'}</DialogTitle>
          <DialogDescription>
            Konum: {form.location === 'header' ? 'Üst Menü' : 'Footer'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="mi-title">Başlık *</Label>
            <Input
              id="mi-title"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Hakkımızda"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="mi-url">URL</Label>
              <Input
                id="mi-url"
                value={form.url}
                onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
                placeholder="/hakkimizda veya https://…"
              />
              <p className="text-[10px] italic text-muted-foreground">
                Dropdown ana başlık ise boş bırak
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mi-icon">İkon (opsiyonel)</Label>
              <Input
                id="mi-icon"
                value={form.icon}
                onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
                placeholder="lucide ikon adı"
              />
            </div>
          </div>

          {form.location === 'header' && (
            <div className="space-y-2">
              <Label htmlFor="mi-parent">Üst Menü (Dropdown için)</Label>
              <Select
                value={form.parent_id || 'none'}
                onValueChange={(v) => setForm((p) => ({ ...p, parent_id: v === 'none' ? '' : v }))}
              >
                <SelectTrigger id="mi-parent">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— Top-level (kök) —</SelectItem>
                  {parents
                    .filter((p) => !p.parent_id && p.id !== editing?.id)
                    .map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.title || p.url || p.id.slice(0, 8)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {form.location === 'footer' && (
            <div className="space-y-2">
              <Label htmlFor="mi-section">Footer Bölümü</Label>
              <Select
                value={form.section_id || 'none'}
                onValueChange={(v) => setForm((p) => ({ ...p, section_id: v === 'none' ? '' : v }))}
              >
                <SelectTrigger id="mi-section">
                  <SelectValue placeholder="Bölüm seç" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— Bölümsüz —</SelectItem>
                  {sections.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.title || s.slug}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="mi-order">Sıra</Label>
              <Input
                id="mi-order"
                type="number"
                value={form.display_order}
                onChange={(e) => setForm((p) => ({ ...p, display_order: parseInt(e.target.value) || 0 }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="mi-active">Aktif</Label>
              <Switch
                id="mi-active"
                checked={form.is_active}
                onCheckedChange={(v) => setForm((p) => ({ ...p, is_active: v }))}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            İptal
          </Button>
          <Button onClick={handleSave} disabled={creating || updating}>
            <Save className="mr-2 size-4" />
            {editing ? 'Güncelle' : 'Oluştur'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// -------------------------------------------------------------
// Footer Bölümü Dialog
// -------------------------------------------------------------

type SectionFormState = {
  title: string;
  slug: string;
  description: string;
  display_order: number;
  is_active: boolean;
};

const emptySectionForm: SectionFormState = {
  title: '',
  slug: '',
  description: '',
  display_order: 0,
  is_active: true,
};

export function FooterSectionDialog({
  open,
  onOpenChange,
  editing,
  locale,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing: FooterSectionDto | null;
  locale: string;
}) {
  const [form, setForm] = React.useState<SectionFormState>(emptySectionForm);
  const [create, { isLoading: creating }] = useCreateFooterSectionAdminMutation();
  const [update, { isLoading: updating }] = useUpdateFooterSectionAdminMutation();

  React.useEffect(() => {
    if (editing) {
      setForm({
        title: editing.title || '',
        slug: editing.slug || '',
        description: editing.description || '',
        display_order: editing.display_order || 0,
        is_active: editing.is_active,
      });
    } else {
      setForm(emptySectionForm);
    }
  }, [editing, open]);

  const handleSave = async () => {
    if (!form.title.trim() || !form.slug.trim()) {
      toast.error('Başlık ve slug zorunlu');
      return;
    }
    const payload: FooterSectionCreatePayload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      display_order: form.display_order,
      is_active: form.is_active,
      locale,
    };
    try {
      if (editing) {
        await update({ id: editing.id, data: payload }).unwrap();
        toast.success('Bölüm güncellendi');
      } else {
        await create(payload).unwrap();
        toast.success('Bölüm oluşturuldu');
      }
      onOpenChange(false);
    } catch (err: unknown) {
      toast.error(errMsg(err));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? 'Footer Bölümü Düzenle' : 'Yeni Footer Bölümü'}</DialogTitle>
          <DialogDescription>Footer sütununu ve bağlı linkleri yönet.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="fs-title">Başlık *</Label>
            <Input
              id="fs-title"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Destek"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fs-slug">Slug * (yalnızca yeni kayıtta etkili)</Label>
            <Input
              id="fs-slug"
              value={form.slug}
              onChange={(e) =>
                setForm((p) => ({ ...p, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }))
              }
              placeholder="destek"
              disabled={!!editing}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fs-desc">Açıklama (opsiyonel)</Label>
            <Textarea
              id="fs-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fs-order">Sıra</Label>
              <Input
                id="fs-order"
                type="number"
                value={form.display_order}
                onChange={(e) => setForm((p) => ({ ...p, display_order: parseInt(e.target.value) || 0 }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="fs-active">Aktif</Label>
              <Switch
                id="fs-active"
                checked={form.is_active}
                onCheckedChange={(v) => setForm((p) => ({ ...p, is_active: v }))}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            İptal
          </Button>
          <Button onClick={handleSave} disabled={creating || updating}>
            <Save className="mr-2 size-4" />
            {editing ? 'Güncelle' : 'Oluştur'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function errMsg(err: unknown): string {
  const e = err as { data?: { error?: { message?: string } } } | undefined;
  return e?.data?.error?.message || 'Kayıt başarısız';
}
