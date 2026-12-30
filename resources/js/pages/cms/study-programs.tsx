import { Head, router } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
    AssetSourceSwitch,
    CurrentImagePreview,
    initialAssetSourceMode,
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
import { getStudyProgramCoverImage } from '@/data/prodi-illustrations';
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type CmsStudyProgram = {
    id: number;
    name: string;
    slug: string;
    degree: string;
    accreditation: string;
    description: string;
    coverImage: string;
    logo: string;
    href: string;
    sortOrder: number;
    isActive: boolean;
    adminCount?: number;
    researchCount?: number;
};

const textareaClass =
    'flex min-h-[96px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function StudyProgramsCmsPage({
    programs,
    isSuperAdmin,
}: {
    programs: CmsStudyProgram[];
    isSuperAdmin: boolean;
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<CmsStudyProgram | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<CmsStudyProgram | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [coverMode, setCoverMode] = useState<AssetSourceMode>('upload');

    const [formState, setFormState] = useState({
        name: '',
        degree: 'S1',
        accreditation: '',
        description: '',
        href: '',
        cover_image: '',
        cover_file: null as File | null,
        is_active: true,
    });

    const openCreate = () => {
        setEditing(null);
        setErrors({});
        setCoverMode('upload');
        setFormState({
            name: '',
            degree: 'S1',
            accreditation: '',
            description: '',
            href: 'https://',
            cover_image: '',
            cover_file: null,
            is_active: true,
        });
        setModalOpen(true);
    };

    const openEdit = (program: CmsStudyProgram) => {
        setEditing(program);
        setErrors({});
        const initialMode = initialAssetSourceMode(program.coverImage);
        setCoverMode(initialMode);
        setFormState({
            name: program.name,
            degree: program.degree,
            accreditation: program.accreditation,
            description: program.description,
            href: program.href,
            cover_image: initialMode === 'url' ? program.coverImage : '',
            cover_file: null,
            is_active: program.isActive,
        });
        setModalOpen(true);
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});

        const data = new FormData();
        data.append('description', formState.description);
        data.append('href', formState.href);

        if (coverMode === 'upload') {
            if (formState.cover_file) {
                data.append('cover_file', formState.cover_file);
            }
        } else {
            data.append('cover_image', formState.cover_image.trim());
        }

        if (isSuperAdmin) {
            data.append('name', formState.name);
            data.append('degree', formState.degree);
            data.append('accreditation', formState.accreditation);
            data.append('is_active', formState.is_active ? '1' : '0');
        }

        if (editing) {
            data.append('_method', 'put');
            router.post(`/program-studi/${editing.id}`, data, {
                forceFormData: true,
                preserveScroll: true,
                onError: (err) => setErrors(err),
                onSuccess: () => setModalOpen(false),
                onFinish: () => setSubmitting(false),
            });
        } else {
            router.post('/program-studi', data, {
                forceFormData: true,
                preserveScroll: true,
                onError: (err) => setErrors(err),
                onSuccess: () => setModalOpen(false),
                onFinish: () => setSubmitting(false),
            });
        }
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/program-studi/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Program Studi" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            {isSuperAdmin
                                ? 'Program Studi'
                                : 'Kartu Program Studi'}
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {isSuperAdmin
                                ? 'Kelola kartu program studi, gambar sampul, dan tautan website prodi'
                                : 'Perbarui keterangan singkat, gambar sampul, dan tautan website program studi Anda'}
                        </p>
                    </div>
                    {isSuperAdmin && (
                        <Button
                            type="button"
                            onClick={openCreate}
                            className="w-fit gap-1.5"
                        >
                            <Plus className="size-4" />
                            Tambah Program Studi
                        </Button>
                    )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {programs.map((program) => (
                        <article
                            key={program.id}
                            className="cms-surface flex flex-col overflow-hidden rounded-xl"
                        >
                            <div className="relative aspect-[16/9] bg-muted">
                                <img
                                    src={getStudyProgramCoverImage(
                                        program.coverImage || undefined,
                                        program.slug,
                                    )}
                                    alt={program.name}
                                    className="size-full object-cover"
                                />
                                <div className="absolute top-3 left-3 flex gap-1.5">
                                    <Badge className="bg-surface-purple text-white">
                                        {program.degree}
                                    </Badge>
                                    {program.accreditation && (
                                        <Badge
                                            variant="secondary"
                                            className="bg-white/95 text-neutral-900"
                                        >
                                            {program.accreditation}
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-1 flex-col gap-3 p-4">
                                <div>
                                    <h2 className="text-lg font-bold leading-snug text-foreground">
                                        {program.name}
                                    </h2>
                                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                        {program.description ||
                                            'Belum ada keterangan singkat.'}
                                    </p>
                                </div>

                                <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
                                    <a
                                        href={program.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-w-0 items-center gap-1 truncate text-xs font-medium text-primary hover:underline"
                                    >
                                        <span className="truncate">
                                            Website Prodi
                                        </span>
                                        <ExternalLink className="size-3 shrink-0" />
                                    </a>
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="shrink-0 gap-1.5"
                                            onClick={() => openEdit(program)}
                                        >
                                            <Pencil className="size-3.5" />
                                            Ubah
                                        </Button>
                                        {isSuperAdmin && (
                                            <Button
                                                type="button"
                                                size="icon"
                                                variant="ghost"
                                                title="Hapus Program Studi"
                                                className="size-8 shrink-0 text-destructive hover:text-destructive"
                                                onClick={() =>
                                                    setDeleteTarget(program)
                                                }
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editing
                                ? `Ubah ${editing.name}`
                                : 'Tambah Program Studi'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4">
                        {isSuperAdmin && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="sp-name">
                                        Nama Program Studi
                                    </Label>
                                    <Input
                                        id="sp-name"
                                        value={formState.name}
                                        onChange={(e) =>
                                            setFormState((prev) => ({
                                                ...prev,
                                                name: e.target.value,
                                            }))
                                        }
                                        required
                                    />
                                    <InputError message={errors.name} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="sp-acc">Akreditasi</Label>
                                    <Input
                                        id="sp-acc"
                                        value={formState.accreditation}
                                        onChange={(e) =>
                                            setFormState((prev) => ({
                                                ...prev,
                                                accreditation: e.target.value,
                                            }))
                                        }
                                    />
                                    <InputError
                                        message={errors.accreditation}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="grid gap-1.5">
                            <Label htmlFor="sp-desc">Keterangan Singkat</Label>
                            <textarea
                                id="sp-desc"
                                value={formState.description}
                                onChange={(e) =>
                                    setFormState((prev) => ({
                                        ...prev,
                                        description: e.target.value,
                                    }))
                                }
                                className={textareaClass}
                            />
                            <InputError message={errors.description} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="sp-href">
                                Tautan Website Prodi
                            </Label>
                            <Input
                                id="sp-href"
                                type="url"
                                value={formState.href}
                                onChange={(e) =>
                                    setFormState((prev) => ({
                                        ...prev,
                                        href: e.target.value,
                                    }))
                                }
                                required
                                placeholder="https://..."
                            />
                            <InputError message={errors.href} />
                        </div>

                        <div className="grid gap-2">
                            <Label>Gambar Sampul</Label>
                            <AssetSourceSwitch
                                mode={coverMode}
                                onChange={(nextMode) => {
                                    setCoverMode(nextMode);
                                    if (nextMode === 'url') {
                                        setFormState((prev) => ({
                                            ...prev,
                                            cover_file: null,
                                        }));
                                    }
                                }}
                                uploadLabel="Unggah Sampul"
                                urlLabel="Tautan URL"
                            />
                            {coverMode === 'upload' ? (
                                <div className="grid gap-1.5">
                                    <Input
                                        id="sp-cover-file"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={(e) =>
                                            setFormState((prev) => ({
                                                ...prev,
                                                cover_file:
                                                    e.target.files?.[0] ?? null,
                                            }))
                                        }
                                    />
                                    <InputError message={errors.cover_file} />
                                    <CurrentImagePreview
                                        imageUrl={
                                            initialAssetSourceMode(
                                                editing?.coverImage,
                                            ) === 'upload'
                                                ? editing?.coverImage
                                                : null
                                        }
                                        pendingFile={formState.cover_file}
                                        alt={
                                            editing?.name ||
                                            'Sampul program studi'
                                        }
                                        label="Gambar sampul tersimpan"
                                    />
                                </div>
                            ) : (
                                <div className="grid gap-1.5">
                                    <Input
                                        id="sp-cover-url"
                                        value={formState.cover_image}
                                        onChange={(e) =>
                                            setFormState((prev) => ({
                                                ...prev,
                                                cover_image: e.target.value,
                                            }))
                                        }
                                        placeholder="https://... (kosongkan untuk ilustrasi bawaan)"
                                    />
                                    <InputError message={errors.cover_image} />
                                    <CurrentImagePreview
                                        imageUrl={formState.cover_image || null}
                                        alt={
                                            editing?.name ||
                                            'Sampul program studi'
                                        }
                                        label="Pratinjau tautan gambar"
                                    />
                                </div>
                            )}
                        </div>

                        {isSuperAdmin && (
                            <div className="flex items-center gap-2.5">
                                <Checkbox
                                    id="sp-active"
                                    checked={formState.is_active}
                                    onCheckedChange={(checked) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            is_active: checked === true,
                                        }))
                                    }
                                />
                                <Label
                                    htmlFor="sp-active"
                                    className="font-normal"
                                >
                                    Tampilkan di halaman publik
                                </Label>
                            </div>
                        )}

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

            {/* Konfirmasi Hapus Program Studi */}
            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null);
                }}
            >
                <DialogContent className="cms-surface sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Program Studi</DialogTitle>
                        <DialogDescription>
                            {(deleteTarget?.adminCount ?? 0) > 0 ? (
                                <>
                                    Program studi{' '}
                                    <span className="font-semibold text-foreground">
                                        {deleteTarget?.name}
                                    </span>{' '}
                                    tidak dapat dihapus karena masih memiliki{' '}
                                    <span className="font-semibold text-foreground">
                                        {deleteTarget?.adminCount} akun Admin
                                        Prodi
                                    </span>{' '}
                                    terkait. Pindahkan atau hapus akun tersebut
                                    terlebih dahulu melalui menu Manajemen Akun.
                                </>
                            ) : (deleteTarget?.researchCount ?? 0) > 0 ? (
                                <>
                                    Program studi{' '}
                                    <span className="font-semibold text-foreground">
                                        {deleteTarget?.name}
                                    </span>{' '}
                                    tidak dapat dihapus karena masih memiliki
                                    data Jurnal atau Artikel terkait.
                                </>
                            ) : (
                                <>
                                    Yakin ingin menghapus program studi{' '}
                                    <span className="font-semibold text-foreground">
                                        {deleteTarget?.name}
                                    </span>
                                    ?
                                </>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setDeleteTarget(null)}
                            disabled={deleting}
                        >
                            Tutup
                        </Button>
                        {(deleteTarget?.adminCount ?? 0) === 0 &&
                            (deleteTarget?.researchCount ?? 0) === 0 && (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    onClick={confirmDelete}
                                    disabled={deleting}
                                >
                                    Hapus
                                </Button>
                            )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

StudyProgramsCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Program Studi', href: '/cms/program-studi' },
    ],
};
