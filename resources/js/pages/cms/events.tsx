import { Head, router, useForm } from '@inertiajs/react';
import { Calendar, MapPin, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    CategoryManagerDialog,
    type CmsCategoryItem,
} from '@/components/cms/category-manager-dialog';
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

type CmsEvent = {
    id: number;
    title: string;
    titleEn: string | null;
    category: string;
    startsAt: string;
    endsAt: string;
    locationType: 'offline' | 'online' | 'hybrid';
    venue: string;
    executionStatus: 'scheduled' | 'postponed' | 'cancelled';
    speaker: string;
    organizer: string;
    description: string;
    registrationUrl: string;
    isActive: boolean;
    isSlide3: boolean;
    isUpcoming: boolean;
};

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const textareaClass =
    'flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

function executionLabel(status: CmsEvent['executionStatus']): string {
    switch (status) {
        case 'postponed':
            return 'Ditunda';
        case 'cancelled':
            return 'Dibatalkan';
        default:
            return 'Dijadwalkan';
    }
}

function locationLabel(type: CmsEvent['locationType']): string {
    switch (type) {
        case 'online':
            return 'Daring';
        case 'hybrid':
            return 'Hybrid';
        default:
            return 'Luring';
    }
}

function defaultDateTime(daysAhead: number, hour: string): string {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}T${hour}`;
}

export default function EventsCmsPage({
    events,
    categories,
    categoryItems,
}: {
    events: CmsEvent[];
    categories: string[];
    categoryItems: CmsCategoryItem[];
}) {
    const defaultCategory = categories[0] ?? 'Seminar';
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<CmsEvent | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<CmsEvent | null>(null);
    const [deleting, setDeleting] = useState(false);

    const form = useForm({
        title: '',
        category: defaultCategory,
        starts_at: defaultDateTime(7, '09:00'),
        ends_at: defaultDateTime(7, '12:00'),
        location_type: 'offline' as CmsEvent['locationType'],
        venue: '',
        execution_status: 'scheduled' as CmsEvent['executionStatus'],
        speaker: '',
        organizer: 'Fakultas Sains dan Teknologi',
        description: '',
        registration_url: '',
        is_active: true,
    });

    const filteredEvents = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return events;
        return events.filter(
            (ev) =>
                ev.title.toLowerCase().includes(q) ||
                ev.venue.toLowerCase().includes(q) ||
                ev.organizer.toLowerCase().includes(q),
        );
    }, [events, search]);

    const openCreate = () => {
        setEditingEvent(null);
        form.clearErrors();
        form.setData({
            title: '',
            category: defaultCategory,
            starts_at: defaultDateTime(7, '09:00'),
            ends_at: defaultDateTime(7, '12:00'),
            location_type: 'offline',
            venue: '',
            execution_status: 'scheduled',
            speaker: '',
            organizer: 'Fakultas Sains dan Teknologi',
            description: '',
            registration_url: '',
            is_active: true,
        });
        setModalOpen(true);
    };

    const openEdit = (ev: CmsEvent) => {
        setEditingEvent(ev);
        form.clearErrors();
        form.setData({
            title: ev.title,
            category: ev.category,
            starts_at: ev.startsAt,
            ends_at: ev.endsAt,
            location_type: ev.locationType,
            venue: ev.venue,
            execution_status: ev.executionStatus,
            speaker: ev.speaker,
            organizer: ev.organizer,
            description: ev.description,
            registration_url: ev.registrationUrl,
            is_active: ev.isActive,
        });
        setModalOpen(true);
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({
            ...data,
            registration_url:
                data.registration_url.trim() === ''
                    ? null
                    : data.registration_url.trim(),
            speaker: data.speaker.trim() === '' ? null : data.speaker.trim(),
            venue: data.venue.trim() === '' ? null : data.venue.trim(),
        }));

        if (editingEvent) {
            form.put(`/agenda/${editingEvent.id}`, {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post('/agenda', {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/agenda/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Agenda" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Agenda
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Agenda mendatang terdekat otomatis tampil di Slide 3
                            Beranda
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <CategoryManagerDialog
                            group="agenda"
                            groupLabel="Agenda"
                            categories={categoryItems}
                        />
                        <Button onClick={openCreate} className="w-fit gap-1.5">
                            <Plus className="size-4" />
                            Tambah Agenda
                        </Button>
                    </div>
                </div>

                <div className="relative max-w-md">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari judul, lokasi, atau penyelenggara..."
                        className="pl-9"
                    />
                </div>

                <div className="cms-surface overflow-x-auto rounded-xl">
                    <table className="w-full min-w-[740px] text-left text-sm">
                        <thead className="text-xs font-bold tracking-wider uppercase">
                            <tr>
                                <th className="px-4 py-3">Kegiatan</th>
                                <th className="px-4 py-3">Waktu</th>
                                <th className="px-4 py-3">Lokasi</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filteredEvents.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-10 text-center text-muted-foreground"
                                    >
                                        Belum ada agenda kegiatan. Slide 3
                                        Beranda otomatis nonaktif.
                                    </td>
                                </tr>
                            ) : (
                                filteredEvents.map((ev) => (
                                    <tr
                                        key={ev.id}
                                        className="transition-colors"
                                    >
                                        <td className="max-w-sm px-4 py-3">
                                            <p className="text-[15px] font-semibold leading-snug text-foreground">
                                                {ev.title}
                                            </p>
                                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                                                {ev.organizer}
                                            </p>
                                            {ev.isSlide3 && (
                                                <Badge
                                                    variant="secondary"
                                                    className="mt-1 bg-primary-soft text-[11px] font-medium text-primary"
                                                >
                                                    Tampil di Slide 3 Beranda
                                                </Badge>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                            <span className="inline-flex items-center gap-1.5">
                                                <Calendar className="size-3.5" />
                                                {formatDate(ev.startsAt, 'id')}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin className="size-3.5 shrink-0" />
                                                {ev.venue ||
                                                    locationLabel(
                                                        ev.locationType,
                                                    )}
                                            </span>
                                            <p className="text-xs">
                                                {locationLabel(ev.locationType)}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1.5">
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        ev.executionStatus ===
                                                        'cancelled'
                                                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                                                            : ev.executionStatus ===
                                                                'postponed'
                                                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                    }
                                                >
                                                    {executionLabel(
                                                        ev.executionStatus,
                                                    )}
                                                </Badge>
                                                {!ev.isActive && (
                                                    <Badge variant="outline">
                                                        Disembunyikan
                                                    </Badge>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1.5">
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() => openEdit(ev)}
                                                    aria-label={`Ubah ${ev.title}`}
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        setDeleteTarget(ev)
                                                    }
                                                    aria-label={`Hapus ${ev.title}`}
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

            {/* Modal Tambah / Ubah Agenda */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingEvent ? 'Ubah Agenda' : 'Tambah Agenda'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="ev-title">Judul Agenda</Label>
                            <Input
                                id="ev-title"
                                value={form.data.title}
                                onChange={(e) =>
                                    form.setData('title', e.target.value)
                                }
                                required
                            />
                            <InputError message={form.errors.title} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="ev-category">Kategori</Label>
                            <select
                                id="ev-category"
                                value={form.data.category}
                                onChange={(e) =>
                                    form.setData('category', e.target.value)
                                }
                                className={selectClass}
                            >
                                {form.data.category &&
                                    !categories.includes(
                                        form.data.category,
                                    ) && (
                                        <option value={form.data.category}>
                                            {form.data.category}
                                        </option>
                                    )}
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.category} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="ev-start">Waktu Mulai</Label>
                                <Input
                                    id="ev-start"
                                    type="datetime-local"
                                    value={form.data.starts_at}
                                    onChange={(e) =>
                                        form.setData(
                                            'starts_at',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={form.errors.starts_at} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="ev-end">Waktu Selesai</Label>
                                <Input
                                    id="ev-end"
                                    type="datetime-local"
                                    value={form.data.ends_at}
                                    onChange={(e) =>
                                        form.setData('ends_at', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={form.errors.ends_at} />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="ev-loc-type">
                                    Format Pelaksanaan
                                </Label>
                                <select
                                    id="ev-loc-type"
                                    value={form.data.location_type}
                                    onChange={(e) =>
                                        form.setData(
                                            'location_type',
                                            e.target
                                                .value as CmsEvent['locationType'],
                                        )
                                    }
                                    className={selectClass}
                                >
                                    <option value="offline">
                                        Luring (Tatap Muka)
                                    </option>
                                    <option value="online">Daring</option>
                                    <option value="hybrid">Hybrid</option>
                                </select>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="ev-exec-status">
                                    Status Pelaksanaan
                                </Label>
                                <select
                                    id="ev-exec-status"
                                    value={form.data.execution_status}
                                    onChange={(e) =>
                                        form.setData(
                                            'execution_status',
                                            e.target
                                                .value as CmsEvent['executionStatus'],
                                        )
                                    }
                                    className={selectClass}
                                >
                                    <option value="scheduled">
                                        Dijadwalkan
                                    </option>
                                    <option value="postponed">Ditunda</option>
                                    <option value="cancelled">
                                        Dibatalkan
                                    </option>
                                </select>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="ev-venue">
                                    Lokasi / Ruangan
                                </Label>
                                <Input
                                    id="ev-venue"
                                    value={form.data.venue}
                                    onChange={(e) =>
                                        form.setData('venue', e.target.value)
                                    }
                                    placeholder="Aula Utama Lantai 3"
                                />
                                <InputError message={form.errors.venue} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="ev-organizer">
                                    Penyelenggara
                                </Label>
                                <Input
                                    id="ev-organizer"
                                    value={form.data.organizer}
                                    onChange={(e) =>
                                        form.setData(
                                            'organizer',
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.organizer} />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="ev-speaker">
                                    Narasumber (opsional)
                                </Label>
                                <Input
                                    id="ev-speaker"
                                    value={form.data.speaker}
                                    onChange={(e) =>
                                        form.setData('speaker', e.target.value)
                                    }
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="ev-reg-url">
                                    Tautan Pendaftaran (opsional)
                                </Label>
                                <Input
                                    id="ev-reg-url"
                                    type="url"
                                    value={form.data.registration_url}
                                    onChange={(e) =>
                                        form.setData(
                                            'registration_url',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="https://..."
                                />
                                <InputError
                                    message={form.errors.registration_url}
                                />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="ev-desc">Keterangan Kegiatan</Label>
                            <textarea
                                id="ev-desc"
                                value={form.data.description}
                                onChange={(e) =>
                                    form.setData('description', e.target.value)
                                }
                                className={textareaClass}
                            />
                            <InputError message={form.errors.description} />
                        </div>

                        <div className="flex items-center gap-2.5">
                            <Checkbox
                                id="ev-active"
                                checked={form.data.is_active}
                                onCheckedChange={(checked) =>
                                    form.setData('is_active', checked === true)
                                }
                            />
                            <Label
                                htmlFor="ev-active"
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
                            <Button type="submit" disabled={form.processing}>
                                {editingEvent ? 'Simpan Perubahan' : 'Simpan'}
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
                        <DialogTitle>Hapus Agenda</DialogTitle>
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

EventsCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Agenda', href: '/cms/agenda' },
    ],
};
