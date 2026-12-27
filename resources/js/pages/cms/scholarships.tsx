import { Head, router } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

type CmsScholarship = {
    id: number;
    title: string;
    provider: string;
    shortDescription: string;
    posterPath: string;
    posterUrl: string;
    registrationStart: string;
    registrationEnd: string;
    registrationUrl: string;
    statusOverride: string;
    resolvedStatus: string;
};

type ScholarshipPageProps = {
    scholarships: CmsScholarship[];
    statusOptions: string[];
};

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const textareaClass =
    'flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

function statusBadgeClass(status: string): string {
    switch (status) {
        case 'Dibuka':
            return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
        case 'Segera Dibuka':
            return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
        default:
            return 'bg-muted text-muted-foreground';
    }
}

export default function ScholarshipsCmsPage({
    scholarships,
    statusOptions,
}: ScholarshipPageProps) {
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<CmsScholarship | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const [deleteTarget, setDeleteTarget] = useState<CmsScholarship | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const [formState, setFormState] = useState({
        title: '',
        provider: '',
        short_description: '',
        poster_path: '',
        poster_file: null as File | null,
        registration_start: '',
        registration_end: '',
        registration_url: '',
        status_override: '',
    });

    const filteredItems = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return scholarships;
        return scholarships.filter(
            (item) =>
                item.title.toLowerCase().includes(q) ||
                item.provider.toLowerCase().includes(q),
        );
    }, [scholarships, search]);

    const openCreate = () => {
        setEditingItem(null);
        setFormErrors({});
        setFormState({
            title: '',
            provider: '',
            short_description: '',
            poster_path: '',
            poster_file: null,
            registration_start: '',
            registration_end: '',
            registration_url: '',
            status_override: '',
        });
        setModalOpen(true);
    };

    const openEdit = (item: CmsScholarship) => {
        setEditingItem(item);
        setFormErrors({});
        setFormState({
            title: item.title,
            provider: item.provider,
            short_description: item.shortDescription,
            poster_path: item.posterPath,
            poster_file: null,
            registration_start: item.registrationStart,
            registration_end: item.registrationEnd,
            registration_url: item.registrationUrl,
            status_override: item.statusOverride,
        });
        setModalOpen(true);
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setFormErrors({});

        const data = new FormData();
        data.append('title', formState.title);
        data.append('provider', formState.provider);
        data.append('short_description', formState.short_description);
        data.append('registration_start', formState.registration_start);
        data.append('registration_end', formState.registration_end);
        data.append('registration_url', formState.registration_url);
        if (formState.status_override) {
            data.append('status_override', formState.status_override);
        }
        if (formState.poster_file) {
            data.append('poster_file', formState.poster_file);
        } else if (formState.poster_path.trim() !== '') {
            data.append('poster_path', formState.poster_path.trim());
        }

        if (editingItem) {
            data.append('_method', 'put');
            router.post(`/beasiswa/${editingItem.id}`, data, {
                forceFormData: true,
                preserveScroll: true,
                onError: (errors) => setFormErrors(errors),
                onSuccess: () => setModalOpen(false),
                onFinish: () => setSubmitting(false),
            });
        } else {
            router.post('/beasiswa', data, {
                forceFormData: true,
                preserveScroll: true,
                onError: (errors) => setFormErrors(errors),
                onSuccess: () => setModalOpen(false),
                onFinish: () => setSubmitting(false),
            });
        }
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/beasiswa/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Beasiswa" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Beasiswa
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Kelola informasi dan pamflet program beasiswa
                        </p>
                    </div>
                    <Button onClick={openCreate} className="w-fit gap-1.5">
                        <Plus className="size-4" />
                        Tambah Beasiswa
                    </Button>
                </div>

                <div className="relative max-w-md">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama beasiswa atau penyelenggara..."
                        className="pl-9"
                    />
                </div>

                <div className="cms-surface overflow-x-auto rounded-xl">
                    <table className="w-full min-w-[740px] text-left text-sm">
                        <thead className="text-xs font-bold tracking-wider uppercase">
                            <tr>
                                <th className="px-4 py-3">Program Beasiswa</th>
                                <th className="px-4 py-3">Periode</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filteredItems.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-4 py-10 text-center text-muted-foreground"
                                    >
                                        Belum ada informasi beasiswa.
                                    </td>
                                </tr>
                            ) : (
                                filteredItems.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="transition-colors"
                                    >
                                        <td className="max-w-md px-4 py-3">
                                            <div className="flex items-start gap-3">
                                                {item.posterUrl && (
                                                    <img
                                                        src={item.posterUrl}
                                                        alt=""
                                                        className="h-12 w-12 shrink-0 rounded-md object-cover"
                                                    />
                                                )}
                                                <div className="min-w-0">
                                                    <p className="truncate text-[15px] font-semibold leading-snug text-foreground">
                                                        {item.title}
                                                    </p>
                                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                                        {item.provider || '—'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                            {formatDate(
                                                item.registrationStart,
                                                'id',
                                            )}{' '}
                                            –{' '}
                                            {formatDate(
                                                item.registrationEnd,
                                                'id',
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge
                                                variant="secondary"
                                                className={`text-xs font-medium ${statusBadgeClass(item.resolvedStatus)}`}
                                            >
                                                {item.resolvedStatus}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1.5">
                                                <Button
                                                    asChild
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label="Buka tautan pendaftaran"
                                                >
                                                    <a
                                                        href={
                                                            item.registrationUrl
                                                        }
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        <ExternalLink className="size-4" />
                                                    </a>
                                                </Button>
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

            {/* Modal Tambah / Ubah Beasiswa */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingItem ? 'Ubah Beasiswa' : 'Tambah Beasiswa'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="sch-title">Nama Beasiswa</Label>
                                <Input
                                    id="sch-title"
                                    value={formState.title}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            title: e.target.value,
                                        }))
                                    }
                                    required
                                />
                                <InputError message={formErrors.title} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="sch-provider">
                                    Penyelenggara (opsional)
                                </Label>
                                <Input
                                    id="sch-provider"
                                    value={formState.provider}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            provider: e.target.value,
                                        }))
                                    }
                                />
                                <InputError message={formErrors.provider} />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="sch-desc">Keterangan Singkat</Label>
                            <textarea
                                id="sch-desc"
                                value={formState.short_description}
                                onChange={(e) =>
                                    setFormState((prev) => ({
                                        ...prev,
                                        short_description: e.target.value,
                                    }))
                                }
                                required
                                className={textareaClass}
                            />
                            <InputError
                                message={formErrors.short_description}
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="sch-start">Tanggal Buka</Label>
                                <Input
                                    id="sch-start"
                                    type="date"
                                    value={formState.registration_start}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            registration_start: e.target.value,
                                        }))
                                    }
                                    required
                                />
                                <InputError
                                    message={formErrors.registration_start}
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="sch-end">Tanggal Tutup</Label>
                                <Input
                                    id="sch-end"
                                    type="date"
                                    value={formState.registration_end}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            registration_end: e.target.value,
                                        }))
                                    }
                                    required
                                />
                                <InputError
                                    message={formErrors.registration_end}
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="sch-url">
                                    Tautan Pendaftaran
                                </Label>
                                <Input
                                    id="sch-url"
                                    type="url"
                                    value={formState.registration_url}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            registration_url: e.target.value,
                                        }))
                                    }
                                    required
                                    placeholder="https://..."
                                />
                                <InputError
                                    message={formErrors.registration_url}
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="sch-status">Status</Label>
                                <select
                                    id="sch-status"
                                    value={formState.status_override}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            status_override: e.target.value,
                                        }))
                                    }
                                    className={selectClass}
                                >
                                    <option value="">
                                        Otomatis dari tanggal
                                    </option>
                                    {statusOptions.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="sch-poster-file">
                                    Unggah Pamflet
                                </Label>
                                <Input
                                    id="sch-poster-file"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            poster_file:
                                                e.target.files?.[0] ?? null,
                                        }))
                                    }
                                />
                                <InputError message={formErrors.poster_file} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="sch-poster-path">
                                    Atau Tautan Pamflet
                                </Label>
                                <Input
                                    id="sch-poster-path"
                                    value={formState.poster_path}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            poster_path: e.target.value,
                                        }))
                                    }
                                    placeholder="https://..."
                                />
                                <InputError message={formErrors.poster_path} />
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
                                {editingItem ? 'Simpan Perubahan' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Hapus */}
            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
            >
                <DialogContent className="cms-surface sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Beasiswa</DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus{' '}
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

ScholarshipsCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Beasiswa', href: '/cms/beasiswa' },
    ],
};
