import { Head, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CurrentImagePreview } from '@/components/cms/current-asset-preview';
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
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type CmsAlumni = {
    id: number;
    name: string;
    photo: string | null;
    graduationYear: string;
    studyProgram: string;
    message: string;
    sortOrder: number;
    isActive: boolean;
};

type Props = {
    testimonials: CmsAlumni[];
    studyPrograms: string[];
};

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const textareaClass =
    'flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function AlumniCmsPage({ testimonials, studyPrograms }: Props) {
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<CmsAlumni | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [deleteTarget, setDeleteTarget] = useState<CmsAlumni | null>(null);
    const [deleting, setDeleting] = useState(false);

    const [formState, setFormState] = useState({
        name: '',
        graduation_year: String(new Date().getFullYear()),
        study_program: studyPrograms[0] ?? 'Informatika',
        message: '',
        sort_order: 0,
        is_active: true,
        photo_file: null as File | null,
        remove_photo: false,
    });

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return testimonials;
        return testimonials.filter(
            (item) =>
                item.name.toLowerCase().includes(q) ||
                item.studyProgram.toLowerCase().includes(q) ||
                item.graduationYear.includes(q),
        );
    }, [search, testimonials]);

    const openCreate = () => {
        setEditing(null);
        setErrors({});
        setFormState({
            name: '',
            graduation_year: String(new Date().getFullYear()),
            study_program: studyPrograms[0] ?? 'Informatika',
            message: '',
            sort_order: testimonials.length + 1,
            is_active: true,
            photo_file: null,
            remove_photo: false,
        });
        setModalOpen(true);
    };

    const openEdit = (item: CmsAlumni) => {
        setEditing(item);
        setErrors({});
        setFormState({
            name: item.name,
            graduation_year: item.graduationYear,
            study_program: item.studyProgram,
            message: item.message,
            sort_order: item.sortOrder,
            is_active: item.isActive,
            photo_file: null,
            remove_photo: false,
        });
        setModalOpen(true);
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});

        const data = new FormData();
        data.append('name', formState.name);
        data.append('graduation_year', formState.graduation_year);
        data.append('study_program', formState.study_program);
        data.append('message', formState.message);
        data.append('sort_order', String(formState.sort_order));
        data.append('is_active', formState.is_active ? '1' : '0');
        if (formState.photo_file) {
            data.append('photo_file', formState.photo_file);
        }
        if (formState.remove_photo) {
            data.append('remove_photo', '1');
        }

        const url = editing ? `/alumni/${editing.id}` : '/alumni';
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
        router.delete(`/alumni/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Alumni" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Alumni
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Kelola profil dan testimoni lulusan per program
                            studi yang tampil di halaman Alumni
                        </p>
                    </div>
                    <Button onClick={openCreate} className="w-fit gap-1.5">
                        <Plus className="size-4" />
                        Tambah Alumni
                    </Button>
                </div>

                <div className="relative max-w-md">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama, prodi, atau tahun lulus..."
                        className="pl-9"
                    />
                </div>

                <div className="cms-surface overflow-x-auto rounded-xl">
                    <table className="w-full min-w-[700px] text-left text-sm">
                        <thead className="text-xs font-bold tracking-wider uppercase">
                            <tr>
                                <th className="px-4 py-3">Alumni</th>
                                <th className="px-4 py-3">Prodi &amp; Lulus</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-4 py-10 text-center text-muted-foreground"
                                    >
                                        Belum ada data alumni.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="transition-colors"
                                    >
                                        <td className="max-w-md px-4 py-3">
                                            <p className="text-[15px] leading-snug font-semibold text-foreground">
                                                {item.name}
                                            </p>
                                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                                &ldquo;{item.message}&rdquo;
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                            <p className="font-medium text-foreground">
                                                {item.studyProgram}
                                            </p>
                                            <p className="text-xs">
                                                Lulusan {item.graduationYear}
                                            </p>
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
                                                    : 'Nonaktif'}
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
                            {editing ? 'Ubah Data Alumni' : 'Tambah Alumni'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="al-name">
                                Nama Lengkap &amp; Gelar
                            </Label>
                            <Input
                                id="al-name"
                                value={formState.name}
                                onChange={(e) =>
                                    setFormState((p) => ({
                                        ...p,
                                        name: e.target.value,
                                    }))
                                }
                                required
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="al-prodi">Program Studi</Label>
                                <select
                                    id="al-prodi"
                                    value={formState.study_program}
                                    onChange={(e) =>
                                        setFormState((p) => ({
                                            ...p,
                                            study_program: e.target.value,
                                        }))
                                    }
                                    className={selectClass}
                                >
                                    {studyPrograms.map((sp) => (
                                        <option key={sp} value={sp}>
                                            {sp}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="al-year">Tahun Lulus</Label>
                                <Input
                                    id="al-year"
                                    value={formState.graduation_year}
                                    onChange={(e) =>
                                        setFormState((p) => ({
                                            ...p,
                                            graduation_year: e.target.value,
                                        }))
                                    }
                                    required
                                    placeholder="2025"
                                />
                                <InputError message={errors.graduation_year} />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="al-msg">
                                Pesan / Testimoni Alumni
                            </Label>
                            <textarea
                                id="al-msg"
                                value={formState.message}
                                onChange={(e) =>
                                    setFormState((p) => ({
                                        ...p,
                                        message: e.target.value,
                                    }))
                                }
                                required
                                className={textareaClass}
                            />
                            <InputError message={errors.message} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="al-photo">
                                Unggah Foto Alumni (opsional, maks. 5 MB)
                            </Label>
                            <Input
                                id="al-photo"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={async (e) => {
                                    const file = await convertImageToWebp(
                                        e.target.files?.[0] ?? null,
                                        800,
                                    );
                                    setFormState((p) => ({
                                        ...p,
                                        photo_file: file,
                                        remove_photo: false,
                                    }));
                                }}
                            />
                            <InputError message={errors.photo_file} />
                            <CurrentImagePreview
                                imageUrl={editing?.photo}
                                pendingFile={formState.photo_file}
                                alt={formState.name || 'Foto alumni'}
                                label="Foto tersimpan saat ini"
                                removeId="al-rm-photo"
                                removeChecked={formState.remove_photo}
                                removeLabel="Hapus foto saat ini"
                                onRemoveChange={(checked) =>
                                    setFormState((p) => ({
                                        ...p,
                                        remove_photo: checked,
                                    }))
                                }
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="al-active"
                                checked={formState.is_active}
                                onCheckedChange={(checked) =>
                                    setFormState((p) => ({
                                        ...p,
                                        is_active: checked === true,
                                    }))
                                }
                            />
                            <Label htmlFor="al-active" className="font-normal">
                                Tampilkan di halaman Alumni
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
                                Simpan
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
                        <DialogTitle>Hapus Data Alumni</DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus data alumni{' '}
                            <strong>{deleteTarget?.name}</strong>?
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

AlumniCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Alumni', href: '/cms/alumni' },
    ],
};
