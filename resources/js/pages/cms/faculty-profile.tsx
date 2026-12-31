import { Head, router, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
    CategoryManagerDialog,
    type CmsCategoryItem,
} from '@/components/cms/category-manager-dialog';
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

type TimelineEntry = {
    year: string;
    title: string;
    description: string;
};

type SiteSettingsFormProps = {
    address: string;
    phone: string;
    email: string;
    mapsQuery: string;
    mapsUrl: string;
    instagramUrl: string;
    youtubeUrl: string;
    facebookUrl: string;
    tiktokUrl: string;
    pmbUrl: string;
    ppidUrl: string;
    studentCount: number;
    deanLecturerId: number | null;
    deanName: string;
    deanPhoto: string | null;
    deanGreeting: string;
    profileVideoYoutubeId: string;
    aboutHistory: string;
    aboutVision: string;
    aboutMission: string[];
    aboutObjectives: string[];
    aboutTimeline: TimelineEntry[];
    aboutStrategicTargets?: string[];
};

type CmsPartner = {
    id: number;
    name: string;
    logo: string;
    logoPath: string;
    websiteUrl: string;
    sortOrder: number;
    isActive: boolean;
};

type CmsFacility = {
    id: number;
    name: string;
    description: string;
    category: string;
    image: string;
    imagePath: string;
    sortOrder: number;
    isActive: boolean;
};

type CmsFloorPlan = {
    id: number;
    title: string;
    description: string;
    image: string;
    imagePath: string;
    sortOrder: number;
    isActive: boolean;
};

type CmsDeanCandidate = {
    id: number;
    name: string;
    studyProgram: string;
    photo: string | null;
};

type Props = {
    settings: SiteSettingsFormProps;
    lecturers: CmsDeanCandidate[];
    partners: CmsPartner[];
    facilities: CmsFacility[];
    floorPlans: CmsFloorPlan[];
    facilityCategories: Record<string, string>;
    facilityCategoryItems: CmsCategoryItem[];
};

