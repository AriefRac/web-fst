import { Head, router } from '@inertiajs/react';
import {
    GraduationCap,
    Pencil,
    Plus,
    Search,
    Trash2,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CurrentImagePreview } from '@/components/cms/current-asset-preview';
import { convertImageToWebp } from '@/lib/image-upload';
import { StringListField } from '@/components/cms/string-list-field';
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

const FUNCTIONAL_POSITIONS = [
    'Tenaga Pengajar',
    'Asisten Ahli',
    'Lektor',
    'Lektor Kepala',
    'Guru Besar',
] as const;

type EducationEntry = {
    degree: string;
    field: string;
    institution: string;
    year: string;
};

type PositionEntry = {
    role: string;
    unit: string;
    period: string;
};

type PositionFormRow = {
    role: string;
    unit: string;
    periodStart: string;
    periodEnd: string;
    isCurrent: boolean;
};

function parsePeriodRange(period: string): {
    periodStart: string;
    periodEnd: string;
    isCurrent: boolean;
} {
    const trimmed = period.trim();
    if (!trimmed) {
        return { periodStart: '', periodEnd: '', isCurrent: false };
    }
    const parts = trimmed.split(/\s*[-–—]\s*/);
    const start = parts[0]?.trim() ?? '';
    const endRaw = parts.slice(1).join(' - ').trim();
    if (/sekarang|present|kini/i.test(endRaw)) {
        return { periodStart: start, periodEnd: '', isCurrent: true };
    }
    return { periodStart: start, periodEnd: endRaw, isCurrent: false };
}

function formatPositionPeriod(row: PositionFormRow): string {
    const start = row.periodStart.trim();
    const end = row.periodEnd.trim();
    if (!start && !end && !row.isCurrent) return '';
    if (row.isCurrent) {
        return start ? `${start} - Sekarang` : 'Sekarang';
    }
    if (start && end) return `${start} - ${end}`;
    return start || end;
}

type CmsLecturer = {
    id: number;
    name: string;
    heldPositions: string[];
    studyProgram: string;
    functionalPosition: string;
    expertise: string[];
    educationHistory: EducationEntry[];
    positionsHeld: PositionEntry[];
    sintaUrl: string;
    scholarUrl: string;
    scopusUrl: string;
    photo: string | null;
    sortOrder: number;
    isActive: boolean;
};

type CmsStaff = {
    id: number;
    name: string;
    heldPositions: string[];
    position: string;
    unit: string;
    email: string;
    photo: string | null;
    sortOrder: number;
    isActive: boolean;
};

type Props = {
    lecturers: CmsLecturer[];
    staffMembers: CmsStaff[];
    studyPrograms: string[];
};

