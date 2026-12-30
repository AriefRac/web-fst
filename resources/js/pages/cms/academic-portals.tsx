import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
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

type CmsPortal = {
    id: number;
    name: string;
    description: string;
    url: string;
    sortOrder: number;
    isActive: boolean;
};

type Props = {
    portals: CmsPortal[];
};

const textareaClass =
    'flex min-h-[90px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function AcademicPortalsCmsPage({ portals }: Props) {
    const [portalModal, setPortalModal] = useState(false);
    const [editingPortal, setEditingPortal] = useState<CmsPortal | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<CmsPortal | null>(null);
    const [deleting, setDeleting] = useState(false);

    const portalForm = useForm({
        name: '',
        description: '',
        url: '',
        sort_order: 0,
        is_active: true,
    });

    const openCreatePortal = () => {
        setEditingPortal(null);
        portalForm.clearErrors();
        portalForm.setData({
            name: '',
            description: '',
            url: '',
            sort_order: portals.length + 1,
            is_active: true,
        });
        setPortalModal(true);
    };

    const openEditPortal = (p: CmsPortal) => {
        setEditingPortal(p);
        portalForm.clearErrors();
        portalForm.setData({
            name: p.name,
            description: p.description,
            url: p.url,
            sort_order: p.sortOrder,
            is_active: p.isActive,
        });
        setPortalModal(true);
    };

    const submitPortal = (e: FormEvent) => {
        e.preventDefault();
        if (editingPortal) {
            portalForm.put(`/layanan-administrasi/portal/${editingPortal.id}`, {
                preserveScroll: true,
                onSuccess: () => setPortalModal(false),
            });
        } else {
            portalForm.post('/layanan-administrasi/portal', {
                preserveScroll: true,
                onSuccess: () => setPortalModal(false),
            });
        }
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/layanan-administrasi/portal/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Portal Akademik & Kemahasiswaan" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Portal Akademik &amp; Kemahasiswaan
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Kelola daftar portal sistem informasi akademik dan
                            kemahasiswaan yang tampil pada halaman{' '}
                            <span className="font-medium text-foreground">
                                /portal-akademik
                            </span>
                        </p>
                    </div>
                    <Button
                        type="button"
                        onClick={openCreatePortal}
                        className="w-fit gap-1.5"
                    >
                        <Plus className="size-4" />
                        Tambah Portal
                    </Button>
                </div>

                <div className="cms-surface overflow-x-auto rounded-xl">
                    <table className="w-full min-w-[680px] text-left text-sm">
                        <thead className="text-xs font-bold tracking-wider uppercase">
                            <tr>
                                <th className="px-4 py-3">Portal</th>
                                <th className="px-4 py-3">Tautan</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {portals.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-4 py-10 text-center text-muted-foreground"
                                    >
                                        Belum ada data portal akademik.
                                    </td>
                                </tr>
                            ) : (
                                portals.map((p) => (
                                    <tr
                                        key={p.id}
                                        className="transition-colors"
                                    >
                                        <td className="max-w-md px-4 py-3">
                                            <p className="text-[15px] leading-snug font-semibold text-foreground">
                                                {p.name}
                                            </p>
                                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                                {p.description}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <a
                                                href={p.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                            >
                                                Buka tautan
                                                <ExternalLink className="size-3" />
                                            </a>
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
                                                        openEditPortal(p)
                                                    }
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

            {/* Modal Portal Akademik */}
            <Dialog open={portalModal} onOpenChange={setPortalModal}>
                <DialogContent className="cms-surface sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingPortal
                                ? 'Ubah Portal Akademik'
                                : 'Tambah Portal Akademik'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitPortal} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="pt-name">Nama Portal</Label>
                            <Input
                                id="pt-name"
                                value={portalForm.data.name}
                                onChange={(e) =>
                                    portalForm.setData('name', e.target.value)
                                }
                                required
                            />
                            <InputError message={portalForm.errors.name} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="pt-desc">Keterangan Singkat</Label>
                            <textarea
                                id="pt-desc"
                                value={portalForm.data.description}
                                onChange={(e) =>
                                    portalForm.setData(
                                        'description',
                                        e.target.value,
                                    )
                                }
                                required
                                className={textareaClass}
                            />
                            <InputError
                                message={portalForm.errors.description}
                            />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="pt-url">Tautan Portal</Label>
                            <Input
                                id="pt-url"
                                value={portalForm.data.url}
                                onChange={(e) =>
                                    portalForm.setData('url', e.target.value)
                                }
                                required
                                placeholder="https://..."
                            />
                            <InputError message={portalForm.errors.url} />
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="pt-act"
                                checked={portalForm.data.is_active}
                                onCheckedChange={(c) =>
                                    portalForm.setData('is_active', c === true)
                                }
                            />
                            <Label htmlFor="pt-act" className="font-normal">
                                Aktif
                            </Label>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setPortalModal(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={portalForm.processing}
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Konfirmasi Hapus */}
            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null);
                }}
            >
                <DialogContent className="cms-surface sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Portal Akademik</DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus{' '}
                            <span className="font-semibold text-foreground">
                                {deleteTarget?.name}
                            </span>
                            ?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setDeleteTarget(null)}
                            disabled={deleting}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={deleting}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

AcademicPortalsCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Portal Akademik', href: '/cms/portal-akademik' },
    ],
};
