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

type CmsLecturer = {
    id: number;
    name: string;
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
        expertise_text: '',
        education_text: '',
        positions_text: '',
        sinta_url: '',
        scholar_url: '',
        scopus_url: '',
        sort_order: 0,
        is_active: true,
        photo_file: null as File | null,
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
    });

    // Hapus
    const [deleteTarget, setDeleteTarget] = useState<{
        url: string;
        label: string;
        title: string;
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
            expertise_text: '',
            education_text: '',
            positions_text: '',
            sinta_url: '',
            scholar_url: '',
            scopus_url: '',
            sort_order: lecturers.length + 1,
            is_active: true,
            photo_file: null,
        });
        setLecturerModal(true);
    };

    const openEditLecturer = (l: CmsLecturer) => {
        setEditingLecturer(l);
        setErrors({});
        setLecturerState({
            name: l.name,
            study_program: l.studyProgram,
            functional_position: l.functionalPosition,
            expertise_text: l.expertise.join(', '),
            education_text: l.educationHistory
                .map(
                    (e) =>
                        `${e.degree} | ${e.field} | ${e.institution} | ${e.year}`,
                )
                .join('\n'),
            positions_text: l.positionsHeld
                .map((p) => `${p.role} | ${p.unit} | ${p.period}`)
                .join('\n'),
            sinta_url: l.sintaUrl,
            scholar_url: l.scholarUrl,
            scopus_url: l.scopusUrl,
            sort_order: l.sortOrder,
            is_active: l.isActive,
            photo_file: null,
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
        data.append('expertise_text', lecturerState.expertise_text);
        data.append('education_text', lecturerState.education_text);
        data.append('positions_text', lecturerState.positions_text);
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

                    <form onSubmit={submitLecturer} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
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
                            <div className="grid gap-1.5">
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
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="lec-pos">
                                    Jabatan Fungsional
                                </Label>
                                <Input
                                    id="lec-pos"
                                    value={lecturerState.functional_position}
                                    onChange={(e) =>
                                        setLecturerState((p) => ({
                                            ...p,
                                            functional_position: e.target.value,
                                        }))
                                    }
                                    required
                                    placeholder="Guru Besar / Lektor Kepala / Lektor / Asisten Ahli"
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="lec-photo">
                                    Unggah Foto (opsional, maks. 5 MB)
                                </Label>
                                <Input
                                    id="lec-photo"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) =>
                                        setLecturerState((p) => ({
                                            ...p,
                                            photo_file:
                                                e.target.files?.[0] ?? null,
                                        }))
                                    }
                                />
                                <InputError message={errors.photo_file} />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="lec-exp">
                                Bidang Keahlian (pisahkan dengan koma)
                            </Label>
                            <Input
                                id="lec-exp"
                                value={lecturerState.expertise_text}
                                onChange={(e) =>
                                    setLecturerState((p) => ({
                                        ...p,
                                        expertise_text: e.target.value,
                                    }))
                                }
                                placeholder="Kecerdasan Buatan, Rekayasa Perangkat Lunak"
                            />
                        </div>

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

                        <div className="grid gap-1.5">
                            <Label htmlFor="lec-edu">
                                Riwayat Pendidikan (1 baris per jenjang: Jenjang
                                | Bidang | Kampus | Tahun)
                            </Label>
                            <textarea
                                id="lec-edu"
                                value={lecturerState.education_text}
                                onChange={(e) =>
                                    setLecturerState((p) => ({
                                        ...p,
                                        education_text: e.target.value,
                                    }))
                                }
                                className={textareaClass}
                                placeholder="S3 | Ilmu Komputer | UI | 2021"
                            />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="lec-roles">
                                Riwayat Jabatan (1 baris: Jabatan | Unit |
                                Periode)
                            </Label>
                            <textarea
                                id="lec-roles"
                                value={lecturerState.positions_text}
                                onChange={(e) =>
                                    setLecturerState((p) => ({
                                        ...p,
                                        positions_text: e.target.value,
                                    }))
                                }
                                className={textareaClass}
                                placeholder="Ketua Program Studi | Informatika | 2023–Sekarang"
                            />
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
                                    onChange={(e) =>
                                        setStaffState((p) => ({
                                            ...p,
                                            photo_file:
                                                e.target.files?.[0] ?? null,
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