const EDUCATION_DEGREES = ['S1', 'S2', 'S3', 'D3', 'D4', 'Profesi'] as const;

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const textareaClass =
    'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function HumanResourcesCmsPage({
    lecturers,
    staffMembers,
    studyPrograms,
}: Props) {
    const [tab, setTab] = useState<'dosen' | 'tendik'>('dosen');
    const [search, setSearch] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Modal Dosen
    const [lecturerModal, setLecturerModal] = useState(false);
    const [editingLecturer, setEditingLecturer] = useState<CmsLecturer | null>(
        null,
    );
    const [lecturerState, setLecturerState] = useState({
        name: '',
        study_program: studyPrograms[0] ?? 'Informatika',
        functional_position: 'Lektor',
        expertise: [] as string[],
        educations: [] as EducationEntry[],
        positions: [] as PositionFormRow[],
        sinta_url: '',
        scholar_url: '',
        scopus_url: '',
        sort_order: 0,
        is_active: true,
        photo_file: null as File | null,
        remove_photo: false,
    });

    // Modal Tendik
    const [staffModal, setStaffModal] = useState(false);
    const [editingStaff, setEditingStaff] = useState<CmsStaff | null>(null);
    const [staffState, setStaffState] = useState({
        name: '',
        position: '',
        unit: 'Subbagian Tata Usaha',
        email: '',
        sort_order: 0,
        is_active: true,
        photo_file: null as File | null,
        remove_photo: false,
    });

    // Hapus
    const [deleteTarget, setDeleteTarget] = useState<{
        url: string;
        label: string;
        title: string;
        heldPositions: string[];
    } | null>(null);
    const [deleting, setDeleting] = useState(false);

    const filteredLecturers = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return lecturers;
        return lecturers.filter(
            (l) =>
                l.name.toLowerCase().includes(q) ||
                l.studyProgram.toLowerCase().includes(q) ||
                l.functionalPosition.toLowerCase().includes(q),
        );
    }, [lecturers, search]);

    const filteredStaff = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return staffMembers;
        return staffMembers.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                s.position.toLowerCase().includes(q) ||
                s.unit.toLowerCase().includes(q),
        );
    }, [staffMembers, search]);

    const openCreateLecturer = () => {
        setEditingLecturer(null);
        setErrors({});
        setLecturerState({
            name: '',
            study_program: studyPrograms[0] ?? 'Informatika',
            functional_position: 'Lektor',
            expertise: [] as string[],
            educations: [] as EducationEntry[],
            positions: [] as PositionFormRow[],
            sinta_url: '',
            scholar_url: '',
            scopus_url: '',
            sort_order: lecturers.length + 1,
            is_active: true,
            photo_file: null,
            remove_photo: false,
        });
        setLecturerModal(true);
    };

    const openEditLecturer = (l: CmsLecturer) => {
        setEditingLecturer(l);
        setErrors({});
        setLecturerState({
            name: l.name,
            study_program: studyPrograms.includes(l.studyProgram)
                ? l.studyProgram
                : (studyPrograms[0] ?? 'Informatika'),
            functional_position: l.functionalPosition,
            expertise: l.expertise,
            educations: l.educationHistory.map((e) => ({
                degree: e.degree,
                field: e.field,
                institution: e.institution,
                year: e.year,
            })),
            positions: l.positionsHeld.map((p) => ({
                role: p.role,
                unit: p.unit,
                ...parsePeriodRange(p.period),
            })),
            sinta_url: l.sintaUrl,
            scholar_url: l.scholarUrl,
            scopus_url: l.scopusUrl,
            sort_order: l.sortOrder,
            is_active: l.isActive,
            photo_file: null,
            remove_photo: false,
        });
        setLecturerModal(true);
    };

    const submitLecturer = (e: FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});

        const data = new FormData();
        data.append('name', lecturerState.name);
        data.append('study_program', lecturerState.study_program);
        data.append('functional_position', lecturerState.functional_position);
        const serializedPositions = lecturerState.positions
            .filter(
                (p) =>
                    p.role.trim() !== '' ||
                    p.unit.trim() !== '' ||
                    formatPositionPeriod(p) !== '',
            )
            .map(
                (p) =>
                    `${p.role.trim()} | ${p.unit.trim()} | ${formatPositionPeriod(p)}`,
            )
            .join('\n');

        const serializedEducations = lecturerState.educations
            .filter(
                (ed) =>
                    ed.degree.trim() !== '' ||
                    ed.field.trim() !== '' ||
                    ed.institution.trim() !== '' ||
                    ed.year.trim() !== '',
            )
            .map(
                (ed) =>
                    `${ed.degree.trim()} | ${ed.field.trim()} | ${ed.institution.trim()} | ${ed.year.trim()}`,
            )
            .join('\n');

        const serializedExpertise = lecturerState.expertise
            .map((item) => item.trim())
            .filter(Boolean)
            .join(', ');

        data.append('expertise_text', serializedExpertise);
        data.append('education_text', serializedEducations);
        data.append('positions_text', serializedPositions);
        if (lecturerState.sinta_url.trim()) {
            data.append('sinta_url', lecturerState.sinta_url.trim());
        }
        if (lecturerState.scholar_url.trim()) {
            data.append('scholar_url', lecturerState.scholar_url.trim());
        }
        if (lecturerState.scopus_url.trim()) {
            data.append('scopus_url', lecturerState.scopus_url.trim());
        }
        data.append('sort_order', String(lecturerState.sort_order));
        data.append('is_active', lecturerState.is_active ? '1' : '0');
        if (lecturerState.photo_file) {
            data.append('photo_file', lecturerState.photo_file);
        }
        if (lecturerState.remove_photo) {
            data.append('remove_photo', '1');
        }

        const url = editingLecturer
            ? `/sdm/dosen/${editingLecturer.id}`
            : '/sdm/dosen';
        if (editingLecturer) {
            data.append('_method', 'put');
        }

        router.post(url, data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => setErrors(err),
            onSuccess: () => setLecturerModal(false),
            onFinish: () => setSubmitting(false),
        });
    };

    const openCreateStaff = () => {
        setEditingStaff(null);
        setErrors({});
        setStaffState({
            name: '',
            position: '',
            unit: 'Subbagian Tata Usaha',
            email: '',
            sort_order: staffMembers.length + 1,
            is_active: true,
            photo_file: null,
            remove_photo: false,
        });
        setStaffModal(true);
    };

    const openEditStaff = (s: CmsStaff) => {
        setEditingStaff(s);
        setErrors({});
        setStaffState({
            name: s.name,
            position: s.position,
            unit: s.unit,
            email: s.email,
            sort_order: s.sortOrder,
            is_active: s.isActive,
            photo_file: null,
            remove_photo: false,
        });
        setStaffModal(true);
    };

    const submitStaff = (e: FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});

        const data = new FormData();
        data.append('name', staffState.name);
        data.append('position', staffState.position);
        data.append('unit', staffState.unit);
        if (staffState.email.trim()) {
            data.append('email', staffState.email.trim());
        }
        data.append('sort_order', String(staffState.sort_order));
        data.append('is_active', staffState.is_active ? '1' : '0');
        if (staffState.photo_file) {
            data.append('photo_file', staffState.photo_file);
        }
        if (staffState.remove_photo) {
            data.append('remove_photo', '1');
        }

        const url = editingStaff
            ? `/sdm/tendik/${editingStaff.id}`
            : '/sdm/tendik';
        if (editingStaff) {
            data.append('_method', 'put');
        }

        router.post(url, data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => setErrors(err),
            onSuccess: () => setStaffModal(false),
            onFinish: () => setSubmitting(false),
        });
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

    return (
        <>
            <Head title="Sumber Daya Manusia" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Sumber Daya Manusia
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Kelola direktori Dosen (beserta tautan SINTA, Google
                            Scholar, Scopus) dan Tenaga Kependidikan
                        </p>
                    </div>
                    <Button
                        onClick={
                            tab === 'dosen'
                                ? openCreateLecturer
                                : openCreateStaff
                        }
                        className="w-fit gap-1.5"
                    >
                        <Plus className="size-4" />
                        {tab === 'dosen'
                            ? 'Tambah Dosen'
                            : 'Tambah Tenaga Kependidikan'}
                    </Button>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="inline-flex w-fit rounded-lg border border-primary/20 bg-primary-soft/50 p-1">
                        <button
                            type="button"
                            onClick={() => setTab('dosen')}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                                tab === 'dosen'
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'text-primary/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <GraduationCap className="size-4" />
                            Dosen ({lecturers.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('tendik')}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                                tab === 'tendik'
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'text-primary/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <Users className="size-4" />
                            Tenaga Kependidikan ({staffMembers.length})
                        </button>
                    </div>

                    <div className="relative w-full sm:w-64">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama atau unit..."
                            className="pl-9"
                        />
                    </div>
                </div>

                {tab === 'dosen' ? (
                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[740px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Nama Dosen</th>
                                    <th className="px-4 py-3">Program Studi</th>
                                    <th className="px-4 py-3">
                                        Profil Akademik
                                    </th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredLecturers.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada data dosen di database
                                            (halaman publik masih menampilkan
                                            data bawaan hingga dosen
                                            ditambahkan).
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLecturers.map((l) => (
                                        <tr
                                            key={l.id}
                                            className="transition-colors"
                                        >
                                            <td className="px-4 py-3">
                                                <p className="text-[15px] leading-snug font-semibold text-foreground">
                                                    {l.name}
                                                </p>
                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                    {l.functionalPosition}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {l.studyProgram}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap gap-1">
                                                    {l.sintaUrl && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="bg-primary-soft text-[11px] text-primary"
                                                        >
                                                            SINTA
                                                        </Badge>
                                                    )}
                                                    {l.scholarUrl && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="bg-primary-soft text-[11px] text-primary"
                                                        >
                                                            Scholar
                                                        </Badge>
                                                    )}
                                                    {l.scopusUrl && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="bg-primary-soft text-[11px] text-primary"
                                                        >
                                                            Scopus
                                                        </Badge>
                                                    )}
                                                    {!l.sintaUrl &&
                                                        !l.scholarUrl &&
                                                        !l.scopusUrl && (
                                                            <span className="text-xs text-muted-foreground">
                                                                —
                                                            </span>
                                                        )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        l.isActive
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {l.isActive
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
                                                            openEditLecturer(l)
                                                        }
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                url: `/sdm/dosen/${l.id}`,
                                                                label: 'Dosen',
                                                                title: l.name,
                                                                heldPositions:
                                                                    l.heldPositions,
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
                ) : (
                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[680px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Nama</th>
                                    <th className="px-4 py-3">Unit Kerja</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredStaff.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada data tenaga kependidikan.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredStaff.map((s) => (
                                        <tr
                                            key={s.id}
                                            className="transition-colors"
                                        >
                                            <td className="px-4 py-3">
                                                <p className="text-[15px] leading-snug font-semibold text-foreground">
                                                    {s.name}
                                                </p>
                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                    {s.position}
                                                    {s.email
                                                        ? ` · ${s.email}`
                                                        : ''}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {s.unit}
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
                                                        onClick={() =>
                                                            openEditStaff(s)
                                                        }
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                url: `/sdm/tendik/${s.id}`,
                                                                label: 'Tenaga Kependidikan',
                                                                title: s.name,
                                                                heldPositions:
                                                                    s.heldPositions,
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
                )}
            </div>

            {/* Modal Dosen */}
            <Dialog open={lecturerModal} onOpenChange={setLecturerModal}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingLecturer ? 'Ubah Dosen' : 'Tambah Dosen'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitLecturer} className="min-w-0 space-y-4">
                        <div className="grid items-start gap-4 sm:grid-cols-2">
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <Label htmlFor="lec-name">
                                    Nama Lengkap &amp; Gelar
                                </Label>
                                <Input
                                    id="lec-name"
                                    value={lecturerState.name}
                                    onChange={(e) =>
                                        setLecturerState((p) => ({
                                            ...p,
                                            name: e.target.value,
                                        }))
                                    }
                                    required
                                />
                                <InputError message={errors.name} />
                            </div>
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <Label htmlFor="lec-prodi">Program Studi</Label>
                                <select
                                    id="lec-prodi"
                                    value={lecturerState.study_program}
                                    onChange={(e) =>
                                        setLecturerState((p) => ({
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
                                <InputError message={errors.study_program} />
                            </div>
                        </div>

                        <div className="grid items-start gap-4 sm:grid-cols-2">
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <Label htmlFor="lec-pos">
                                    Jabatan Fungsional
                                </Label>
                                <select
                                    id="lec-pos"
                                    value={lecturerState.functional_position}
                                    onChange={(e) =>
                                        setLecturerState((p) => ({
                                            ...p,
                                            functional_position: e.target.value,
                                        }))
                                    }
                                    required
                                    className={selectClass}
                                >
                                    {lecturerState.functional_position &&
                                        !FUNCTIONAL_POSITIONS.includes(
                                            lecturerState.functional_position as (typeof FUNCTIONAL_POSITIONS)[number],
                                        ) && (
                                            <option
                                                value={
                                                    lecturerState.functional_position
                                                }
                                            >
                                                {
                                                    lecturerState.functional_position
                                                }
                                            </option>
                                        )}
                                    {FUNCTIONAL_POSITIONS.map((pos) => (
                                        <option key={pos} value={pos}>
                                            {pos}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <Label htmlFor="lec-photo">
                                    Unggah Foto (opsional, maks. 5 MB)
                                </Label>
                                <Input
                                    id="lec-photo"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={async (e) => {
                                        const file = await convertImageToWebp(
                                            e.target.files?.[0] ?? null,
                                            800,
                                        );
                                        setLecturerState((p) => ({
                                            ...p,
                                            photo_file: file,
                                            remove_photo: false,
                                        }));
                                    }}
                                />
                                <CurrentImagePreview
                                    imageUrl={editingLecturer?.photo}
                                    pendingFile={lecturerState.photo_file}
                                    alt={lecturerState.name || 'Foto dosen'}
                                    label="Foto dosen tersimpan"
                                    removeId="lec-rm-photo"
                                    removeChecked={lecturerState.remove_photo}
                                    removeLabel="Hapus foto saat ini"
                                    onRemoveChange={(checked) =>
                                        setLecturerState((p) => ({
                                            ...p,
                                            remove_photo: checked,
                                        }))
                                    }
                                />
                                <InputError message={errors.photo_file} />
                            </div>
                        </div>

                        <StringListField
                            label="Bidang Keahlian"
                            addLabel="Tambah Keahlian"
                            items={lecturerState.expertise}
                            onChange={(items) =>
                                setLecturerState((p) => ({
                                    ...p,
                                    expertise: items,
                                }))
                            }
                            placeholder="Contoh: Kecerdasan Buatan"
                            emptyText='Belum ada bidang keahlian. Klik "Tambah Keahlian" untuk menambahkan.'
                        />

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-1.5">
                                <Label htmlFor="lec-sinta">Tautan SINTA</Label>
                                <Input
                                    id="lec-sinta"
                                    type="url"
                                    value={lecturerState.sinta_url}
                                    onChange={(e) =>
                                        setLecturerState((p) => ({
                                            ...p,
                                            sinta_url: e.target.value,
                                        }))
                                    }
                                    placeholder="https://sinta.kemdikbud.go.id/..."
                                />
                                <InputError message={errors.sinta_url} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="lec-scholar">
                                    Google Scholar
                                </Label>
                                <Input
                                    id="lec-scholar"
                                    type="url"
                                    value={lecturerState.scholar_url}
                                    onChange={(e) =>
                                        setLecturerState((p) => ({
                                            ...p,
                                            scholar_url: e.target.value,
                                        }))
                                    }
                                    placeholder="https://scholar.google.com/..."
                                />
                                <InputError message={errors.scholar_url} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="lec-scopus">Scopus</Label>
                                <Input
                                    id="lec-scopus"
                                    type="url"
                                    value={lecturerState.scopus_url}
                                    onChange={(e) =>
                                        setLecturerState((p) => ({
                                            ...p,
                                            scopus_url: e.target.value,
                                        }))
                                    }
                                    placeholder="https://www.scopus.com/..."
                                />
                                <InputError message={errors.scopus_url} />
                            </div>
                        </div>

                        <div className="cms-subpanel min-w-0 space-y-2.5 rounded-xl border border-border/80 p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <Label className="text-sm font-semibold">
                                    Riwayat Pendidikan
                                </Label>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="gap-1.5"
                                    onClick={() =>
                                        setLecturerState((p) => ({
                                            ...p,
                                            educations: [
                                                ...p.educations,
                                                {
                                                    degree: 'S2',
                                                    field: '',
                                                    institution: '',
                                                    year: '',
                                                },
                                            ],
                                        }))
                                    }
                                >
                                    <Plus className="size-3.5" />
                                    Tambah Pendidikan
                                </Button>
                            </div>

                            {lecturerState.educations.length === 0 ? (
                                <p className="rounded-lg border border-dashed border-border/80 px-3 py-3 text-center text-xs text-muted-foreground">
                                    Belum ada riwayat pendidikan. Klik
                                    &ldquo;Tambah Pendidikan&rdquo; untuk
                                    menambahkan.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {lecturerState.educations.map((ed, idx) => (
                                        <div
                                            key={idx}
                                            className="space-y-2.5 rounded-lg border border-border bg-card p-3"
                                        >
                                            {/* Baris 1: Jenjang & Tahun */}
                                            <div className="flex items-end gap-2">
                                                <div className="grid w-28 shrink-0 gap-1">
                                                    <Label
                                                        htmlFor={`lec-edu-deg-${idx}`}
                                                        className="text-xs text-muted-foreground"
                                                    >
                                                        Jenjang
                                                    </Label>
                                                    <select
                                                        id={`lec-edu-deg-${idx}`}
                                                        value={ed.degree}
                                                        onChange={(e) => {
                                                            const next = [
                                                                ...lecturerState.educations,
                                                            ];
                                                            next[idx] = {
                                                                ...next[idx],
                                                                degree: e.target
                                                                    .value,
                                                            };
                                                            setLecturerState(
                                                                (p) => ({
                                                                    ...p,
                                                                    educations:
                                                                        next,
                                                                }),
                                                            );
                                                        }}
                                                        className={selectClass}
                                                    >
                                                        {ed.degree &&
                                                            !EDUCATION_DEGREES.includes(
                                                                ed.degree as (typeof EDUCATION_DEGREES)[number],
                                                            ) && (
                                                                <option
                                                                    value={
                                                                        ed.degree
                                                                    }
                                                                >
                                                                    {ed.degree}
                                                                </option>
                                                            )}
                                                        {EDUCATION_DEGREES.map(
                                                            (deg) => (
                                                                <option
                                                                    key={deg}
                                                                    value={deg}
                                                                >
                                                                    {deg}
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                </div>
                                                <div className="grid flex-1 gap-1">
                                                    <Label
                                                        htmlFor={`lec-edu-year-${idx}`}
                                                        className="text-xs text-muted-foreground"
                                                    >
                                                        Tahun Lulus
                                                    </Label>
                                                    <Input
                                                        id={`lec-edu-year-${idx}`}
                                                        value={ed.year}
                                                        onChange={(e) => {
                                                            const next = [
                                                                ...lecturerState.educations,
                                                            ];
                                                            next[idx] = {
                                                                ...next[idx],
                                                                year: e.target
                                                                    .value,
                                                            };
                                                            setLecturerState(
                                                                (p) => ({
                                                                    ...p,
                                                                    educations:
                                                                        next,
                                                                }),
                                                            );
                                                        }}
                                                        placeholder="2021"
                                                    />
                                                </div>
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    title="Hapus pendidikan"
                                                    className="shrink-0 text-destructive hover:text-destructive"
                                                    onClick={() =>
                                                        setLecturerState(
                                                            (p) => ({
                                                                ...p,
                                                                educations:
                                                                    p.educations.filter(
                                                                        (
                                                                            _,
                                                                            i,
                                                                        ) =>
                                                                            i !==
                                                                            idx,
                                                                    ),
                                                            }),
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>

                                            {/* Baris 2: Bidang / Program Studi */}
                                            <div className="grid gap-1">
                                                <Label
                                                    htmlFor={`lec-edu-field-${idx}`}
                                                    className="text-xs text-muted-foreground"
                                                >
                                                    Bidang / Program Studi
                                                </Label>
                                                <Input
                                                    id={`lec-edu-field-${idx}`}
                                                    value={ed.field}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...lecturerState.educations,
                                                        ];
                                                        next[idx] = {
                                                            ...next[idx],
                                                            field: e.target
                                                                .value,
                                                        };
                                                        setLecturerState(
                                                            (p) => ({
                                                                ...p,
                                                                educations:
                                                                    next,
                                                            }),
                                                        );
                                                    }}
                                                    placeholder="Contoh: Ilmu Komputer"
                                                />
                                            </div>

                                            {/* Baris 3: Kampus / Universitas */}
                                            <div className="grid gap-1">
                                                <Label
                                                    htmlFor={`lec-edu-inst-${idx}`}
                                                    className="text-xs text-muted-foreground"
                                                >
                                                    Kampus / Perguruan Tinggi
                                                </Label>
                                                <Input
                                                    id={`lec-edu-inst-${idx}`}
                                                    value={ed.institution}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...lecturerState.educations,
                                                        ];
                                                        next[idx] = {
                                                            ...next[idx],
                                                            institution:
                                                                e.target.value,
                                                        };
                                                        setLecturerState(
                                                            (p) => ({
                                                                ...p,
                                                                educations:
                                                                    next,
                                                            }),
                                                        );
                                                    }}
                                                    placeholder="Contoh: Universitas Indonesia"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="cms-subpanel min-w-0 space-y-2.5 rounded-xl border border-border/80 p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <Label className="text-sm font-semibold">
                                    Riwayat Jabatan
                                </Label>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="gap-1.5"
                                    onClick={() =>
                                        setLecturerState((p) => ({
                                            ...p,
                                            positions: [
                                                ...p.positions,
                                                {
                                                    role: '',
                                                    unit: '',
                                                    periodStart: '',
                                                    periodEnd: '',
                                                    isCurrent: false,
                                                },
                                            ],
                                        }))
                                    }
                                >
                                    <Plus className="size-3.5" />
                                    Tambah Jabatan
                                </Button>
                            </div>

                            {lecturerState.positions.length === 0 ? (
                                <p className="rounded-lg border border-dashed border-border/80 px-3 py-3 text-center text-xs text-muted-foreground">
                                    Belum ada riwayat jabatan. Klik &ldquo;Tambah
                                    Jabatan&rdquo; untuk menambahkan.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {lecturerState.positions.map((pos, idx) => (
                                        <div
                                            key={idx}
                                            className="space-y-2.5 rounded-lg border border-border bg-card p-3"
                                        >
                                            {/* Baris 1: Jabatan */}
                                            <div className="flex items-end gap-2">
                                                <div className="grid flex-1 gap-1">
                                                    <Label
                                                        htmlFor={`lec-pos-role-${idx}`}
                                                        className="text-xs text-muted-foreground"
                                                    >
                                                        Jabatan
                                                    </Label>
                                                    <Input
                                                        id={`lec-pos-role-${idx}`}
                                                        value={pos.role}
                                                        onChange={(e) => {
                                                            const next = [
                                                                ...lecturerState.positions,
                                                            ];
                                                            next[idx] = {
                                                                ...next[idx],
                                                                role: e.target
                                                                    .value,
                                                            };
                                                            setLecturerState(
                                                                (p) => ({
                                                                    ...p,
                                                                    positions:
                                                                        next,
                                                                }),
                                                            );
                                                        }}
                                                        placeholder="Contoh: Kepala Program Studi"
                                                    />
                                                </div>
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    title="Hapus jabatan"
                                                    className="shrink-0 text-destructive hover:text-destructive"
                                                    onClick={() =>
                                                        setLecturerState(
                                                            (p) => ({
                                                                ...p,
                                                                positions:
                                                                    p.positions.filter(
                                                                        (
                                                                            _,
                                                                            i,
                                                                        ) =>
                                                                            i !==
                                                                            idx,
                                                                    ),
                                                            }),
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>

                                            {/* Baris 2: Unit */}
                                            <div className="grid gap-1">
                                                <Label
                                                    htmlFor={`lec-pos-unit-${idx}`}
                                                    className="text-xs text-muted-foreground"
                                                >
                                                    Unit
                                                </Label>
                                                <Input
                                                    id={`lec-pos-unit-${idx}`}
                                                    value={pos.unit}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...lecturerState.positions,
                                                        ];
                                                        next[idx] = {
                                                            ...next[idx],
                                                            unit: e.target
                                                                .value,
                                                        };
                                                        setLecturerState(
                                                            (p) => ({
                                                                ...p,
                                                                positions: next,
                                                            }),
                                                        );
                                                    }}
                                                    placeholder="Contoh: Informatika"
                                                />
                                            </div>

                                            {/* Baris 3: Periode (rentang waktu) */}
                                            <div className="grid gap-1">
                                                <Label className="text-xs text-muted-foreground">
                                                    Periode
                                                </Label>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Input
                                                        value={pos.periodStart}
                                                        onChange={(e) => {
                                                            const next = [
                                                                ...lecturerState.positions,
                                                            ];
                                                            next[idx] = {
                                                                ...next[idx],
                                                                periodStart:
                                                                    e.target
                                                                        .value,
                                                            };
                                                            setLecturerState(
                                                                (p) => ({
                                                                    ...p,
                                                                    positions:
                                                                        next,
                                                                }),
                                                            );
                                                        }}
                                                        placeholder="Mulai (2025)"
                                                        className="w-28"
                                                    />
                                                    <span className="text-xs font-medium text-muted-foreground">
                                                        s.d.
                                                    </span>
                                                    <Input
                                                        value={
                                                            pos.isCurrent
                                                                ? 'Sekarang'
                                                                : pos.periodEnd
                                                        }
                                                        disabled={pos.isCurrent}
                                                        onChange={(e) => {
                                                            const next = [
                                                                ...lecturerState.positions,
                                                            ];
                                                            next[idx] = {
                                                                ...next[idx],
                                                                periodEnd:
                                                                    e.target
                                                                        .value,
                                                            };
                                                            setLecturerState(
                                                                (p) => ({
                                                                    ...p,
                                                                    positions:
                                                                        next,
                                                                }),
                                                            );
                                                        }}
                                                        placeholder="Selesai (2029)"
                                                        className="w-28"
                                                    />
                                                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-foreground">
                                                        <Checkbox
                                                            checked={
                                                                pos.isCurrent
                                                            }
                                                            onCheckedChange={(
                                                                checked,
                                                            ) => {
                                                                const next = [
                                                                    ...lecturerState.positions,
                                                                ];
                                                                next[idx] = {
                                                                    ...next[
                                                                        idx
                                                                    ],
                                                                    isCurrent:
                                                                        checked ===
                                                                        true,
                                                                };
                                                                setLecturerState(
                                                                    (p) => ({
                                                                        ...p,
                                                                        positions:
                                                                            next,
                                                                    }),
                                                                );
                                                            }}
                                                        />
                                                        <span>Sekarang</span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="lec-active"
                                checked={lecturerState.is_active}
                                onCheckedChange={(checked) =>
                                    setLecturerState((p) => ({
                                        ...p,
                                        is_active: checked === true,
                                    }))
                                }
                            />
                            <Label
                                htmlFor="lec-active"
                                className="font-normal"
                            >
                                Tampilkan di direktori dosen publik
                            </Label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setLecturerModal(false)}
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

            {/* Modal Tenaga Kependidikan */}
            <Dialog open={staffModal} onOpenChange={setStaffModal}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingStaff
                                ? 'Ubah Tenaga Kependidikan'
                                : 'Tambah Tenaga Kependidikan'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitStaff} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="st-name">Nama Lengkap</Label>
                            <Input
                                id="st-name"
                                value={staffState.name}
                                onChange={(e) =>
                                    setStaffState((p) => ({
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
                                <Label htmlFor="st-pos">Jabatan / Peran</Label>
                                <Input
                                    id="st-pos"
                                    value={staffState.position}
                                    onChange={(e) =>
                                        setStaffState((p) => ({
                                            ...p,
                                            position: e.target.value,
                                        }))
                                    }
                                    required
                                    placeholder="Staf Akademik / Teknisi Laboratorium"
                                />
                                <InputError message={errors.position} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="st-unit">Unit Kerja</Label>
                                <Input
                                    id="st-unit"
                                    value={staffState.unit}
                                    onChange={(e) =>
                                        setStaffState((p) => ({
                                            ...p,
                                            unit: e.target.value,
                                        }))
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="st-email">
                                    Email (opsional)
                                </Label>
                                <Input
                                    id="st-email"
                                    type="email"
                                    value={staffState.email}
                                    onChange={(e) =>
                                        setStaffState((p) => ({
                                            ...p,
                                            email: e.target.value,
                                        }))
                                    }
                                />
                                <InputError message={errors.email} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="st-photo">
                                    Unggah Foto (opsional)
                                </Label>
                                <Input
                                    id="st-photo"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={async (e) => {
                                        const file = await convertImageToWebp(
                                            e.target.files?.[0] ?? null,
                                            800,
                                        );
                                        setStaffState((p) => ({
                                            ...p,
                                            photo_file: file,
                                            remove_photo: false,
                                        }));
                                    }}
                                />
                                <CurrentImagePreview
                                    imageUrl={editingStaff?.photo}
                                    pendingFile={staffState.photo_file}
                                    alt={staffState.name || 'Foto tendik'}
                                    label="Foto tersimpan"
                                    removeId="st-rm-photo"
                                    removeChecked={staffState.remove_photo}
                                    removeLabel="Hapus foto saat ini"
                                    onRemoveChange={(checked) =>
                                        setStaffState((p) => ({
                                            ...p,
                                            remove_photo: checked,
                                        }))
                                    }
                                />
                                <InputError message={errors.photo_file} />
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="st-active"
                                checked={staffState.is_active}
                                onCheckedChange={(checked) =>
                                    setStaffState((p) => ({
                                        ...p,
                                        is_active: checked === true,
                                    }))
                                }
                            />
                            <Label htmlFor="st-active" className="font-normal">
                                Tampilkan di halaman publik
                            </Label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setStaffModal(false)}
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

            {/* Modal Hapus */}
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
                    {deleteTarget && deleteTarget.heldPositions.length > 0 && (
                        <div className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200">
                            <p className="font-semibold">
                                Orang ini sedang menjabat sebagai:
                            </p>
                            <ul className="mt-1 list-disc pl-5">
                                {deleteTarget.heldPositions.map((title) => (
                                    <li key={title}>{title}</li>
                                ))}
                            </ul>
                            <p className="mt-1.5 text-xs">
                                Jika dihapus, jabatan tersebut di Struktur
                                Organisasi menjadi kosong.
                            </p>
                        </div>
                    )}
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

HumanResourcesCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Sumber Daya Manusia', href: '/cms/sdm' },
    ],
};
