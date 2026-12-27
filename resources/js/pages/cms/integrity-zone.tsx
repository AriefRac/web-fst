import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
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

type CmsCharter = {
    title: string;
    content: string;
    signatory: string;
    documentUrl: string | null;
    documentPath: string;
};

type CmsPillar = {
    id: number;
    number: string;
    title: string;
    description: string;
    sortOrder: number;
    isActive: boolean;
};

const textareaClass =
    'flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function IntegrityZoneCmsPage({
    charter,
    pillars,
}: {
    charter: CmsCharter | null;
    pillars: CmsPillar[];
}) {
    const [charterSubmitting, setCharterSubmitting] = useState(false);
    const [charterErrors, setCharterErrors] = useState<Record<string, string>>(
        {},
    );
    const [charterState, setCharterState] = useState({
        title: charter?.title ?? 'Maklumat Pelayanan',
        content: charter?.content ?? '',
        signatory:
            charter?.signatory ??
            'Dekan Fakultas Sains dan Teknologi UIN SMH Banten',
        document_file: null as File | null,
        remove_document: false,
    });

    const [pillarModal, setPillarModal] = useState(false);
    const [editingPillar, setEditingPillar] = useState<CmsPillar | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<CmsPillar | null>(null);
    const [deleting, setDeleting] = useState(false);

    const pillarForm = useForm({
        number: '',
        title: '',
        description: '',
        sort_order: 0,
        is_active: true,
    });

    const submitCharter = (e: FormEvent) => {
        e.preventDefault();
        setCharterSubmitting(true);
        setCharterErrors({});

        const data = new FormData();
        data.append('_method', 'put');
        data.append('title', charterState.title);
        data.append('content', charterState.content);
        data.append('signatory', charterState.signatory);
        if (charterState.remove_document) {
            data.append('remove_document', '1');
        } else if (charterState.document_file) {
            data.append('document_file', charterState.document_file);
        }

        router.post('/zona-integritas/maklumat', data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => setCharterErrors(err),
            onSuccess: () =>
                setCharterState((prev) => ({
                    ...prev,
                    document_file: null,
                    remove_document: false,
                })),
            onFinish: () => setCharterSubmitting(false),
        });
    };

    const openCreatePillar = () => {
        setEditingPillar(null);
        pillarForm.clearErrors();
        pillarForm.setData({
            number: String(pillars.length + 1).padStart(2, '0'),
            title: '',
            description: '',
            sort_order: pillars.length + 1,
            is_active: true,
        });
        setPillarModal(true);
    };

    const openEditPillar = (p: CmsPillar) => {
        setEditingPillar(p);
        pillarForm.clearErrors();
        pillarForm.setData({
            number: p.number,
            title: p.title,
            description: p.description,
            sort_order: p.sortOrder,
            is_active: p.isActive,
        });
        setPillarModal(true);
    };

    const submitPillar = (e: FormEvent) => {
        e.preventDefault();
        if (editingPillar) {
            pillarForm.put(`/zona-integritas/pilar/${editingPillar.id}`, {
                preserveScroll: true,
                onSuccess: () => setPillarModal(false),
            });
        } else {
            pillarForm.post('/zona-integritas/pilar', {
                preserveScroll: true,
                onSuccess: () => setPillarModal(false),
            });
        }
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/zona-integritas/pilar/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Zona Integritas" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                        Zona Integritas
                    </h1>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        Kelola Maklumat Pelayanan (termasuk surat Maklumat
                        Dekan) dan daftar Area Perubahan Zona Integritas
                    </p>
                </div>

                {/* Bagian 1: Maklumat Pelayanan */}
                <section className="cms-surface overflow-hidden rounded-xl">
                    <div className="cms-surface-header px-5 py-3.5">
                        <h2 className="text-base font-bold tracking-tight text-foreground md:text-lg">
                            Maklumat Pelayanan
                        </h2>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            Tombol lihat surat Maklumat Dekan di halaman publik
                            otomatis muncul jika berkas gambar/PDF diunggah.
                        </p>
                    </div>

                    <form onSubmit={submitCharter} className="space-y-4 p-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="zi-title">Judul Maklumat</Label>
                                <Input
                                    id="zi-title"
                                    value={charterState.title}
                                    onChange={(e) =>
                                        setCharterState((prev) => ({
                                            ...prev,
                                            title: e.target.value,
                                        }))
                                    }
                                    required
                                />
                                <InputError message={charterErrors.title} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="zi-signatory">
                                    Penandatangan
                                </Label>
                                <Input
                                    id="zi-signatory"
                                    value={charterState.signatory}
                                    onChange={(e) =>
                                        setCharterState((prev) => ({
                                            ...prev,
                                            signatory: e.target.value,
                                        }))
                                    }
                                    required
                                />
                                <InputError message={charterErrors.signatory} />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="zi-content">Isi Maklumat</Label>
                            <textarea
                                id="zi-content"
                                value={charterState.content}
                                onChange={(e) =>
                                    setCharterState((prev) => ({
                                        ...prev,
                                        content: e.target.value,
                                    }))
                                }
                                required
                                className={textareaClass}
                            />
                            <InputError message={charterErrors.content} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="zi-doc">
                                    Unggah Surat Maklumat Dekan (Gambar / PDF)
                                </Label>
                                <Input
                                    id="zi-doc"
                                    type="file"
                                    accept=".pdf,image/jpeg,image/png,image/webp"
                                    onChange={(e) =>
                                        setCharterState((prev) => ({
                                            ...prev,
                                            document_file:
                                                e.target.files?.[0] ?? null,
                                            remove_document: false,
                                        }))
                                    }
                                />
                                <InputError
                                    message={charterErrors.document_file}
                                />
                            </div>

                            <div className="flex flex-col justify-end gap-2">
                                {charter?.documentUrl ? (
                                    <>
                                        <a
                                            href={charter.documentUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                                        >
                                            <FileText className="size-3.5" />
                                            Lihat surat saat ini
                                            <ExternalLink className="size-3" />
                                        </a>
                                        <div className="flex items-center gap-2">
                                            <Checkbox
                                                id="zi-remove-doc"
                                                checked={
                                                    charterState.remove_document
                                                }
                                                onCheckedChange={(checked) =>
                                                    setCharterState((prev) => ({
                                                        ...prev,
                                                        remove_document:
                                                            checked === true,
                                                    }))
                                                }
                                            />
                                            <Label
                                                htmlFor="zi-remove-doc"
                                                className="text-xs font-normal text-muted-foreground"
                                            >
                                                Hapus berkas surat saat ini
                                            </Label>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-xs text-muted-foreground">
                                        Belum ada berkas surat terunggah.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <Button type="submit" disabled={charterSubmitting}>
                                Simpan Maklumat
                            </Button>
                        </div>
                    </form>
                </section>

                {/* Bagian 2: Area Perubahan / Pilar */}
                <section className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="text-base font-bold text-foreground">
                            Area Perubahan Zona Integritas ({pillars.length})
                        </h2>
                        <Button
                            type="button"
                            size="sm"
                            onClick={openCreatePillar}
                            className="gap-1.5"
                        >
                            <Plus className="size-4" />
                            Tambah Area
                        </Button>
                    </div>

                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[680px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">No</th>
                                    <th className="px-4 py-3">
                                        Area Perubahan
                                    </th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {pillars.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-8 text-center text-muted-foreground"
                                        >
                                            Belum ada data area perubahan.
                                        </td>
                                    </tr>
                                ) : (
                                    pillars.map((p) => (
                                        <tr
                                            key={p.id}
                                            className="transition-colors"
                                        >
                                            <td className="px-4 py-3 font-bold text-primary">
                                                {p.number}
                                            </td>
                                            <td className="max-w-lg px-4 py-3">
                                                <p className="text-[15px] font-semibold leading-snug text-foreground">
                                                    {p.title}
                                                </p>
                                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                                    {p.description}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        p.isActive
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {p.isActive
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            openEditPillar(p)
                                                        }
                                                        aria-label={`Ubah ${p.title}`}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            setDeleteTarget(p)
                                                        }
                                                        aria-label={`Hapus ${p.title}`}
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
                </section>
            </div>

            {/* Modal Tambah / Ubah Pilar */}
            <Dialog open={pillarModal} onOpenChange={setPillarModal}>
                <DialogContent className="cms-surface sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingPillar
                                ? 'Ubah Area Perubahan'
                                : 'Tambah Area Perubahan'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitPillar} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-1.5">
                                <Label htmlFor="p-num">Nomor</Label>
                                <Input
                                    id="p-num"
                                    value={pillarForm.data.number}
                                    onChange={(e) =>
                                        pillarForm.setData(
                                            'number',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    placeholder="01"
                                />
                                <InputError message={pillarForm.errors.number} />
                            </div>
                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label htmlFor="p-title">Judul Area</Label>
                                <Input
                                    id="p-title"
                                    value={pillarForm.data.title}
                                    onChange={(e) =>
                                        pillarForm.setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={pillarForm.errors.title} />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="p-desc">Deskripsi</Label>
                            <textarea
                                id="p-desc"
                                value={pillarForm.data.description}
                                onChange={(e) =>
                                    pillarForm.setData(
                                        'description',
                                        e.target.value,
                                    )
                                }
                                required
                                className={textareaClass}
                            />
                            <InputError
                                message={pillarForm.errors.description}
                            />
                        </div>

                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="p-active"
                                    checked={pillarForm.data.is_active}
                                    onCheckedChange={(checked) =>
                                        pillarForm.setData(
                                            'is_active',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label
                                    htmlFor="p-active"
                                    className="font-normal"
                                >
                                    Aktif di halaman publik
                                </Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Label htmlFor="p-order" className="text-xs">
                                    Urutan
                                </Label>
                                <Input
                                    id="p-order"
                                    type="number"
                                    value={pillarForm.data.sort_order}
                                    onChange={(e) =>
                                        pillarForm.setData(
                                            'sort_order',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="w-20"
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setPillarModal(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={pillarForm.processing}
                            >
                                {editingPillar ? 'Simpan Perubahan' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Hapus Pilar */}
            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
            >
                <DialogContent className="cms-surface sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Area Perubahan</DialogTitle>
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

IntegrityZoneCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Zona Integritas', href: '/cms/zona-integritas' },
    ],
};
