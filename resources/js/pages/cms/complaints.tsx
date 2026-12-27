import { Head, useForm } from '@inertiajs/react';
import { Eye, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDate } from '@/lib/format';
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type CmsComplaint = {
    id: number;
    name: string;
    email: string;
    reportType: string;
    departmentCategory: string;
    message: string;
    isAnonymous: boolean;
    status: 'baru' | 'diproses' | 'selesai';
    adminNotes: string;
    createdAt: string | null;
};

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const textareaClass =
    'flex min-h-[96px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

function statusBadgeClass(status: CmsComplaint['status']): string {
    switch (status) {
        case 'selesai':
            return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
        case 'diproses':
            return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
        default:
            return 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300';
    }
}

function statusLabel(status: CmsComplaint['status']): string {
    switch (status) {
        case 'selesai':
            return 'Selesai';
        case 'diproses':
            return 'Diproses';
        default:
            return 'Baru';
    }
}

export default function ComplaintsCmsPage({
    complaints,
}: {
    complaints: CmsComplaint[];
}) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('semua');
    const [selected, setSelected] = useState<CmsComplaint | null>(null);

    const form = useForm({
        status: 'baru' as CmsComplaint['status'],
        admin_notes: '',
    });

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return complaints.filter((item) => {
            const matchStatus =
                statusFilter === 'semua' || item.status === statusFilter;
            const matchQ =
                !q ||
                item.name.toLowerCase().includes(q) ||
                item.email.toLowerCase().includes(q) ||
                item.reportType.toLowerCase().includes(q) ||
                item.departmentCategory.toLowerCase().includes(q) ||
                item.message.toLowerCase().includes(q);
            return matchStatus && matchQ;
        });
    }, [complaints, search, statusFilter]);

    const openDetail = (item: CmsComplaint) => {
        setSelected(item);
        form.clearErrors();
        form.setData({
            status: item.status,
            admin_notes: item.adminNotes,
        });
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();
        if (!selected) return;
        form.put(`/kritik-saran/${selected.id}`, {
            preserveScroll: true,
            onSuccess: () => setSelected(null),
        });
    };

    return (
        <>
            <Head title="Kritik & Saran" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                        Kritik &amp; Saran
                    </h1>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        Kotak masuk aspirasi, masukan, dan pengaduan dari
                        pengunjung website
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari pelapor, kontak, bidang, atau isi laporan..."
                            className="pl-9"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className={`${selectClass} sm:w-48`}
                        aria-label="Filter status laporan"
                    >
                        <option value="semua">Semua Status</option>
                        <option value="baru">Baru</option>
                        <option value="diproses">Diproses</option>
                        <option value="selesai">Selesai</option>
                    </select>
                </div>

                <div className="cms-surface overflow-x-auto rounded-xl">
                    <table className="w-full min-w-[780px] text-left text-sm">
                        <thead className="text-xs font-bold tracking-wider uppercase">
                            <tr>
                                <th className="px-4 py-3">Pelapor</th>
                                <th className="px-4 py-3">Jenis &amp; Bidang</th>
                                <th className="px-4 py-3">Ringkasan Pesan</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Tanggal</th>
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
                                        Belum ada masukan atau pengaduan masuk.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="transition-colors"
                                    >
                                        <td className="px-4 py-3">
                                            <p className="text-[15px] font-semibold leading-snug text-foreground">
                                                {item.name}
                                            </p>
                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                {item.email}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[15px] font-semibold leading-snug text-foreground">
                                                {item.reportType}
                                            </p>
                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                {item.departmentCategory}
                                            </p>
                                        </td>
                                        <td className="max-w-xs px-4 py-3">
                                            <p className="line-clamp-2 text-muted-foreground">
                                                {item.message}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge
                                                variant="secondary"
                                                className={`text-xs font-medium ${statusBadgeClass(item.status)}`}
                                            >
                                                {statusLabel(item.status)}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                            {item.createdAt
                                                ? formatDate(
                                                      item.createdAt,
                                                      'id',
                                                  )
                                                : '—'}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                className="gap-1.5"
                                                onClick={() => openDetail(item)}
                                            >
                                                <Eye className="size-3.5" />
                                                Tindak Lanjut
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Dialog
                open={selected !== null}
                onOpenChange={(open) => !open && setSelected(null)}
            >
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Detail Laporan</DialogTitle>
                    </DialogHeader>

                    {selected && (
                        <div className="space-y-4">
                            <div className="grid gap-2 rounded-lg border border-border bg-muted/30 p-3.5 text-sm">
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Pelapor
                                    </span>
                                    <span className="font-medium text-foreground">
                                        {selected.name}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Kontak
                                    </span>
                                    <span className="font-medium text-foreground">
                                        {selected.email}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Kategori
                                    </span>
                                    <span className="font-medium text-foreground">
                                        {selected.reportType} ·{' '}
                                        {selected.departmentCategory}
                                    </span>
                                </div>
                            </div>

                            <div>
                                <p className="mb-1 text-xs font-semibold text-muted-foreground uppercase">
                                    Isi Laporan / Masukan
                                </p>
                                <p className="cms-white-field rounded-lg border p-3.5 text-sm leading-relaxed whitespace-pre-line">
                                    {selected.message}
                                </p>
                            </div>

                            <form onSubmit={submitForm} className="space-y-4">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="comp-status">
                                        Status Penanganan
                                    </Label>
                                    <select
                                        id="comp-status"
                                        value={form.data.status}
                                        onChange={(e) =>
                                            form.setData(
                                                'status',
                                                e.target
                                                    .value as CmsComplaint['status'],
                                            )
                                        }
                                        className={selectClass}
                                    >
                                        <option value="baru">Baru</option>
                                        <option value="diproses">
                                            Diproses
                                        </option>
                                        <option value="selesai">Selesai</option>
                                    </select>
                                    <InputError message={form.errors.status} />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="comp-notes">
                                        Catatan Tindak Lanjut (Internal Admin)
                                    </Label>
                                    <textarea
                                        id="comp-notes"
                                        value={form.data.admin_notes}
                                        onChange={(e) =>
                                            form.setData(
                                                'admin_notes',
                                                e.target.value,
                                            )
                                        }
                                        className={textareaClass}
                                        placeholder="Catat hasil tindak lanjut atau disposisi..."
                                    />
                                    <InputError
                                        message={form.errors.admin_notes}
                                    />
                                </div>

                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => setSelected(null)}
                                    >
                                        Tutup
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={form.processing}
                                    >
                                        Simpan Status
                                    </Button>
                                </DialogFooter>
                            </form>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

ComplaintsCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Kritik & Saran', href: '/cms/kritik-saran' },
    ],
};