type TabKey = 'kontak' | 'mitra' | 'dekan' | 'sekilas' | 'fasilitas';

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const textareaClass =
    'flex min-h-[96px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function FacultyProfileCmsPage({
    settings,
    lecturers,
    partners,
    facilities,
    floorPlans,
    facilityCategories,
    facilityCategoryItems,
}: Props) {
    const [tab, setTab] = useState<TabKey>('kontak');

    // Tab 1: Kontak, Footer & Statistik Mahasiswa
    const contactForm = useForm({
        address: settings.address,
        phone: settings.phone,
        email: settings.email,
        maps_query: settings.mapsQuery,
        maps_url: settings.mapsUrl,
        instagram_url: settings.instagramUrl,
        youtube_url: settings.youtubeUrl,
        facebook_url: settings.facebookUrl,
        tiktok_url: settings.tiktokUrl,
        pmb_url: settings.pmbUrl,
        ppid_url: settings.ppidUrl,
        student_count: settings.studentCount,
    });

    // Tab 3: Sambutan Dekan & Video
    const deanForm = useForm({
        dean_lecturer_id: settings.deanLecturerId
            ? String(settings.deanLecturerId)
            : '',
        dean_greeting: settings.deanGreeting,
        profile_video_youtube_id: settings.profileVideoYoutubeId,
    });
    const selectedDean =
        lecturers.find((l) => String(l.id) === deanForm.data.dean_lecturer_id) ??
        null;

    // Tab 4: Sekilas FST
    const aboutForm = useForm({
        about_history: settings.aboutHistory,
        about_vision: settings.aboutVision,
        about_mission:
            settings.aboutMission.length > 0 ? settings.aboutMission : [''],
        about_objectives:
            settings.aboutObjectives.length > 0
                ? settings.aboutObjectives
                : [''],
        about_strategic_targets:
            settings.aboutStrategicTargets &&
            settings.aboutStrategicTargets.length > 0
                ? settings.aboutStrategicTargets
                : [''],
        about_timeline:
            settings.aboutTimeline.length > 0
                ? settings.aboutTimeline
                : [{ year: '', title: '', description: '' }],
    });

    const moveListItem = <T,>(items: T[], from: number, to: number): T[] => {
        if (to < 0 || to >= items.length) return items;
        const copy = [...items];
        const [moved] = copy.splice(from, 1);
        copy.splice(to, 0, moved);
        return copy;
    };

    // Tab 2: Mitra Kerja Sama
    const [partnerModal, setPartnerModal] = useState(false);
    const [editingPartner, setEditingPartner] = useState<CmsPartner | null>(
        null,
    );
    const [partnerState, setPartnerState] = useState({
        name: '',
        website_url: '',
        logo_file: null as File | null,
        sort_order: 0,
        is_active: true,
    });
    const [partnerSubmitting, setPartnerSubmitting] = useState(false);
    const [partnerErrors, setPartnerErrors] = useState<Record<string, string>>(
        {},
    );

    // Tab 5: Fasilitas
    const [facilityModal, setFacilityModal] = useState(false);
    const [editingFacility, setEditingFacility] = useState<CmsFacility | null>(
        null,
    );
    const [facilityState, setFacilityState] = useState({
        name: '',
        description: '',
        category: 'laboratorium',
        image_file: null as File | null,
        sort_order: 0,
        is_active: true,
    });
    const [facilitySubmitting, setFacilitySubmitting] = useState(false);
    const [facilityErrors, setFacilityErrors] = useState<
        Record<string, string>
    >({});

    // Tab 5b: Denah Lokasi Fasilitas
    const [floorPlanModal, setFloorPlanModal] = useState(false);
    const [editingFloorPlan, setEditingFloorPlan] =
        useState<CmsFloorPlan | null>(null);
    const [floorPlanState, setFloorPlanState] = useState({
        title: '',
        description: '',
        image_file: null as File | null,
        sort_order: 0,
        is_active: true,
    });
    const [floorPlanSubmitting, setFloorPlanSubmitting] = useState(false);
    const [floorPlanErrors, setFloorPlanErrors] = useState<
        Record<string, string>
    >({});

    // Hapus
    const [deleteTarget, setDeleteTarget] = useState<{
        url: string;
        label: string;
        title: string;
    } | null>(null);
    const [deleting, setDeleting] = useState(false);

    const submitContact = (e: FormEvent) => {
        e.preventDefault();
        contactForm.put('/profil-fakultas/pengaturan', {
            preserveScroll: true,
        });
    };

    const submitDean = (e: FormEvent) => {
        e.preventDefault();
        deanForm.put('/profil-fakultas/dekan', { preserveScroll: true });
    };

    const submitAbout = (e: FormEvent) => {
        e.preventDefault();
        aboutForm.put('/profil-fakultas/sekilas', { preserveScroll: true });
    };

    const openCreatePartner = () => {
        setEditingPartner(null);
        setPartnerErrors({});
        setPartnerState({
            name: '',
            website_url: '',
            logo_file: null,
            sort_order: partners.length + 1,
            is_active: true,
        });
        setPartnerModal(true);
    };

    const openEditPartner = (p: CmsPartner) => {
        setEditingPartner(p);
        setPartnerErrors({});
        setPartnerState({
            name: p.name,
            website_url: p.websiteUrl,
            logo_file: null,
            sort_order: p.sortOrder,
            is_active: p.isActive,
        });
        setPartnerModal(true);
    };

    const submitPartner = (e: FormEvent) => {
        e.preventDefault();
        setPartnerSubmitting(true);
        setPartnerErrors({});

        const data = new FormData();
        data.append('name', partnerState.name);
        if (partnerState.website_url.trim()) {
            data.append('website_url', partnerState.website_url.trim());
        }
        if (partnerState.logo_file) {
            data.append('logo_file', partnerState.logo_file);
        }
        data.append('sort_order', String(partnerState.sort_order));
        data.append('is_active', partnerState.is_active ? '1' : '0');

        const url = editingPartner
            ? `/profil-fakultas/mitra/${editingPartner.id}`
            : '/profil-fakultas/mitra';
        if (editingPartner) {
            data.append('_method', 'put');
        }

        router.post(url, data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => setPartnerErrors(err),
            onSuccess: () => setPartnerModal(false),
            onFinish: () => setPartnerSubmitting(false),
        });
    };

    const openCreateFacility = () => {
        setEditingFacility(null);
        setFacilityErrors({});
        setFacilityState({
            name: '',
            description: '',
            category: 'laboratorium',
            image_file: null,
            sort_order: facilities.length + 1,
            is_active: true,
        });
        setFacilityModal(true);
    };

    const openEditFacility = (f: CmsFacility) => {
        setEditingFacility(f);
        setFacilityErrors({});
        setFacilityState({
            name: f.name,
            description: f.description,
            category: f.category,
            image_file: null,
            sort_order: f.sortOrder,
            is_active: f.isActive,
        });
        setFacilityModal(true);
    };

    const submitFacility = (e: FormEvent) => {
        e.preventDefault();
        setFacilitySubmitting(true);
        setFacilityErrors({});

        const data = new FormData();
        data.append('name', facilityState.name);
        data.append('description', facilityState.description);
        data.append('category', facilityState.category);
        if (facilityState.image_file) {
            data.append('image_file', facilityState.image_file);
        }
        data.append('sort_order', String(facilityState.sort_order));
        data.append('is_active', facilityState.is_active ? '1' : '0');

        const url = editingFacility
            ? `/profil-fakultas/fasilitas/${editingFacility.id}`
            : '/profil-fakultas/fasilitas';
        if (editingFacility) {
            data.append('_method', 'put');
        }

        router.post(url, data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => setFacilityErrors(err),
            onSuccess: () => setFacilityModal(false),
            onFinish: () => setFacilitySubmitting(false),
        });
    };

    const openCreateFloorPlan = () => {
        setEditingFloorPlan(null);
        setFloorPlanErrors({});
        setFloorPlanState({
            title: '',
            description: '',
            image_file: null,
            sort_order: floorPlans.length + 1,
            is_active: true,
        });
        setFloorPlanModal(true);
    };

    const openEditFloorPlan = (fp: CmsFloorPlan) => {
        setEditingFloorPlan(fp);
        setFloorPlanErrors({});
        setFloorPlanState({
            title: fp.title,
            description: fp.description,
            image_file: null,
            sort_order: fp.sortOrder,
            is_active: fp.isActive,
        });
        setFloorPlanModal(true);
    };

    const submitFloorPlan = (e: FormEvent) => {
        e.preventDefault();
        setFloorPlanSubmitting(true);
        setFloorPlanErrors({});

        const data = new FormData();
        data.append('title', floorPlanState.title);
        data.append('description', floorPlanState.description);
        if (floorPlanState.image_file) {
            data.append('image_file', floorPlanState.image_file);
        }
        data.append('sort_order', String(floorPlanState.sort_order));
        data.append('is_active', floorPlanState.is_active ? '1' : '0');

        const url = editingFloorPlan
            ? `/profil-fakultas/denah/${editingFloorPlan.id}`
            : '/profil-fakultas/denah';
        if (editingFloorPlan) {
            data.append('_method', 'put');
        }

        router.post(url, data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => setFloorPlanErrors(err),
            onSuccess: () => setFloorPlanModal(false),
            onFinish: () => setFloorPlanSubmitting(false),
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

    const tabs: { key: TabKey; label: string }[] = [
        { key: 'kontak', label: 'Kontak & Footer' },
        { key: 'mitra', label: `Mitra Kerja Sama (${partners.length})` },
        { key: 'dekan', label: 'Sambutan Dekan' },
        { key: 'sekilas', label: 'Sekilas FST' },
        { key: 'fasilitas', label: `Fasilitas (${facilities.length})` },
    ];

    return (
        <>
            <Head title="Profil Fakultas" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Profil Fakultas &amp; Pengaturan Situs
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Kelola kontak footer, Google Maps, media sosial,
                            jumlah mahasiswa, mitra kerja sama, sambutan dekan,
                            sekilas FST, dan fasilitas
                        </p>
                    </div>
                    {tab === 'mitra' && (
                        <Button
                            onClick={openCreatePartner}
                            className="w-fit gap-1.5"
                        >
                            <Plus className="size-4" />
                            Tambah Mitra
                        </Button>
                    )}
                    {tab === 'fasilitas' && (
                        <div className="flex flex-wrap items-center gap-2">
                            <CategoryManagerDialog
                                group="fasilitas"
                                groupLabel="Fasilitas"
                                categories={facilityCategoryItems}
                            />
                            <Button
                                onClick={openCreateFacility}
                                className="w-fit gap-1.5"
                            >
                                <Plus className="size-4" />
                                Tambah Fasilitas
                            </Button>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap gap-1 rounded-lg border border-primary/20 bg-primary-soft/50 p-1">
                    {tabs.map((item) => (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => setTab(item.key)}
                            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                                tab === item.key
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'text-primary/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                {/* TAB 1: Kontak, Footer & Statistik Mahasiswa */}
                {tab === 'kontak' && (
                    <section className="cms-surface overflow-hidden rounded-xl">
                        <div className="cms-surface-header px-5 py-3.5">
                            <h2 className="text-base font-bold tracking-tight text-foreground md:text-lg">
                                Kontak Footer, Peta Lokasi &amp; Jumlah
                                Mahasiswa
                            </h2>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                Perubahan langsung memperbarui footer seluruh
                                halaman dan kartu statistik Beranda.
                            </p>
                        </div>
                        <form
                            onSubmit={submitContact}
                            className="space-y-4 p-5"
                        >
                            <div className="grid gap-1.5">
                                <Label htmlFor="st-addr">Alamat Lengkap</Label>
                                <Input
                                    id="st-addr"
                                    value={contactForm.data.address}
                                    onChange={(e) =>
                                        contactForm.setData(
                                            'address',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={contactForm.errors.address}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="st-phone">
                                        Nomor Telepon
                                    </Label>
                                    <Input
                                        id="st-phone"
                                        value={contactForm.data.phone}
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'phone',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <InputError
                                        message={contactForm.errors.phone}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="st-email">
                                        Email Resmi
                                    </Label>
                                    <Input
                                        id="st-email"
                                        type="email"
                                        value={contactForm.data.email}
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'email',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <InputError
                                        message={contactForm.errors.email}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="st-students">
                                        Jumlah Mahasiswa Aktif
                                    </Label>
                                    <Input
                                        id="st-students"
                                        type="number"
                                        min={0}
                                        value={contactForm.data.student_count}
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'student_count',
                                                Number(e.target.value),
                                            )
                                        }
                                        required
                                    />
                                    <InputError
                                        message={
                                            contactForm.errors.student_count
                                        }
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="st-maps-q">
                                        Kata Kunci Peta Google Maps
                                    </Label>
                                    <Input
                                        id="st-maps-q"
                                        value={contactForm.data.maps_query}
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'maps_query',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <InputError
                                        message={contactForm.errors.maps_query}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="st-maps-url">
                                        Tautan Google Maps
                                    </Label>
                                    <Input
                                        id="st-maps-url"
                                        type="url"
                                        value={contactForm.data.maps_url}
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'maps_url',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <InputError
                                        message={contactForm.errors.maps_url}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="st-ig">
                                        Instagram (opsional)
                                    </Label>
                                    <Input
                                        id="st-ig"
                                        type="url"
                                        value={contactForm.data.instagram_url}
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'instagram_url',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="https://instagram.com/..."
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="st-yt">
                                        YouTube (opsional)
                                    </Label>
                                    <Input
                                        id="st-yt"
                                        type="url"
                                        value={contactForm.data.youtube_url}
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'youtube_url',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="https://youtube.com/..."
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="st-fb">
                                        Facebook (opsional)
                                    </Label>
                                    <Input
                                        id="st-fb"
                                        type="url"
                                        value={contactForm.data.facebook_url}
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'facebook_url',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="https://facebook.com/..."
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="st-tt">
                                        TikTok (opsional)
                                    </Label>
                                    <Input
                                        id="st-tt"
                                        type="url"
                                        value={contactForm.data.tiktok_url}
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'tiktok_url',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="https://tiktok.com/..."
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="st-pmb">Tautan PMB</Label>
                                    <Input
                                        id="st-pmb"
                                        type="url"
                                        value={contactForm.data.pmb_url}
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'pmb_url',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="st-ppid">Tautan PPID</Label>
                                    <Input
                                        id="st-ppid"
                                        type="url"
                                        value={contactForm.data.ppid_url}
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'ppid_url',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    disabled={contactForm.processing}
                                >
                                    Simpan Pengaturan Footer &amp; Kontak
                                </Button>
                            </div>
                        </form>
                    </section>
                )}

                {/* TAB 2: Mitra Kerja Sama */}
                {tab === 'mitra' && (
                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[680px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Logo</th>
                                    <th className="px-4 py-3">Nama Mitra</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {partners.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada mitra kerja sama.
                                        </td>
                                    </tr>
                                ) : (
                                    partners.map((p) => (
                                        <tr
                                            key={p.id}
                                            className="transition-colors"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="flex h-12 w-24 items-center justify-center rounded-lg border border-border bg-white p-1.5">
                                                    <img
                                                        src={p.logo}
                                                        alt={p.name}
                                                        className="max-h-full max-w-full object-contain"
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="text-[15px] leading-snug font-semibold text-foreground">
                                                    {p.name}
                                                </p>
                                                {p.websiteUrl && (
                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {p.websiteUrl}
                                                    </p>
                                                )}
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
                                                            openEditPartner(p)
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
                                                                url: `/profil-fakultas/mitra/${p.id}`,
                                                                label: 'Mitra Kerja Sama',
                                                                title: p.name,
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

                {/* TAB 3: Sambutan Dekan & Video */}
                {tab === 'dekan' && (
                    <section className="cms-surface overflow-hidden rounded-xl">
                        <div className="cms-surface-header px-5 py-3.5">
                            <h2 className="text-base font-bold tracking-tight text-foreground md:text-lg">
                                Sambutan Dekan &amp; Video Profil Beranda
                            </h2>
                        </div>
                        <form onSubmit={submitDean} className="space-y-4 p-5">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="dn-lecturer">
                                        Pilih Dekan (dari Data SDM)
                                    </Label>
                                    <select
                                        id="dn-lecturer"
                                        value={deanForm.data.dean_lecturer_id}
                                        onChange={(e) =>
                                            deanForm.setData(
                                                'dean_lecturer_id',
                                                e.target.value,
                                            )
                                        }
                                        required
                                        className={selectClass}
                                    >
                                        <option value="">
                                            — Pilih Pejabat Dekan dari SDM —
                                        </option>
                                        {lecturers.map((l) => (
                                            <option
                                                key={l.id}
                                                value={String(l.id)}
                                            >
                                                {l.name} — {l.studyProgram}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError
                                        message={
                                            deanForm.errors.dean_lecturer_id
                                        }
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="dn-yt">
                                        ID / URL Video YouTube Profil FST
                                    </Label>
                                    <Input
                                        id="dn-yt"
                                        value={
                                            deanForm.data
                                                .profile_video_youtube_id
                                        }
                                        onChange={(e) =>
                                            deanForm.setData(
                                                'profile_video_youtube_id',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <InputError
                                        message={
                                            deanForm.errors
                                                .profile_video_youtube_id
                                        }
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-4 rounded-xl border border-border/80 bg-background/60 p-3.5 sm:flex-row sm:items-center">
                                <div className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white shadow-xs">
                                    {(selectedDean?.photo ??
                                    settings.deanPhoto) ? (
                                        <img
                                            src={
                                                selectedDean?.photo ??
                                                settings.deanPhoto ??
                                                ''
                                            }
                                            alt={
                                                selectedDean?.name ??
                                                settings.deanName
                                            }
                                            className="size-full object-cover object-top"
                                        />
                                    ) : (
                                        <span className="px-2 text-center text-[11px] font-medium text-neutral-500">
                                            Belum ada foto
                                        </span>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-foreground">
                                        {selectedDean?.name ||
                                            settings.deanName ||
                                            'Belum dipilih'}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Nama dan foto otomatis diambil dari data
                                        SDM (Single Source of Truth). Untuk
                                        mengubah nama atau foto, ubah melalui
                                        menu Sumber Daya Manusia.
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="dn-msg">
                                    Naskah Sambutan Dekan (pisahkan paragraf
                                    dengan baris kosong)
                                </Label>
                                <textarea
                                    id="dn-msg"
                                    value={deanForm.data.dean_greeting}
                                    onChange={(e) =>
                                        deanForm.setData(
                                            'dean_greeting',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className={`${textareaClass} min-h-[180px]`}
                                />
                                <InputError
                                    message={deanForm.errors.dean_greeting}
                                />
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    disabled={deanForm.processing}
                                >
                                    Simpan Sambutan Dekan
                                </Button>
                            </div>
                        </form>
                    </section>
                )}

                {/* TAB 4: Sekilas FST */}
                {tab === 'sekilas' && (
                    <section className="cms-surface overflow-hidden rounded-xl">
                        <div className="cms-surface-header px-5 py-3.5">
                            <h2 className="text-base font-bold tracking-tight text-foreground md:text-lg">
                                Sejarah, Visi-Misi, Tujuan &amp; Timeline FST
                            </h2>
                        </div>
                        <form onSubmit={submitAbout} className="space-y-6 p-5">
                            <div className="grid gap-1.5">
                                <Label htmlFor="ab-hist">
                                    Sejarah Singkat FST (pisahkan paragraf
                                    dengan baris kosong)
                                </Label>
                                <textarea
                                    id="ab-hist"
                                    value={aboutForm.data.about_history}
                                    onChange={(e) =>
                                        aboutForm.setData(
                                            'about_history',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className={`${textareaClass} min-h-[150px]`}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="ab-vis">Visi Fakultas</Label>
                                <textarea
                                    id="ab-vis"
                                    value={aboutForm.data.about_vision}
                                    onChange={(e) =>
                                        aboutForm.setData(
                                            'about_vision',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className={textareaClass}
                                />
                            </div>

                            {/* Misi Fakultas (daftar bernomor otomatis) */}
                            <div className="space-y-2.5 rounded-xl border border-border/80 bg-background/60 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <Label className="text-sm font-semibold">
                                            Misi Fakultas
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Penomoran otomatis (01, 02, ...)
                                            tampil sesuai urutan di bawah. Tidak
                                            perlu mengetik angka manual.
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="gap-1.5"
                                        onClick={() =>
                                            aboutForm.setData('about_mission', [
                                                ...aboutForm.data.about_mission,
                                                '',
                                            ])
                                        }
                                    >
                                        <Plus className="size-3.5" />
                                        Tambah Misi
                                    </Button>
                                </div>
                                <div className="space-y-2">
                                    {aboutForm.data.about_mission.map(
                                        (item, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-start gap-2"
                                            >
                                                <span className="mt-2 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xs font-extrabold text-primary tabular-nums">
                                                    {String(idx + 1).padStart(
                                                        2,
                                                        '0',
                                                    )}
                                                </span>
                                                <textarea
                                                    value={item}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...aboutForm.data
                                                                .about_mission,
                                                        ];
                                                        next[idx] =
                                                            e.target.value;
                                                        aboutForm.setData(
                                                            'about_mission',
                                                            next,
                                                        );
                                                    }}
                                                    placeholder={`Poin misi ke-${idx + 1}`}
                                                    className={`${textareaClass} min-h-[58px] flex-1`}
                                                />
                                                <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={idx === 0}
                                                        title="Naikkan urutan"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_mission',
                                                                moveListItem(
                                                                    aboutForm
                                                                        .data
                                                                        .about_mission,
                                                                    idx,
                                                                    idx - 1,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <ArrowUp className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={
                                                            idx ===
                                                            aboutForm.data
                                                                .about_mission
                                                                .length -
                                                                1
                                                        }
                                                        title="Turunkan urutan"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_mission',
                                                                moveListItem(
                                                                    aboutForm
                                                                        .data
                                                                        .about_mission,
                                                                    idx,
                                                                    idx + 1,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <ArrowDown className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={
                                                            aboutForm.data
                                                                .about_mission
                                                                .length <= 1
                                                        }
                                                        title="Hapus poin"
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_mission',
                                                                aboutForm.data.about_mission.filter(
                                                                    (_, i) =>
                                                                        i !==
                                                                        idx,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>

                            {/* Tujuan FST (daftar bernomor otomatis) */}
                            <div className="space-y-2.5 rounded-xl border border-border/80 bg-background/60 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <Label className="text-sm font-semibold">
                                            Tujuan Fakultas
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Penomoran otomatis (01, 02, ...)
                                            tampil sesuai urutan di bawah.
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="gap-1.5"
                                        onClick={() =>
                                            aboutForm.setData(
                                                'about_objectives',
                                                [
                                                    ...aboutForm.data
                                                        .about_objectives,
                                                    '',
                                                ],
                                            )
                                        }
                                    >
                                        <Plus className="size-3.5" />
                                        Tambah Tujuan
                                    </Button>
                                </div>
                                <div className="space-y-2">
                                    {aboutForm.data.about_objectives.map(
                                        (item, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-start gap-2"
                                            >
                                                <span className="mt-2 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xs font-extrabold text-primary tabular-nums">
                                                    {String(idx + 1).padStart(
                                                        2,
                                                        '0',
                                                    )}
                                                </span>
                                                <textarea
                                                    value={item}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...aboutForm.data
                                                                .about_objectives,
                                                        ];
                                                        next[idx] =
                                                            e.target.value;
                                                        aboutForm.setData(
                                                            'about_objectives',
                                                            next,
                                                        );
                                                    }}
                                                    placeholder={`Poin tujuan ke-${idx + 1}`}
                                                    className={`${textareaClass} min-h-[58px] flex-1`}
                                                />
                                                <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={idx === 0}
                                                        title="Naikkan urutan"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_objectives',
                                                                moveListItem(
                                                                    aboutForm
                                                                        .data
                                                                        .about_objectives,
                                                                    idx,
                                                                    idx - 1,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <ArrowUp className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={
                                                            idx ===
                                                            aboutForm.data
                                                                .about_objectives
                                                                .length -
                                                                1
                                                        }
                                                        title="Turunkan urutan"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_objectives',
                                                                moveListItem(
                                                                    aboutForm
                                                                        .data
                                                                        .about_objectives,
                                                                    idx,
                                                                    idx + 1,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <ArrowDown className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={
                                                            aboutForm.data
                                                                .about_objectives
                                                                .length <= 1
                                                        }
                                                        title="Hapus poin"
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_objectives',
                                                                aboutForm.data.about_objectives.filter(
                                                                    (_, i) =>
                                                                        i !==
                                                                        idx,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>

                            {/* Sasaran Strategis FST (daftar bernomor otomatis) */}
                            <div className="space-y-2.5 rounded-xl border border-border/80 bg-background/60 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <Label className="text-sm font-semibold">
                                            Sasaran Strategis FST
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Penomoran otomatis (01, 02, ...)
                                            tampil sesuai urutan di bawah.
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="gap-1.5"
                                        onClick={() =>
                                            aboutForm.setData(
                                                'about_strategic_targets',
                                                [
                                                    ...aboutForm.data
                                                        .about_strategic_targets,
                                                    '',
                                                ],
                                            )
                                        }
                                    >
                                        <Plus className="size-3.5" />
                                        Tambah Sasaran
                                    </Button>
                                </div>
                                <div className="space-y-2">
                                    {aboutForm.data.about_strategic_targets.map(
                                        (item, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-start gap-2"
                                            >
                                                <span className="mt-2 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xs font-extrabold text-primary tabular-nums">
                                                    {String(idx + 1).padStart(
                                                        2,
                                                        '0',
                                                    )}
                                                </span>
                                                <textarea
                                                    value={item}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...aboutForm.data
                                                                .about_strategic_targets,
                                                        ];
                                                        next[idx] =
                                                            e.target.value;
                                                        aboutForm.setData(
                                                            'about_strategic_targets',
                                                            next,
                                                        );
                                                    }}
                                                    placeholder={`Sasaran strategis ke-${idx + 1}`}
                                                    className={`${textareaClass} min-h-[58px] flex-1`}
                                                />
                                                <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={idx === 0}
                                                        title="Naikkan urutan"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_strategic_targets',
                                                                moveListItem(
                                                                    aboutForm
                                                                        .data
                                                                        .about_strategic_targets,
                                                                    idx,
                                                                    idx - 1,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <ArrowUp className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={
                                                            idx ===
                                                            aboutForm.data
                                                                .about_strategic_targets
                                                                .length -
                                                                1
                                                        }
                                                        title="Turunkan urutan"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_strategic_targets',
                                                                moveListItem(
                                                                    aboutForm
                                                                        .data
                                                                        .about_strategic_targets,
                                                                    idx,
                                                                    idx + 1,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <ArrowDown className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={
                                                            aboutForm.data
                                                                .about_strategic_targets
                                                                .length <= 1
                                                        }
                                                        title="Hapus poin"
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_strategic_targets',
                                                                aboutForm.data.about_strategic_targets.filter(
                                                                    (_, i) =>
                                                                        i !==
                                                                        idx,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>

                            {/* Timeline Sejarah FST (kolom Tahun, Judul, Keterangan) */}
                            <div className="space-y-2.5 rounded-xl border border-border/80 bg-background/60 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <Label className="text-sm font-semibold">
                                            Timeline Sejarah FST
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Isi tahun tonggak sejarah dan
                                            peristiwanya secara terpisah.
                                            Gunakan tombol panah untuk mengurutkan.
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="gap-1.5"
                                        onClick={() =>
                                            aboutForm.setData(
                                                'about_timeline',
                                                [
                                                    ...aboutForm.data
                                                        .about_timeline,
                                                    {
                                                        year: '',
                                                        title: '',
                                                        description: '',
                                                    },
                                                ],
                                            )
                                        }
                                    >
                                        <Plus className="size-3.5" />
                                        Tambah Tonggak
                                    </Button>
                                </div>

                                <div className="space-y-2.5">
                                    {aboutForm.data.about_timeline.map(
                                        (entry, idx) => (
                                            <div
                                                key={idx}
                                                className="flex flex-col gap-2 rounded-lg border border-border/70 bg-card p-3 sm:flex-row sm:items-start"
                                            >
                                                <div className="w-full sm:w-28 sm:shrink-0">
                                                    <Label className="mb-1 block text-[11px] text-muted-foreground">
                                                        Tahun
                                                    </Label>
                                                    <Input
                                                        value={entry.year}
                                                        onChange={(e) => {
                                                            const next = [
                                                                ...aboutForm
                                                                    .data
                                                                    .about_timeline,
                                                            ];
                                                            next[idx] = {
                                                                ...next[idx],
                                                                year: e.target
                                                                    .value,
                                                            };
                                                            aboutForm.setData(
                                                                'about_timeline',
                                                                next,
                                                            );
                                                        }}
                                                        placeholder="2026"
                                                    />
                                                </div>
                                                <div className="min-w-0 flex-1 space-y-2">
                                                    <div>
                                                        <Label className="mb-1 block text-[11px] text-muted-foreground">
                                                            Judul / Peristiwa
                                                        </Label>
                                                        <Input
                                                            value={entry.title}
                                                            onChange={(e) => {
                                                                const next = [
                                                                    ...aboutForm
                                                                        .data
                                                                        .about_timeline,
                                                                ];
                                                                next[idx] = {
                                                                    ...next[idx],
                                                                    title: e
                                                                        .target
                                                                        .value,
                                                                };
                                                                aboutForm.setData(
                                                                    'about_timeline',
                                                                    next,
                                                                );
                                                            }}
                                                            placeholder="Contoh: Perubahan nomenklatur menjadi FST"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="mb-1 block text-[11px] text-muted-foreground">
                                                            Keterangan
                                                            (opsional)
                                                        </Label>
                                                        <Input
                                                            value={
                                                                entry.description
                                                            }
                                                            onChange={(e) => {
                                                                const next = [
                                                                    ...aboutForm
                                                                        .data
                                                                        .about_timeline,
                                                                ];
                                                                next[idx] = {
                                                                    ...next[idx],
                                                                    description:
                                                                        e.target
                                                                            .value,
                                                                };
                                                                aboutForm.setData(
                                                                    'about_timeline',
                                                                    next,
                                                                );
                                                            }}
                                                            placeholder="Ringkasan tambahan (boleh dikosongkan)"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex shrink-0 gap-1 sm:pt-5">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={idx === 0}
                                                        title="Naikkan urutan"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_timeline',
                                                                moveListItem(
                                                                    aboutForm
                                                                        .data
                                                                        .about_timeline,
                                                                    idx,
                                                                    idx - 1,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <ArrowUp className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={
                                                            idx ===
                                                            aboutForm.data
                                                                .about_timeline
                                                                .length -
                                                                1
                                                        }
                                                        title="Turunkan urutan"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_timeline',
                                                                moveListItem(
                                                                    aboutForm
                                                                        .data
                                                                        .about_timeline,
                                                                    idx,
                                                                    idx + 1,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <ArrowDown className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        disabled={
                                                            aboutForm.data
                                                                .about_timeline
                                                                .length <= 1
                                                        }
                                                        title="Hapus tonggak"
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={() =>
                                                            aboutForm.setData(
                                                                'about_timeline',
                                                                aboutForm.data.about_timeline.filter(
                                                                    (_, i) =>
                                                                        i !==
                                                                        idx,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    disabled={aboutForm.processing}
                                >
                                    Simpan Sekilas FST
                                </Button>
                            </div>
                        </form>
                    </section>
                )}

                {/* TAB 5: Fasilitas & Denah Lokasi */}
                {tab === 'fasilitas' && (
                    <div className="space-y-6">
                        {/* Denah Lokasi Fasilitas (Per Lantai) */}
                        <section className="cms-surface overflow-hidden rounded-xl">
                            <div className="cms-surface-header flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                                <div>
                                    <h2 className="text-base font-bold tracking-tight text-foreground md:text-lg">
                                        Denah Lokasi Fasilitas (Per Lantai)
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Tampil di bagian atas halaman Fasilitas.
                                        Tambahkan beberapa denah sesuai tingkat
                                        lantai gedung.
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={openCreateFloorPlan}
                                    className="gap-1.5"
                                >
                                    <Plus className="size-3.5" />
                                    Tambah Denah
                                </Button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[680px] text-left text-sm">
                                    <thead className="text-xs font-bold tracking-wider uppercase">
                                        <tr>
                                            <th className="px-4 py-3">Denah</th>
                                            <th className="px-4 py-3">
                                                Urutan
                                            </th>
                                            <th className="px-4 py-3">
                                                Status
                                            </th>
                                            <th className="px-4 py-3 text-right">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {floorPlans.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={4}
                                                    className="px-4 py-8 text-center text-muted-foreground"
                                                >
                                                    Belum ada denah lantai. Klik
                                                    &ldquo;Tambah Denah&rdquo;
                                                    untuk menambahkan.
                                                </td>
                                            </tr>
                                        ) : (
                                            floorPlans.map((fp) => (
                                                <tr
                                                    key={fp.id}
                                                    className="transition-colors"
                                                >
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-3">
                                                            <img
                                                                src={fp.image}
                                                                alt={fp.title}
                                                                className="h-12 w-20 shrink-0 rounded-lg border border-border object-cover"
                                                            />
                                                            <div className="min-w-0">
                                                                <p className="text-[15px] leading-snug font-semibold text-foreground">
                                                                    {fp.title}
                                                                </p>
                                                                {fp.description && (
                                                                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                                                                        {
                                                                            fp.description
                                                                        }
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-xs font-semibold text-muted-foreground tabular-nums">
                                                        {fp.sortOrder}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <Badge
                                                            variant="secondary"
                                                            className={
                                                                fp.isActive
                                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                                    : 'bg-muted text-muted-foreground'
                                                            }
                                                        >
                                                            {fp.isActive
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
                                                                    openEditFloorPlan(
                                                                        fp,
                                                                    )
                                                                }
                                                            >
                                                                <Pencil className="size-4" />
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                size="icon"
                                                                variant="ghost"
                                                                onClick={() =>
                                                                    setDeleteTarget(
                                                                        {
                                                                            url: `/profil-fakultas/denah/${fp.id}`,
                                                                            label: 'Denah Lokasi',
                                                                            title: fp.title,
                                                                        },
                                                                    )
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
                        </section>

                        <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Fasilitas</th>
                                    <th className="px-4 py-3">Kategori</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {facilities.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada data fasilitas.
                                        </td>
                                    </tr>
                                ) : (
                                    facilities.map((f) => (
                                        <tr
                                            key={f.id}
                                            className="transition-colors"
                                        >
                                            <td className="max-w-md px-4 py-3">
                                                <div className="flex items-start gap-3">
                                                    <img
                                                        src={f.image}
                                                        alt=""
                                                        className="h-11 w-16 shrink-0 rounded-md object-cover"
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="text-[15px] leading-snug font-semibold text-foreground">
                                                            {f.name}
                                                        </p>
                                                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                                            {f.description}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {facilityCategories[
                                                    f.category
                                                ] ?? f.category}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        f.isActive
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {f.isActive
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
                                                            openEditFacility(f)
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
                                                                url: `/profil-fakultas/fasilitas/${f.id}`,
                                                                label: 'Fasilitas',
                                                                title: f.name,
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
                    </div>
                )}
            </div>

            {/* Modal Mitra */}
            <Dialog open={partnerModal} onOpenChange={setPartnerModal}>
                <DialogContent className="cms-surface sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingPartner
                                ? 'Ubah Mitra Kerja Sama'
                                : 'Tambah Mitra Kerja Sama'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitPartner} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="pt-name">Nama Instansi Mitra</Label>
                            <Input
                                id="pt-name"
                                value={partnerState.name}
                                onChange={(e) =>
                                    setPartnerState((p) => ({
                                        ...p,
                                        name: e.target.value,
                                    }))
                                }
                                required
                            />
                            <InputError message={partnerErrors.name} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="pt-file">
                                Unggah Logo Mitra (maks. 5 MB)
                            </Label>
                            <Input
                                id="pt-file"
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                required={!editingPartner}
                                onChange={async (e) => {
                                    const file = await convertImageToWebp(
                                        e.target.files?.[0] ?? null,
                                        600,
                                    );
                                    setPartnerState((p) => ({
                                        ...p,
                                        logo_file: file,
                                    }));
                                }}
                            />
                            <InputError message={partnerErrors.logo_file} />
                            <CurrentImagePreview
                                imageUrl={editingPartner?.logo || null}
                                pendingFile={partnerState.logo_file}
                                alt={partnerState.name || 'Logo mitra'}
                                label="Logo mitra tersimpan"
                            />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="pt-web">
                                Website Mitra (opsional)
                            </Label>
                            <Input
                                id="pt-web"
                                type="url"
                                value={partnerState.website_url}
                                onChange={(e) =>
                                    setPartnerState((p) => ({
                                        ...p,
                                        website_url: e.target.value,
                                    }))
                                }
                                placeholder="https://..."
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="pt-active"
                                checked={partnerState.is_active}
                                onCheckedChange={(checked) =>
                                    setPartnerState((p) => ({
                                        ...p,
                                        is_active: checked === true,
                                    }))
                                }
                            />
                            <Label htmlFor="pt-active" className="font-normal">
                                Tampilkan di Beranda
                            </Label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setPartnerModal(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={partnerSubmitting}>
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Fasilitas */}
            <Dialog open={facilityModal} onOpenChange={setFacilityModal}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingFacility
                                ? 'Ubah Fasilitas'
                                : 'Tambah Fasilitas'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitFacility} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="fc-name">Nama Fasilitas</Label>
                                <Input
                                    id="fc-name"
                                    value={facilityState.name}
                                    onChange={(e) =>
                                        setFacilityState((p) => ({
                                            ...p,
                                            name: e.target.value,
                                        }))
                                    }
                                    required
                                />
                                <InputError message={facilityErrors.name} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="fc-cat">Kategori</Label>
                                <select
                                    id="fc-cat"
                                    value={facilityState.category}
                                    onChange={(e) =>
                                        setFacilityState((p) => ({
                                            ...p,
                                            category: e.target.value,
                                        }))
                                    }
                                    className={selectClass}
                                >
                                    {facilityState.category &&
                                        !(
                                            facilityState.category in
                                            facilityCategories
                                        ) && (
                                            <option
                                                value={facilityState.category}
                                            >
                                                {facilityState.category}
                                            </option>
                                        )}
                                    {Object.entries(facilityCategories).map(
                                        ([val, lbl]) => (
                                            <option key={val} value={val}>
                                                {lbl}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="fc-desc">Deskripsi</Label>
                            <textarea
                                id="fc-desc"
                                value={facilityState.description}
                                onChange={(e) =>
                                    setFacilityState((p) => ({
                                        ...p,
                                        description: e.target.value,
                                    }))
                                }
                                required
                                className={textareaClass}
                            />
                            <InputError message={facilityErrors.description} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="fc-file">
                                Foto Fasilitas (maks. 5 MB)
                            </Label>
                            <Input
                                id="fc-file"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={async (e) => {
                                    const file = await convertImageToWebp(
                                        e.target.files?.[0] ?? null,
                                        1400,
                                    );
                                    setFacilityState((p) => ({
                                        ...p,
                                        image_file: file,
                                    }));
                                }}
                            />
                            <InputError message={facilityErrors.image_file} />
                            <CurrentImagePreview
                                imageUrl={editingFacility?.image ?? null}
                                pendingFile={facilityState.image_file}
                                alt={facilityState.name || 'Foto fasilitas'}
                                label="Foto fasilitas tersimpan"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="fc-active"
                                checked={facilityState.is_active}
                                onCheckedChange={(checked) =>
                                    setFacilityState((p) => ({
                                        ...p,
                                        is_active: checked === true,
                                    }))
                                }
                            />
                            <Label htmlFor="fc-active" className="font-normal">
                                Tampilkan di halaman Fasilitas
                            </Label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setFacilityModal(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={facilitySubmitting}>
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Denah Lokasi Fasilitas */}
            <Dialog open={floorPlanModal} onOpenChange={setFloorPlanModal}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingFloorPlan
                                ? 'Ubah Denah Lokasi'
                                : 'Tambah Denah Lokasi'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitFloorPlan} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label htmlFor="fp-title">
                                    Judul / Tingkat Lantai
                                </Label>
                                <Input
                                    id="fp-title"
                                    value={floorPlanState.title}
                                    onChange={(e) =>
                                        setFloorPlanState((p) => ({
                                            ...p,
                                            title: e.target.value,
                                        }))
                                    }
                                    placeholder="Contoh: Denah Lantai 1"
                                    required
                                />
                                <InputError message={floorPlanErrors.title} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="fp-order">Urutan</Label>
                                <Input
                                    id="fp-order"
                                    type="number"
                                    min={0}
                                    value={floorPlanState.sort_order}
                                    onChange={(e) =>
                                        setFloorPlanState((p) => ({
                                            ...p,
                                            sort_order: Number(e.target.value),
                                        }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="fp-desc">
                                Keterangan Singkat (opsional)
                            </Label>
                            <textarea
                                id="fp-desc"
                                value={floorPlanState.description}
                                onChange={(e) =>
                                    setFloorPlanState((p) => ({
                                        ...p,
                                        description: e.target.value,
                                    }))
                                }
                                placeholder="Contoh: Area Pelayanan Akademik, Ruang Dekanat, dan Ruang Kuliah Umum"
                                className={textareaClass}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="fp-file">
                                Gambar Denah (maks. 5 MB)
                            </Label>
                            <Input
                                id="fp-file"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={async (e) => {
                                    const file = await convertImageToWebp(
                                        e.target.files?.[0] ?? null,
                                        2000,
                                    );
                                    setFloorPlanState((p) => ({
                                        ...p,
                                        image_file: file,
                                    }));
                                }}
                            />
                            <InputError message={floorPlanErrors.image_file} />
                            <CurrentImagePreview
                                imageUrl={editingFloorPlan?.image ?? null}
                                pendingFile={floorPlanState.image_file}
                                alt={floorPlanState.title || 'Gambar denah'}
                                label="Gambar denah tersimpan"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="fp-active"
                                checked={floorPlanState.is_active}
                                onCheckedChange={(checked) =>
                                    setFloorPlanState((p) => ({
                                        ...p,
                                        is_active: checked === true,
                                    }))
                                }
                            />
                            <Label htmlFor="fp-active" className="font-normal">
                                Tampilkan di halaman Fasilitas
                            </Label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setFloorPlanModal(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={floorPlanSubmitting}
                            >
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

FacultyProfileCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Profil Fakultas', href: '/cms/profil-fakultas' },
    ],
};
