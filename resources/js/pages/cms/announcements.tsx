import { Head, router } from '@inertiajs/react';
import {
    ExternalLink,
    FileText,
    Pencil,
    Pin,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    CategoryManagerDialog,
    type CmsCategoryItem,
} from '@/components/cms/category-manager-dialog';
import {
    CurrentFileInfo,
    CurrentImagePreview,
} from '@/components/cms/current-asset-preview';
import { convertImageToWebp } from '@/lib/image-upload';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDate } from '@/lib/format';
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type CmsAnnouncement = {
    id: number;
    title: string;
    category: string;
    priority: 'normal' | 'important';
    isPinned: boolean;
    publishedAt: string;
    validUntil: string;
    summary: string;
    content: string;
    issuer: string;
    attachmentName: string | null;
    attachmentSize: string | null;
    attachmentUrl: string | null;
    thumbnail: string | null;
    isActive: boolean;
};

type Props = {
    announcements: CmsAnnouncement[];
    categories: string[];
    categoryItems: CmsCategoryItem[];
};

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const textareaClass =
    'flex min-h-[96px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function AnnouncementsCmsPage({
    announcements,
    categories,
    categoryItems,
}: Props) {
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<CmsAnnouncement | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [deleteTarget, setDeleteTarget] = useState<CmsAnnouncement | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const [formState, setFormState] = useState({
        title: '',
        category: categories[0] ?? 'Akademik',
        priority: 'normal' as 'normal' | 'important',
        is_pinned: false,
        published_at: '',
        valid_until: '',
        content: '',
        issuer: 'Dekanat FST',
        is_active: true,
        thumbnail_file: null as File | null,
        attachment_file: null as File | null,
        remove_attachment: false,
    });

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return announcements;
        return announcements.filter(
            (item) =>
                item.title.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q) ||
                item.issuer.toLowerCase().includes(q),
        );
    }, [announcements, search]);

    const openCreate = () => {
        setEditing(null);
        setErrors({});
        setFormState({
            title: '',
            category: categories[0] ?? 'Akademik',
            priority: 'normal',
            is_pinned: false,
            published_at: '',
            valid_until: '',
            content: '',
            issuer: 'Dekanat FST',
            is_active: true,
            thumbnail_file: null,
            attachment_file: null,
            remove_attachment: false,
        });
        setModalOpen(true);
    };

    const openEdit = (item: CmsAnnouncement) => {
        setEditing(item);
        setErrors({});
        setFormState({
            title: item.title,
            category: item.category,
            priority: item.priority,
            is_pinned: item.isPinned,
            published_at: item.publishedAt,
            valid_until: item.validUntil,
            content: item.content,
            issuer: item.issuer,
            is_active: item.isActive,
            thumbnail_file: null,
            attachment_file: null,
            remove_attachment: false,
        });
        setModalOpen(true);
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});

        const data = new FormData();
        data.append('title', formState.title);
        data.append('category', formState.category);
        data.append('priority', formState.priority);
        data.append('is_pinned', formState.is_pinned ? '1' : '0');
        if (formState.published_at) {
            data.append('published_at', formState.published_at);
        }
        if (formState.valid_until) {
            data.append('valid_until', formState.valid_until);
        }
        data.append('content', formState.content);
        data.append('issuer', formState.issuer);
        data.append('is_active', formState.is_active ? '1' : '0');
        if (formState.thumbnail_file) {
            data.append('thumbnail_file', formState.thumbnail_file);
        }
        if (formState.attachment_file) {
            data.append('attachment_file', formState.attachment_file);
        }
        if (formState.remove_attachment) {
            data.append('remove_attachment', '1');
        }

        const url = editing ? `/pengumuman/${editing.id}` : '/pengumuman';
        if (editing) {
            data.append('_method', 'put');
        }

        router.post(url, data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => setErrors(err),
            onSuccess: () => setModalOpen(false),
            onFinish: () => setSubmitting(false),
        });
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/pengumuman/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Pengumuman" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Pengumuman
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Kelola pengumuman resmi fakultas, prioritas, pin, dan
                            lampiran surat edaran
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <CategoryManagerDialog
                            group="pengumuman"
                            groupLabel="Pengumuman"
                            categories={categoryItems}
                        />
                        <Button onClick={openCreate} className="w-fit gap-1.5">
                            <Plus className="size-4" />
                            Tambah Pengumuman
                        </Button>
                    </div>
                </div>

                <div className="relative max-w-md">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari judul, kategori, atau penerbit..."
                        className="pl-9"
                    />
                </div>

                <div className="cms-surface overflow-x-auto rounded-xl">
                    <table className="w-full min-w-[740px] text-left text-sm">
                        <thead className="text-xs font-bold tracking-wider uppercase">
                            <tr>
                                <th className="px-4 py-3">Pengumuman</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3">Lampiran</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-10 text-center text-muted-foreground"
                                    >
                                        Belum ada data pengumuman.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="transition-colors"
                                    >
                                        <td className="max-w-md px-4 py-3">
                                            <div className="flex items-start gap-3">
                                                {item.thumbnail && (
                                                    <img
                                                        src={item.thumbnail}
                                                        alt={item.title}
                                                        className="size-11 shrink-0 rounded-lg border border-border object-cover"
                                                    />
                                                )}
                                                <div className="min-w-0">
                                                    <p className="text-[15px] leading-snug font-semibold text-foreground">
                                                        {item.title}
                                                    </p>
                                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                                        {item.issuer}
                                                        {item.publishedAt
                                                            ? ` · ${formatDate(item.publishedAt, 'id')}`
                                                            : ''}
                                                    </p>
                                                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                                                {item.isPinned && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="gap-1 bg-primary-soft text-[11px] font-medium text-primary"
                                                    >
                                                        <Pin className="size-3" />
                                                        Disematkan
                                                    </Badge>
                                                )}
                                                {item.priority ===
                                                    'important' && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="bg-amber-100 text-[11px] font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                                                    >
                                                        Penting
                                                    </Badge>
                                                )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {item.category}
                                        </td>
                                        <td className="px-4 py-3">
                                            {item.attachmentUrl ? (
                                                <a
                                                    href={item.attachmentUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                                >
                                                    <FileText className="size-3.5" />
                                                    {item.attachmentSize ||
                                                        'Berkas'}
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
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
                                                    : 'Disembunyikan'}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1.5">
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        openEdit(item)
                                                    }
                                                    aria-label={`Ubah ${item.title}`}
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        setDeleteTarget(item)
                                                    }
                                                    aria-label={`Hapus ${item.title}`}
                                                    className="text-destructive hover:text-destructive"
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editing
                                ? 'Ubah Pengumuman'
                                : 'Tambah Pengumuman'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="ann-title">Judul Pengumuman</Label>
                            <Input
                                id="ann-title"
                                value={formState.title}
                                onChange={(e) =>
                                    setFormState((p) => ({
                                        ...p,
                                        title: e.target.value,
                                    }))
                                }
                                required
                            />
                            <InputError message={errors.title} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-1.5">
                                <Label htmlFor="ann-cat">Kategori</Label>
                                <select
                                    id="ann-cat"
                                    value={formState.category}
                                    onChange={(e) =>
                                        setFormState((p) => ({
                                            ...p,
                                            category: e.target.value,
                                        }))
                                    }
                                    className={selectClass}
                                >
                                    {formState.category &&
                                        !categories.includes(
                                            formState.category,
                                        ) && (
                                            <option value={formState.category}>
                                                {formState.category}
                                            </option>
                                        )}
                                    {categories.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="ann-prio">Prioritas</Label>
                                <select
                                    id="ann-prio"
                                    value={formState.priority}
                                    onChange={(e) =>
                                        setFormState((p) => ({
                                            ...p,
                                            priority: e.target.value as
                                                | 'normal'
                                                | 'important',
                                        }))
                                    }
                                    className={selectClass}
                                >
                                    <option value="normal">Biasa</option>
                                    <option value="important">Penting</option>
                                </select>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="ann-issuer">Penerbit</Label>
                                <Input
                                    id="ann-issuer"
                                    value={formState.issuer}
                                    onChange={(e) =>
                                        setFormState((p) => ({
                                            ...p,
                                            issuer: e.target.value,
                                        }))
                                    }
                                    required
                                />
                                <InputError message={errors.issuer} />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="ann-pub">
                                    Tanggal Terbit (opsional)
                                </Label>
                                <Input
                                    id="ann-pub"
                                    type="datetime-local"
                                    value={formState.published_at}
                                    onChange={(e) =>
                                        setFormState((p) => ({
                                            ...p,
                                            published_at: e.target.value,
                                        }))
                                    }
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="ann-valid">
                                    Berlaku Hingga (opsional)
                                </Label>
                                <Input
                                    id="ann-valid"
                                    type="datetime-local"
                                    value={formState.valid_until}
                                    onChange={(e) =>
                                        setFormState((p) => ({
                                            ...p,
                                            valid_until: e.target.value,
                                        }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="ann-thumb">
                                Gambar Thumbnail (wajib · JPG/PNG/WebP, maks. 5 MB)
                            </Label>
                            <Input
                                id="ann-thumb"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                required={!editing?.thumbnail}
                                onChange={async (e) => {
                                    const file = await convertImageToWebp(
                                        e.target.files?.[0] ?? null,
                                        1200,
                                    );
                                    setFormState((p) => ({
                                        ...p,
                                        thumbnail_file: file,
                                    }));
                                }}
                            />
                            <InputError message={errors.thumbnail_file} />
                            <CurrentImagePreview
                                imageUrl={editing?.thumbnail}
                                pendingFile={formState.thumbnail_file}
                                alt={formState.title || 'Thumbnail pengumuman'}
                                label="Thumbnail tersimpan"
                            />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="ann-content">
                                Isi Lengkap Pengumuman
                            </Label>
                            <textarea
                                id="ann-content"
                                value={formState.content}
                                onChange={(e) =>
                                    setFormState((p) => ({
                                        ...p,
                                        content: e.target.value,
                                    }))
                                }
                                required
                                className={`${textareaClass} min-h-[140px]`}
                            />
                            <InputError message={errors.content} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="ann-file">
                                Unggah Lampiran Surat (PDF/DOCX/Gambar, opsional)
                            </Label>
                            <Input
                                id="ann-file"
                                type="file"
                                accept=".pdf,.doc,.docx,image/jpeg,image/png"
                                onChange={(e) =>
                                    setFormState((p) => ({
                                        ...p,
                                        attachment_file:
                                            e.target.files?.[0] ?? null,
                                        remove_attachment: false,
                                    }))
                                }
                            />
                            <InputError message={errors.attachment_file} />
                            <CurrentFileInfo
                                fileUrl={editing?.attachmentUrl}
                                fileName={editing?.attachmentName}
                                fileSize={editing?.attachmentSize}
                                pendingFile={formState.attachment_file}
                                label="Lampiran tersimpan"
                                removeId="ann-rm-file"
                                removeChecked={formState.remove_attachment}
                                removeLabel="Hapus lampiran saat ini"
                                onRemoveChange={(checked) =>
                                    setFormState((p) => ({
                                        ...p,
                                        remove_attachment: checked,
                                    }))
                                }
                            />
                        </div>

                        <div className="flex flex-wrap gap-5">
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="ann-pinned"
                                    checked={formState.is_pinned}
                                    onCheckedChange={(checked) =>
                                        setFormState((p) => ({
                                            ...p,
                                            is_pinned: checked === true,
                                        }))
                                    }
                                />
                                <Label
                                    htmlFor="ann-pinned"
                                    className="font-normal"
                                >
                                    Sematkan di urutan teratas
                                </Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="ann-active"
                                    checked={formState.is_active}
                                    onCheckedChange={(checked) =>
                                        setFormState((p) => ({
                                            ...p,
                                            is_active: checked === true,
                                        }))
                                    }
                                />
                                <Label
                                    htmlFor="ann-active"
                                    className="font-normal"
                                >
                                    Tampilkan di halaman publik
                                </Label>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setModalOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {editing ? 'Simpan Perubahan' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
            >
                <DialogContent className="cms-surface sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Pengumuman</DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus pengumuman{' '}
                            <strong>{deleteTarget?.title}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setDeleteTarget(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={deleting}
                            onClick={confirmDelete}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

AnnouncementsCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Pengumuman', href: '/cms/pengumuman' },
    ],
};
