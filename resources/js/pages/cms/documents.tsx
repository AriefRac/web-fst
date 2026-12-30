import { Head, router } from '@inertiajs/react';
import {
    ExternalLink,
    FileCheck2,
    Pencil,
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
    AssetSourceSwitch,
    CurrentFileInfo,
    type AssetSourceMode,
} from '@/components/cms/current-asset-preview';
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
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type CmsDocument = {
    id: number;
    title: string;
    category: string;
    fileType: string;
    fileSize: string;
    fileName: string | null;
    uploadedFileUrl: string | null;
    fileUrl: string | null;
    externalUrl: string;
    downloadCount: number;
    description: string;
    publishedAt: string;
    isActive: boolean;
};

type Props = {
    documents: CmsDocument[];
    categories: string[];
    categoryItems: CmsCategoryItem[];
    fileTypes: string[];
};

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const textareaClass =
    'flex min-h-[84px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function DocumentsCmsPage({
    documents,
    categories,
    categoryItems,
    fileTypes,
}: Props) {
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<CmsDocument | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [deleteTarget, setDeleteTarget] = useState<CmsDocument | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [sourceMode, setSourceMode] = useState<AssetSourceMode>('upload');

    const [formState, setFormState] = useState({
        title: '',
        category: categories[0] ?? 'Formulir',
        file_type: fileTypes[0] ?? 'PDF',
        file_size: '',
        external_url: '',
        description: '',
        published_at: '',
        is_active: true,
        document_file: null as File | null,
        remove_file: false,
    });

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return documents;
        return documents.filter(
            (doc) =>
                doc.title.toLowerCase().includes(q) ||
                doc.category.toLowerCase().includes(q),
        );
    }, [documents, search]);

    const openCreate = () => {
        setEditing(null);
        setErrors({});
        setSourceMode('upload');
        setFormState({
            title: '',
            category: categories[0] ?? 'Formulir',
            file_type: fileTypes[0] ?? 'PDF',
            file_size: '',
            external_url: '',
            description: '',
            published_at: '',
            is_active: true,
            document_file: null,
            remove_file: false,
        });
        setModalOpen(true);
    };

    const openEdit = (doc: CmsDocument) => {
        setEditing(doc);
        setErrors({});
        setSourceMode(
            doc.externalUrl && !doc.uploadedFileUrl ? 'url' : 'upload',
        );
        setFormState({
            title: doc.title,
            category: doc.category,
            file_type: doc.fileType,
            file_size: doc.fileSize === '—' ? '' : doc.fileSize,
            external_url: doc.externalUrl,
            description: doc.description,
            published_at: doc.publishedAt,
            is_active: doc.isActive,
            document_file: null,
            remove_file: false,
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
        if (sourceMode === 'upload') {
            data.append('file_type', formState.file_type);
        }
        if (formState.file_size.trim()) {
            data.append('file_size', formState.file_size.trim());
        }
        data.append('description', formState.description);
        if (formState.published_at) {
            data.append('published_at', formState.published_at);
        }
        data.append('is_active', formState.is_active ? '1' : '0');
        if (sourceMode === 'upload') {
            if (formState.document_file) {
                data.append('document_file', formState.document_file);
            }
            if (formState.remove_file) {
                data.append('remove_file', '1');
            }
        } else {
            data.append('external_url', formState.external_url.trim());
            if (editing?.uploadedFileUrl) {
                data.append('remove_file', '1');
            }
        }

        const url = editing ? `/dokumen/${editing.id}` : '/dokumen';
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
        router.delete(`/dokumen/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Dokumen" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Dokumen Unduhan
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Kelola formulir, pedoman, SK, dan berkas resmi yang
                            dapat diunduh pengunjung
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <CategoryManagerDialog
                            group="dokumen"
                            groupLabel="Dokumen"
                            categories={categoryItems}
                        />
                        <Button onClick={openCreate} className="w-fit gap-1.5">
                            <Plus className="size-4" />
                            Tambah Dokumen
                        </Button>
                    </div>
                </div>

                <div className="relative max-w-md">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari judul atau kategori dokumen..."
                        className="pl-9"
                    />
                </div>

                <div className="cms-surface overflow-x-auto rounded-xl">
                    <table className="w-full min-w-[740px] text-left text-sm">
                        <thead className="text-xs font-bold tracking-wider uppercase">
                            <tr>
                                <th className="px-4 py-3">Dokumen</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3">Berkas</th>
                                <th className="px-4 py-3">Unduhan</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-10 text-center text-muted-foreground"
                                    >
                                        Belum ada data dokumen.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((doc) => (
                                    <tr
                                        key={doc.id}
                                        className="transition-colors"
                                    >
                                        <td className="max-w-md px-4 py-3">
                                            <p className="text-[15px] leading-snug font-semibold text-foreground">
                                                {doc.title}
                                            </p>
                                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                                {doc.description || '—'}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {doc.category}
                                        </td>
                                        <td className="px-4 py-3">
                                            {doc.uploadedFileUrl ? (
                                                <a
                                                    href={doc.uploadedFileUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                                >
                                                    <FileCheck2 className="size-3.5" />
                                                    {doc.fileType} ({doc.fileSize}
                                                    )
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            ) : doc.externalUrl ? (
                                                <a
                                                    href={doc.externalUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                                >
                                                    Buka Tautan
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">
                                                    Belum ada berkas
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground tabular-nums">
                                            {doc.downloadCount}×
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge
                                                variant="secondary"
                                                className={
                                                    doc.isActive
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                        : 'bg-muted text-muted-foreground'
                                                }
                                            >
                                                {doc.isActive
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
                                                        openEdit(doc)
                                                    }
                                                    aria-label={`Ubah ${doc.title}`}
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        setDeleteTarget(doc)
                                                    }
                                                    aria-label={`Hapus ${doc.title}`}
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
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editing ? 'Ubah Dokumen' : 'Tambah Dokumen'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="doc-title">Nama Dokumen</Label>
                            <Input
                                id="doc-title"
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

                        <div
                            className={`grid gap-4 ${sourceMode === 'upload' ? 'sm:grid-cols-2' : ''}`}
                        >
                            <div className="grid gap-1.5">
                                <Label htmlFor="doc-cat">Kategori</Label>
                                <select
                                    id="doc-cat"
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
                            {sourceMode === 'upload' && (
                                <div className="grid gap-1.5">
                                    <Label htmlFor="doc-type">
                                        Format Berkas
                                    </Label>
                                    <select
                                        id="doc-type"
                                        value={
                                            formState.file_type === 'LINK'
                                                ? (fileTypes[0] ?? 'PDF')
                                                : formState.file_type
                                        }
                                        onChange={(e) =>
                                            setFormState((p) => ({
                                                ...p,
                                                file_type: e.target.value,
                                            }))
                                        }
                                        className={selectClass}
                                    >
                                        {fileTypes
                                            .filter((ft) => ft !== 'LINK')
                                            .map((ft) => (
                                                <option key={ft} value={ft}>
                                                    {ft}
                                                </option>
                                            ))}
                                    </select>
                                </div>
                            )}
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="doc-desc">Keterangan</Label>
                            <textarea
                                id="doc-desc"
                                value={formState.description}
                                onChange={(e) =>
                                    setFormState((p) => ({
                                        ...p,
                                        description: e.target.value,
                                    }))
                                }
                                className={textareaClass}
                            />
                            <InputError message={errors.description} />
                        </div>

                        <div className="grid gap-2">
                            <Label>Sumber Berkas Dokumen</Label>
                            <AssetSourceSwitch
                                mode={sourceMode}
                                onChange={(nextMode) => {
                                    setSourceMode(nextMode);
                                    if (nextMode === 'url') {
                                        setFormState((p) => ({
                                            ...p,
                                            document_file: null,
                                        }));
                                    }
                                }}
                                uploadLabel="Unggah Berkas"
                                urlLabel="Tautan Google Drive / URL"
                            />
                            {sourceMode === 'upload' ? (
                                <div className="grid gap-1.5">
                                    <Input
                                        id="doc-file"
                                        type="file"
                                        accept=".pdf,.doc,.docx,.xls,.xlsx"
                                        onChange={(e) =>
                                            setFormState((p) => ({
                                                ...p,
                                                document_file:
                                                    e.target.files?.[0] ?? null,
                                                remove_file: false,
                                            }))
                                        }
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Format PDF, DOCX, atau XLSX (maks. 15
                                        MB).
                                    </p>
                                    <CurrentFileInfo
                                        fileUrl={editing?.uploadedFileUrl}
                                        fileName={editing?.fileName}
                                        fileSize={editing?.fileSize}
                                        pendingFile={formState.document_file}
                                        removeId="doc-rm-file"
                                        removeChecked={formState.remove_file}
                                        onRemoveChange={(checked) =>
                                            setFormState((p) => ({
                                                ...p,
                                                remove_file: checked,
                                            }))
                                        }
                                    />
                                    <InputError
                                        message={errors.document_file}
                                    />
                                </div>
                            ) : (
                                <div className="grid gap-1.5">
                                    <Input
                                        id="doc-url"
                                        type="url"
                                        value={formState.external_url}
                                        onChange={(e) =>
                                            setFormState((p) => ({
                                                ...p,
                                                external_url: e.target.value,
                                            }))
                                        }
                                        placeholder="https://drive.google.com/..."
                                    />
                                    <InputError message={errors.external_url} />
                                </div>
                            )}
                        </div>

                        <div className="grid gap-1.5 sm:max-w-[220px]">
                            <Label htmlFor="doc-date">Tanggal Dokumen</Label>
                            <Input
                                id="doc-date"
                                type="date"
                                value={formState.published_at}
                                onChange={(e) =>
                                    setFormState((p) => ({
                                        ...p,
                                        published_at: e.target.value,
                                    }))
                                }
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="doc-active"
                                checked={formState.is_active}
                                onCheckedChange={(checked) =>
                                    setFormState((p) => ({
                                        ...p,
                                        is_active: checked === true,
                                    }))
                                }
                            />
                            <Label
                                htmlFor="doc-active"
                                className="font-normal"
                            >
                                Tampilkan di halaman publik
                            </Label>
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
                        <DialogTitle>Hapus Dokumen</DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus dokumen{' '}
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

DocumentsCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Dokumen', href: '/cms/dokumen' },
    ],
};
