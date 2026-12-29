import { router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Tags, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { FormEvent } from 'react';

export type CmsCategoryItem = {
    id: number;
    name: string;
    sortOrder: number;
    isActive: boolean;
};

type CategoryManagerDialogProps = {
    group: 'berita' | 'agenda' | 'pengumuman' | 'dokumen' | 'fasilitas';
    groupLabel: string;
    categories: CmsCategoryItem[];
};

export function CategoryManagerDialog({
    group,
    groupLabel,
    categories,
}: CategoryManagerDialogProps) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<CmsCategoryItem | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const form = useForm({
        group,
        name: '',
        sort_order: categories.length + 1,
        is_active: true,
    });

    const resetToCreate = (count = categories.length) => {
        setEditing(null);
        form.clearErrors();
        form.setData({
            group,
            name: '',
            sort_order: count + 1,
            is_active: true,
        });
    };

    const handleOpenChange = (nextOpen: boolean) => {
        setOpen(nextOpen);
        if (nextOpen) {
            resetToCreate();
        }
    };

    const startEdit = (item: CmsCategoryItem) => {
        setEditing(item);
        form.clearErrors();
        form.setData({
            group,
            name: item.name,
            sort_order: item.sortOrder,
            is_active: item.isActive,
        });
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/kategori/${editing.id}`, {
                preserveScroll: true,
                onSuccess: () => resetToCreate(categories.length),
            });
        } else {
            form.post('/kategori', {
                preserveScroll: true,
                onSuccess: () => resetToCreate(categories.length + 1),
            });
        }
    };

    const handleDelete = (item: CmsCategoryItem) => {
        setDeletingId(item.id);
        router.delete(`/kategori/${item.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeletingId(null);
                if (editing?.id === item.id) {
                    resetToCreate(Math.max(0, categories.length - 1));
                }
            },
        });
    };

    return (
        <>
            <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(true)}
                className="w-fit gap-1.5"
            >
                <Tags className="size-4" />
                Kelola Kategori
            </Button>

            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Kategori {groupLabel}</DialogTitle>
                        <DialogDescription>
                            Kelola daftar kategori yang muncul pada pilihan
                            formulir {groupLabel}. Nomor urutan yang bentrok
                            otomatis bergeser +1.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={submitForm}
                        className="space-y-3 rounded-xl border border-border bg-white/60 p-3.5 dark:bg-white/5"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold tracking-wide text-foreground uppercase">
                                {editing
                                    ? `Ubah: ${editing.name}`
                                    : 'Tambah Kategori Baru'}
                            </span>
                            {editing && (
                                <button
                                    type="button"
                                    onClick={() => resetToCreate()}
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                                >
                                    <X className="size-3.5" />
                                    Batal Ubah
                                </button>
                            )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-[1fr_92px_auto]">
                            <div className="grid gap-1">
                                <Label htmlFor={`cat-name-${group}`}>
                                    Nama Kategori
                                </Label>
                                <Input
                                    id={`cat-name-${group}`}
                                    value={form.data.name}
                                    onChange={(e) =>
                                        form.setData('name', e.target.value)
                                    }
                                    required
                                    placeholder={`Contoh: Kategori ${groupLabel}`}
                                />
                            </div>
                            <div className="grid gap-1">
                                <Label htmlFor={`cat-order-${group}`}>
                                    Urutan
                                </Label>
                                <Input
                                    id={`cat-order-${group}`}
                                    type="number"
                                    min={1}
                                    value={form.data.sort_order}
                                    onChange={(e) =>
                                        form.setData(
                                            'sort_order',
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </div>
                            <div className="flex items-end">
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                    className="w-full gap-1.5 sm:w-auto"
                                >
                                    {editing ? (
                                        'Simpan'
                                    ) : (
                                        <>
                                            <Plus className="size-4" />
                                            Tambah
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id={`cat-active-${group}`}
                                checked={form.data.is_active}
                                onCheckedChange={(checked) =>
                                    form.setData('is_active', checked === true)
                                }
                            />
                            <Label
                                htmlFor={`cat-active-${group}`}
                                className="text-xs font-normal"
                            >
                                Aktifkan di pilihan formulir
                            </Label>
                        </div>

                        <InputError message={form.errors.name} />
                    </form>

                    <div className="overflow-x-auto rounded-xl border border-border">
                        <table className="w-full text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-3.5 py-2.5">Urutan</th>
                                    <th className="px-3.5 py-2.5">
                                        Nama Kategori
                                    </th>
                                    <th className="px-3.5 py-2.5">Status</th>
                                    <th className="px-3.5 py-2.5 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {categories.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-3.5 py-6 text-center text-xs text-muted-foreground"
                                        >
                                            Belum ada kategori.
                                        </td>
                                    </tr>
                                ) : (
                                    categories.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="transition-colors"
                                        >
                                            <td className="px-3.5 py-2.5 font-bold text-primary tabular-nums">
                                                {item.sortOrder}
                                            </td>
                                            <td className="px-3.5 py-2.5 font-semibold text-foreground">
                                                {item.name}
                                            </td>
                                            <td className="px-3.5 py-2.5">
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        item.isActive
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {item.isActive
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </Badge>
                                            </td>
                                            <td className="px-3.5 py-2.5">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            startEdit(item)
                                                        }
                                                        aria-label={`Ubah ${item.name}`}
                                                    >
                                                        <Pencil className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={
                                                            deletingId ===
                                                            item.id
                                                        }
                                                        onClick={() =>
                                                            handleDelete(item)
                                                        }
                                                        aria-label={`Hapus ${item.name}`}
                                                        className="text-destructive hover:text-destructive"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
