import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    ChevronDown,
    Image as ImageIcon,
    Pencil,
    Plus,
    Trash2,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { convertImageToWebp } from '@/lib/image-upload';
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
import { DEFAULT_AVATAR_SILHOUETTE } from '@/lib/program-theme';
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type CmsDivision = {
    id: number;
    code: string;
    name: string;
    taskDescription: string;
    sortOrder: number;
    isActive: boolean;
};

type CmsSlot = {
    id: number;
    slotCode: string;
    title: string;
    divisionCode: string;
    parentSlotCode: string;
    studyProgram: string;
    prodiRole: string;
    holderKey: string;
    holderName: string;
    holderPhoto: string | null;
    holderSubtitle: string;
    sortOrder: number;
    isActive: boolean;
};

type PersonnelOption = {
    key: string;
    name: string;
    subtitle: string;
    photo: string | null;
};

type Props = {
    divisions: CmsDivision[];
    slots: CmsSlot[];
    studyPrograms: string[];
    chartImage: string | null;
    personnel: {
        lecturers: PersonnelOption[];
        staffMembers: PersonnelOption[];
    };
};

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const textareaClass =
    'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function OrgStructureCmsPage({
    divisions,
    slots,
    studyPrograms,
    chartImage,
    personnel,
}: Props) {
    const [tab, setTab] = useState<'jabatan' | 'divisi' | 'bagan'>('jabatan');
    const [guideOpen, setGuideOpen] = useState(false);

    const [divModal, setDivModal] = useState(false);
    const [editingDiv, setEditingDiv] = useState<CmsDivision | null>(null);
    const divForm = useForm({
        name: '',
        task_description: '',
        sort_order: 0,
        is_active: true,
    });

    const [slotModal, setSlotModal] = useState(false);
    const [editingSlot, setEditingSlot] = useState<CmsSlot | null>(null);
    const slotForm = useForm({
        title: '',
        division_code: divisions[0]?.code ?? 'dekanat',
        parent_slot_code: '',
        study_program: '',
        prodi_role: '',
        holder_key: '',
        sort_order: 0,
        is_active: true,
    });

    const [chartFile, setChartFile] = useState<File | null>(null);
    const [chartSaving, setChartSaving] = useState(false);
    const [chartErrors, setChartErrors] = useState<Record<string, string>>({});

    const [deleteTarget, setDeleteTarget] = useState<{
        url: string;
        label: string;
        title: string;
    } | null>(null);
    const [deleting, setDeleting] = useState(false);

    const personnelByKey = useMemo(() => {
        const entries = [
            ...personnel.lecturers,
            ...personnel.staffMembers,
        ].map((item) => [item.key, item] as const);
        return Object.fromEntries(entries);
    }, [personnel.lecturers, personnel.staffMembers]);

    const selectedPerson = slotForm.data.holder_key
        ? (personnelByKey[slotForm.data.holder_key] ?? null)
        : null;

    const openCreateDiv = () => {
        setEditingDiv(null);
        divForm.clearErrors();
        divForm.setData({
            name: '',
            task_description: '',
            sort_order: divisions.length + 1,
            is_active: true,
        });
        setDivModal(true);
    };

    const openEditDiv = (d: CmsDivision) => {
        setEditingDiv(d);
        divForm.clearErrors();
        divForm.setData({
            name: d.name,
            task_description: d.taskDescription,
            sort_order: d.sortOrder,
            is_active: d.isActive,
        });
        setDivModal(true);
    };

    const submitDiv = (e: FormEvent) => {
        e.preventDefault();
        if (editingDiv) {
            divForm.put(`/struktur-organisasi/divisi/${editingDiv.id}`, {
                preserveScroll: true,
                onSuccess: () => setDivModal(false),
            });
        } else {
            divForm.post('/struktur-organisasi/divisi', {
                preserveScroll: true,
                onSuccess: () => setDivModal(false),
            });
        }
    };

    const openCreateSlot = () => {
        setEditingSlot(null);
        slotForm.clearErrors();
        slotForm.setData({
            title: '',
            division_code: divisions[0]?.code ?? 'dekanat',
            parent_slot_code: '',
            study_program: '',
            prodi_role: '',
            holder_key: '',
            sort_order: slots.length + 1,
            is_active: true,
        });
        setSlotModal(true);
    };

    const openEditSlot = (s: CmsSlot) => {
        setEditingSlot(s);
        slotForm.clearErrors();
        slotForm.setData({
            title: s.title,
            division_code: s.divisionCode,
            parent_slot_code: s.parentSlotCode,
            study_program: s.studyProgram,
            prodi_role: s.prodiRole,
            holder_key: s.holderKey,
            sort_order: s.sortOrder,
            is_active: s.isActive,
        });
        setSlotModal(true);
    };

    const submitSlot = (e: FormEvent) => {
        e.preventDefault();
        slotForm.transform((data) => ({
            ...data,
            parent_slot_code: data.parent_slot_code.trim() || null,
            study_program: data.study_program.trim() || null,
            prodi_role: data.prodi_role.trim() || null,
            holder_key: data.holder_key.trim() || null,
        }));

        if (editingSlot) {
            slotForm.put(`/struktur-organisasi/jabatan/${editingSlot.id}`, {
                preserveScroll: true,
                onSuccess: () => setSlotModal(false),
            });
        } else {
            slotForm.post('/struktur-organisasi/jabatan', {
                preserveScroll: true,
                onSuccess: () => setSlotModal(false),
            });
        }
    };

    const submitChartImage = (e: FormEvent) => {
        e.preventDefault();
        if (!chartFile) return;

        setChartSaving(true);
        setChartErrors({});

        const formData = new FormData();
        formData.append('chart_image', chartFile);

        router.post('/struktur-organisasi/bagan-gambar', formData, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => setChartErrors(err),
            onSuccess: () => setChartFile(null),
            onFinish: () => setChartSaving(false),
        });
    };

    const removeChartImage = () => {
        setChartSaving(true);
        setChartErrors({});

        router.post(
            '/struktur-organisasi/bagan-gambar',
            { remove_chart_image: true },
            {
                preserveScroll: true,
                onError: (err) => setChartErrors(err),
                onSuccess: () => setChartFile(null),
                onFinish: () => setChartSaving(false),
            },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(deleteTarget.url, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const divisionNameByCode = Object.fromEntries(
        divisions.map((d) => [d.code, d.name]),
    );

    const slotTitleByCode = Object.fromEntries(
        slots.map((s) => [s.slotCode, s.title]),
    );

    const chartPreviewUrl = useMemo(
        () => (chartFile ? URL.createObjectURL(chartFile) : chartImage),
        [chartFile, chartImage],
    );

    return (
        <>
            <Head title="Struktur Organisasi" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Struktur Organisasi
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Kelola direktori jabatan, divisi, dan gambar bagan
                            struktur organisasi
                        </p>
                    </div>
                    {tab !== 'bagan' && (
                        <Button
                            onClick={
                                tab === 'jabatan'
                                    ? openCreateSlot
                                    : openCreateDiv
                            }
                            className="w-fit gap-1.5"
                        >
                            <Plus className="size-4" />
                            {tab === 'jabatan'
                                ? 'Tambah Jabatan'
                                : 'Tambah Divisi'}
                        </Button>
                    )}
                </div>

                <section className="cms-surface overflow-hidden rounded-xl">
                    <button
                        type="button"
                        onClick={() => setGuideOpen((prev) => !prev)}
                        aria-expanded={guideOpen}
                        className="cms-surface-header flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3.5 text-left"
                    >
                        <div className="flex items-center gap-2.5">
                            <BookOpen className="size-5 shrink-0 text-primary" />
                            <h2 className="text-base font-bold tracking-tight text-foreground">
                                Petunjuk Penggunaan Struktur Organisasi
                            </h2>
                        </div>
                        <ChevronDown
                            className={`size-5 shrink-0 text-primary transition-transform duration-200 ${
                                guideOpen ? 'rotate-180' : ''
                            }`}
                        />
                    </button>

                    {guideOpen && (
                        <div className="space-y-4 p-5 text-sm leading-relaxed text-foreground">
                            <div className="grid gap-4 lg:grid-cols-3">
                                <div className="rounded-lg border border-border bg-white/80 p-4 dark:bg-white/5">
                                    <h3 className="text-[15px] font-bold text-foreground">
                                        1. Urutan Kerja
                                    </h3>
                                    <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-muted-foreground">
                                        <li>
                                            Pastikan data dosen atau tenaga
                                            kependidikan sudah terdaftar pada
                                            menu{' '}
                                            <Link
                                                href="/cms/sdm"
                                                className="font-semibold text-primary hover:underline"
                                            >
                                                Sumber Daya Manusia
                                            </Link>
                                            .
                                        </li>
                                        <li>
                                            Kelola bagian/unit di tab{' '}
                                            <strong className="text-foreground">
                                                Divisi / Unit
                                            </strong>{' '}
                                            dan atur urutan tampilnya.
                                        </li>
                                        <li>
                                            Isi jabatan dan pilih pejabat dari
                                            daftar SDM pada tab{' '}
                                            <strong className="text-foreground">
                                                Jabatan &amp; Pejabat
                                            </strong>
                                            .
                                        </li>
                                    </ol>
                                </div>

                                <div className="rounded-lg border border-border bg-white/80 p-4 dark:bg-white/5">
                                    <h3 className="text-[15px] font-bold text-foreground">
                                        2. Pengelompokan Direktori
                                    </h3>
                                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-muted-foreground">
                                        <li>
                                            <strong className="text-foreground">
                                                Di Bawah Jabatan:
                                            </strong>{' '}
                                            isi bila jabatan pelaksana berada di
                                            bawah jabatan atasan dalam satu
                                            divisi (contoh: staf TU di bawah
                                            Kasubbag TU).
                                        </li>
                                        <li>
                                            <strong className="text-foreground">
                                                Program Studi &amp; Peran:
                                            </strong>{' '}
                                            isi khusus Kaprodi/Sekprodi agar
                                            tampil berpasangan dalam satu kartu
                                            Program Studi.
                                        </li>
                                    </ul>
                                </div>

                                <div className="rounded-lg border border-border bg-white/80 p-4 dark:bg-white/5">
                                    <h3 className="text-[15px] font-bold text-foreground">
                                        3. Gambar Bagan Organisasi
                                    </h3>
                                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-muted-foreground">
                                        <li>
                                            Buka tab{' '}
                                            <strong className="text-foreground">
                                                Gambar Bagan
                                            </strong>{' '}
                                            untuk mengunggah bagan struktur
                                            dalam bentuk gambar (PNG/JPG/WebP,
                                            maks. 10 MB).
                                        </li>
                                        <li>
                                            Gambar bagan yang diunggah otomatis
                                            ditampilkan pada section Bagan
                                            Struktur di halaman publik.
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}
                </section>

                <div className="inline-flex w-fit flex-wrap rounded-lg border border-primary/20 bg-primary-soft/50 p-1">
                    <button
                        type="button"
                        onClick={() => setTab('jabatan')}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                            tab === 'jabatan'
                                ? 'bg-primary text-primary-foreground shadow-sm'
                                : 'text-primary/80 hover:bg-primary-soft hover:text-primary'
                        }`}
                    >
                        <Users className="size-4" />
                        Jabatan &amp; Pejabat ({slots.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('divisi')}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                            tab === 'divisi'
                                ? 'bg-primary text-primary-foreground shadow-sm'
                                : 'text-primary/80 hover:bg-primary-soft hover:text-primary'
                        }`}
                    >
                        <Building2 className="size-4" />
                        Divisi / Unit ({divisions.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('bagan')}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                            tab === 'bagan'
                                ? 'bg-primary text-primary-foreground shadow-sm'
                                : 'text-primary/80 hover:bg-primary-soft hover:text-primary'
                        }`}
                    >
                        <ImageIcon className="size-4" />
                        Gambar Bagan
                    </button>
                </div>

                {tab === 'jabatan' ? (
                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[740px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Urutan</th>
                                    <th className="px-4 py-3">Jabatan</th>
                                    <th className="px-4 py-3">Pejabat</th>
                                    <th className="px-4 py-3">Divisi</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {slots.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada jabatan terdaftar.
                                        </td>
                                    </tr>
                                ) : (
                                    slots.map((s) => (
                                        <tr
                                            key={s.id}
                                            className="transition-colors"
                                        >
                                            <td className="px-4 py-3 font-medium text-muted-foreground">
                                                {s.sortOrder}
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="text-[15px] leading-snug font-semibold text-foreground">
                                                    {s.title}
                                                </p>
                                                {(s.studyProgram ||
                                                    s.parentSlotCode) && (
                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {s.studyProgram
                                                            ? `Prodi ${s.studyProgram}${s.prodiRole ? ` (${s.prodiRole})` : ''}`
                                                            : null}
                                                        {s.studyProgram &&
                                                        s.parentSlotCode
                                                            ? ' · '
                                                            : null}
                                                        {s.parentSlotCode
                                                            ? `Di bawah ${slotTitleByCode[s.parentSlotCode] ?? s.parentSlotCode}`
                                                            : null}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                {s.holderName ? (
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="size-8 shrink-0 overflow-hidden rounded-full border border-border bg-primary-soft/60">
                                                            <img
                                                                src={
                                                                    s.holderPhoto ||
                                                                    DEFAULT_AVATAR_SILHOUETTE
                                                                }
                                                                alt={
                                                                    s.holderName
                                                                }
                                                                className={`size-full object-cover ${
                                                                    s.holderPhoto
                                                                        ? 'object-top'
                                                                        : 'object-bottom pt-1'
                                                                }`}
                                                            />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="truncate font-medium text-foreground">
                                                                {s.holderName}
                                                            </p>
                                                            {s.holderSubtitle && (
                                                                <p className="truncate text-xs text-muted-foreground">
                                                                    {
                                                                        s.holderSubtitle
                                                                    }
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground italic">
                                                        Belum ditetapkan
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {divisionNameByCode[
                                                    s.divisionCode
                                                ] ?? s.divisionCode}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        s.isActive
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {s.isActive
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
                                                        aria-label={`Ubah ${s.title}`}
                                                        onClick={() =>
                                                            openEditSlot(s)
                                                        }
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        aria-label={`Hapus ${s.title}`}
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                url: `/struktur-organisasi/jabatan/${s.id}`,
                                                                label: 'Jabatan',
                                                                title: s.title,
                                                            })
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
                ) : tab === 'divisi' ? (
                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[640px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Urutan</th>
                                    <th className="px-4 py-3">Divisi / Unit</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {divisions.map((d) => (
                                    <tr
                                        key={d.id}
                                        className="transition-colors"
                                    >
                                        <td className="px-4 py-3 font-medium text-muted-foreground">
                                            {d.sortOrder}
                                        </td>
                                        <td className="max-w-lg px-4 py-3">
                                            <p className="text-[15px] leading-snug font-semibold text-foreground">
                                                {d.name}
                                            </p>
                                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                                {d.taskDescription || '—'}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge
                                                variant="secondary"
                                                className={
                                                    d.isActive
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                        : 'bg-muted text-muted-foreground'
                                                }
                                            >
                                                {d.isActive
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
                                                    aria-label={`Ubah ${d.name}`}
                                                    onClick={() =>
                                                        openEditDiv(d)
                                                    }
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label={`Hapus ${d.name}`}
                                                    onClick={() =>
                                                        setDeleteTarget({
                                                            url: `/struktur-organisasi/divisi/${d.id}`,
                                                            label: 'Divisi',
                                                            title: d.name,
                                                        })
                                                    }
                                                    className="text-destructive hover:text-destructive"
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <form
                        onSubmit={submitChartImage}
                        className="cms-surface space-y-5 rounded-xl p-5 md:p-6"
                    >
                        <div>
                            <h2 className="text-lg font-bold text-foreground">
                                Gambar Bagan Struktur Organisasi
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Unggah gambar bagan resmi (PNG, JPG, atau WebP,
                                maks. 10 MB) untuk ditampilkan pada section
                                Bagan di halaman Struktur Organisasi publik.
                            </p>
                        </div>

                        <div className="grid gap-1.5 sm:max-w-md">
                            <Label htmlFor="chart-image-input">
                                {chartImage
                                    ? 'Ganti Gambar Bagan'
                                    : 'Pilih Gambar Bagan'}
                            </Label>
                            <Input
                                id="chart-image-input"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={async (e) => {
                                    const file = await convertImageToWebp(
                                        e.target.files?.[0] ?? null,
                                        2000,
                                    );
                                    setChartFile(file);
                                }}
                            />
                            <InputError message={chartErrors.chart_image} />
                        </div>

                        {chartPreviewUrl ? (
                            <div className="overflow-hidden rounded-xl border border-border bg-background p-3">
                                <img
                                    src={chartPreviewUrl}
                                    alt="Pratinjau Bagan Struktur Organisasi"
                                    className="mx-auto max-h-[520px] w-full rounded-lg object-contain"
                                />
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-border bg-background/60 px-6 py-12 text-center text-sm text-muted-foreground">
                                Belum ada gambar bagan yang diunggah.
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                type="submit"
                                disabled={!chartFile || chartSaving}
                            >
                                Simpan Gambar Bagan
                            </Button>
                            {chartImage && (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    disabled={chartSaving}
                                    onClick={removeChartImage}
                                >
                                    Hapus Gambar Bagan
                                </Button>
                            )}
                        </div>
                    </form>
                )}
            </div>

            <Dialog open={divModal} onOpenChange={setDivModal}>
                <DialogContent className="cms-surface sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingDiv ? 'Ubah Divisi' : 'Tambah Divisi'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitDiv} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="dv-name">Nama Divisi / Unit</Label>
                            <Input
                                id="dv-name"
                                value={divForm.data.name}
                                onChange={(e) =>
                                    divForm.setData('name', e.target.value)
                                }
                                required
                            />
                            <InputError message={divForm.errors.name} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="dv-desc">Uraian Tugas</Label>
                            <textarea
                                id="dv-desc"
                                value={divForm.data.task_description}
                                onChange={(e) =>
                                    divForm.setData(
                                        'task_description',
                                        e.target.value,
                                    )
                                }
                                className={textareaClass}
                            />
                        </div>

                        <div className="grid gap-1.5 sm:max-w-[180px]">
                            <Label htmlFor="dv-order">Urutan Tampil</Label>
                            <Input
                                id="dv-order"
                                type="number"
                                min={0}
                                value={divForm.data.sort_order}
                                onChange={(e) =>
                                    divForm.setData(
                                        'sort_order',
                                        Number(e.target.value),
                                    )
                                }
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="dv-active"
                                checked={divForm.data.is_active}
                                onCheckedChange={(checked) =>
                                    divForm.setData(
                                        'is_active',
                                        checked === true,
                                    )
                                }
                            />
                            <Label htmlFor="dv-active" className="font-normal">
                                Tampilkan di halaman Struktur Organisasi
                            </Label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setDivModal(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={divForm.processing}>
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={slotModal} onOpenChange={setSlotModal}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingSlot
                                ? 'Ubah Jabatan & Pejabat'
                                : 'Tambah Jabatan'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitSlot} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="sl-title">Nama Jabatan</Label>
                                <Input
                                    id="sl-title"
                                    value={slotForm.data.title}
                                    onChange={(e) =>
                                        slotForm.setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={slotForm.errors.title} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="sl-div">Divisi / Unit</Label>
                                <select
                                    id="sl-div"
                                    value={slotForm.data.division_code}
                                    onChange={(e) =>
                                        slotForm.setData(
                                            'division_code',
                                            e.target.value,
                                        )
                                    }
                                    className={selectClass}
                                >
                                    {divisions.map((d) => (
                                        <option key={d.code} value={d.code}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="sl-parent">
                                    Di Bawah Jabatan (opsional)
                                </Label>
                                <select
                                    id="sl-parent"
                                    value={slotForm.data.parent_slot_code}
                                    onChange={(e) =>
                                        slotForm.setData(
                                            'parent_slot_code',
                                            e.target.value,
                                        )
                                    }
                                    className={selectClass}
                                >
                                    <option value="">
                                        — Jabatan Utama di Divisi —
                                    </option>
                                    {slots
                                        .filter(
                                            (s) => s.id !== editingSlot?.id,
                                        )
                                        .map((s) => (
                                            <option
                                                key={s.slotCode}
                                                value={s.slotCode}
                                            >
                                                {s.title}
                                            </option>
                                        ))}
                                </select>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="sl-order">Urutan Tampil</Label>
                                <Input
                                    id="sl-order"
                                    type="number"
                                    min={0}
                                    value={slotForm.data.sort_order}
                                    onChange={(e) =>
                                        slotForm.setData(
                                            'sort_order',
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="sl-prodi">
                                    Program Studi (khusus Prodi)
                                </Label>
                                <select
                                    id="sl-prodi"
                                    value={slotForm.data.study_program}
                                    onChange={(e) =>
                                        slotForm.setData(
                                            'study_program',
                                            e.target.value,
                                        )
                                    }
                                    className={selectClass}
                                >
                                    <option value="">—</option>
                                    {studyPrograms.map((sp) => (
                                        <option key={sp} value={sp}>
                                            {sp}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="sl-role">Peran Prodi</Label>
                                <select
                                    id="sl-role"
                                    value={slotForm.data.prodi_role}
                                    onChange={(e) =>
                                        slotForm.setData(
                                            'prodi_role',
                                            e.target.value,
                                        )
                                    }
                                    className={selectClass}
                                >
                                    <option value="">—</option>
                                    <option value="Ketua">Ketua</option>
                                    <option value="Sekretaris">
                                        Sekretaris
                                    </option>
                                </select>
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <Label htmlFor="sl-holder">
                                    Pejabat Pemangku (dari SDM)
                                </Label>
                                <Link
                                    href="/cms/sdm"
                                    className="text-xs font-semibold text-primary hover:underline"
                                >
                                    Kelola SDM
                                </Link>
                            </div>
                            <select
                                id="sl-holder"
                                value={slotForm.data.holder_key}
                                onChange={(e) =>
                                    slotForm.setData(
                                        'holder_key',
                                        e.target.value,
                                    )
                                }
                                className={selectClass}
                            >
                                <option value="">
                                    — Kosong (Belum ditetapkan) —
                                </option>
                                {personnel.lecturers.length > 0 && (
                                    <optgroup label="Dosen">
                                        {personnel.lecturers.map((p) => (
                                            <option key={p.key} value={p.key}>
                                                {p.name} — {p.subtitle}
                                            </option>
                                        ))}
                                    </optgroup>
                                )}
                                {personnel.staffMembers.length > 0 && (
                                    <optgroup label="Tenaga Kependidikan">
                                        {personnel.staffMembers.map((p) => (
                                            <option key={p.key} value={p.key}>
                                                {p.name} — {p.subtitle}
                                            </option>
                                        ))}
                                    </optgroup>
                                )}
                            </select>
                            <InputError message={slotForm.errors.holder_key} />

                            {selectedPerson ? (
                                <div className="mt-1 flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2.5">
                                    <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-primary-soft/60">
                                        <img
                                            src={
                                                selectedPerson.photo ||
                                                DEFAULT_AVATAR_SILHOUETTE
                                            }
                                            alt={selectedPerson.name}
                                            className={`size-full object-cover ${
                                                selectedPerson.photo
                                                    ? 'object-top'
                                                    : 'object-bottom pt-1'
                                            }`}
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-foreground">
                                            {selectedPerson.name}
                                        </p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {selectedPerson.subtitle}
                                            {selectedPerson.photo
                                                ? ' · Foto diambil dari SDM'
                                                : ' · Belum ada foto di SDM'}
                                        </p>
                                    </div>
                                </div>
                            ) : editingSlot?.holderName &&
                              !editingSlot.holderKey ? (
                                <p className="text-xs text-muted-foreground">
                                    Data lama ({editingSlot.holderName}) belum
                                    terhubung ke SDM. Pilih nama di atas untuk
                                    menautkannya, atau simpan sebagai kosong.
                                </p>
                            ) : null}
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="sl-active"
                                checked={slotForm.data.is_active}
                                onCheckedChange={(checked) =>
                                    slotForm.setData(
                                        'is_active',
                                        checked === true,
                                    )
                                }
                            />
                            <Label htmlFor="sl-active" className="font-normal">
                                Tampilkan di halaman publik
                            </Label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setSlotModal(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={slotForm.processing}
                            >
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
                        <DialogTitle>Hapus {deleteTarget?.label}</DialogTitle>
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

OrgStructureCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Struktur Organisasi', href: '/cms/struktur-organisasi' },
    ],
};
