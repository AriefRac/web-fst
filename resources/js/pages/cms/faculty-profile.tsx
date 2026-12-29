import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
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
    portalAkademikUrl: string;
    ppidUrl: string;
    studentCount: number;
    deanName: string;
    deanPhoto: string | null;
    deanGreeting: string;
    profileVideoYoutubeId: string;
    aboutHistory: string;
    aboutVision: string;
    aboutMission: string[];
    aboutObjectives: string[];
    aboutTimeline: TimelineEntry[];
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

type Props = {
    settings: SiteSettingsFormProps;
    partners: CmsPartner[];
    facilities: CmsFacility[];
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
    partners,
    facilities,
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
        portal_akademik_url: settings.portalAkademikUrl,
        ppid_url: settings.ppidUrl,
        student_count: settings.studentCount,
    });

    // Tab 3: Sambutan Dekan & Video
    const [deanState, setDeanState] = useState({
        dean_name: settings.deanName,
        dean_greeting: settings.deanGreeting,
        profile_video_youtube_id: settings.profileVideoYoutubeId,
        dean_photo_file: null as File | null,
        remove_dean_photo: false,
    });
    const [deanSubmitting, setDeanSubmitting] = useState(false);
    const [deanErrors, setDeanErrors] = useState<Record<string, string>>({});

    // Tab 4: Sekilas FST
    const aboutForm = useForm({
        about_history: settings.aboutHistory,
        about_vision: settings.aboutVision,
        about_mission_text: settings.aboutMission.join('\n'),
        about_objectives_text: settings.aboutObjectives.join('\n'),
        about_timeline_text: settings.aboutTimeline
            .map((t) => `${t.year} | ${t.title} | ${t.description}`)
            .join('\n'),
    });

    // Tab 2: Mitra Kerja Sama
    const [partnerModal, setPartnerModal] = useState(false);
    const [editingPartner, setEditingPartner] = useState<CmsPartner | null>(
        null,
    );
    const [partnerState, setPartnerState] = useState({
        name: '',
        website_url: '',
        logo_path: '',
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
        image_path: '',
        image_file: null as File | null,
        sort_order: 0,
        is_active: true,
    });
    const [facilitySubmitting, setFacilitySubmitting] = useState(false);
    const [facilityErrors, setFacilityErrors] = useState<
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
        setDeanSubmitting(true);
        setDeanErrors({});
        const data = new FormData();
        data.append('_method', 'put');
        data.append('dean_name', deanState.dean_name);
        data.append('dean_greeting', deanState.dean_greeting);
        data.append(
            'profile_video_youtube_id',
            deanState.profile_video_youtube_id,
        );
        if (deanState.dean_photo_file) {
            data.append('dean_photo_file', deanState.dean_photo_file);
        }
        if (deanState.remove_dean_photo) {
            data.append('remove_dean_photo', '1');
        }
        router.post('/profil-fakultas/dekan', data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => setDeanErrors(err),
            onFinish: () => setDeanSubmitting(false),
        });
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
            logo_path: '',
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
            logo_path: p.logoPath,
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
        if (partnerState.logo_path.trim()) {
            data.append('logo_path', partnerState.logo_path.trim());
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
            image_path: '',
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
            image_path: f.imagePath,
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
        if (facilityState.image_path.trim()) {
            data.append('image_path', facilityState.image_path.trim());
        }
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

                            <div className="grid gap-4 sm:grid-cols-3">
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
                                    <Label htmlFor="st-siakad">
                                        Tautan Neo-SIAKAD
                                    </Label>
                                    <Input
                                        id="st-siakad"
                                        type="url"
                                        value={
                                            contactForm.data.portal_akademik_url
                                        }
                                        onChange={(e) =>
                                            contactForm.setData(
                                                'portal_akademik_url',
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
                                    <Label htmlFor="dn-name">
                                        Nama &amp; Gelar Dekan
                                    </Label>
                                    <Input
                                        id="dn-name"
                                        value={deanState.dean_name}
                                        onChange={(e) =>
                                            setDeanState((p) => ({
                                                ...p,
                                                dean_name: e.target.value,
                                            }))
                                        }
                                        required
                                    />
                                    <InputError message={deanErrors.dean_name} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="dn-yt">
                                        ID / URL Video YouTube Profil FST
                                    </Label>
                                    <Input
                                        id="dn-yt"
                                        value={
                                            deanState.profile_video_youtube_id
                                        }
                                        onChange={(e) =>
                                            setDeanState((p) => ({
                                                ...p,
                                                profile_video_youtube_id:
                                                    e.target.value,
                                            }))
                                        }
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                <div className="flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-border bg-white shadow-xs">
                                    {settings.deanPhoto ? (
                                        <img
                                            src={settings.deanPhoto}
                                            alt={deanState.dean_name}
                                            className="size-full object-cover object-top"
                                        />
                                    ) : (
                                        <span className="px-2 text-center text-[11px] font-medium text-neutral-500">
                                            Belum ada foto
                                        </span>
                                    )}
                                </div>
                                <div className="grid flex-1 gap-1.5">
                                    <Label htmlFor="dn-photo">
                                        Foto Dekan Saat Ini / Unggah Baru
                                        (opsional, maks. 5 MB)
                                    </Label>
                                    <Input
                                        id="dn-photo"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={(e) =>
                                            setDeanState((p) => ({
                                                ...p,
                                                dean_photo_file:
                                                    e.target.files?.[0] ?? null,
                                                remove_dean_photo: false,
                                            }))
                                        }
                                    />
                                    {settings.deanPhoto ? (
                                        <div className="mt-1 flex items-center gap-2">
                                            <Checkbox
                                                id="dn-rm-photo"
                                                checked={
                                                    deanState.remove_dean_photo
                                                }
                                                onCheckedChange={(checked) =>
                                                    setDeanState((p) => ({
                                                        ...p,
                                                        remove_dean_photo:
                                                            checked === true,
                                                    }))
                                                }
                                            />
                                            <Label
                                                htmlFor="dn-rm-photo"
                                                className="text-xs font-normal"
                                            >
                                                Hapus foto dekan saat ini
                                            </Label>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-muted-foreground">
                                            Belum ada foto dekan yang
                                            ditampilkan.
                                        </p>
                                    )}
                                    <InputError
                                        message={deanErrors.dean_photo_file}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="dn-msg">
                                    Naskah Sambutan Dekan (pisahkan paragraf
                                    dengan baris kosong)
                                </Label>
                                <textarea
                                    id="dn-msg"
                                    value={deanState.dean_greeting}
                                    onChange={(e) =>
                                        setDeanState((p) => ({
                                            ...p,
                                            dean_greeting: e.target.value,
                                        }))
                                    }
                                    required
                                    className={`${textareaClass} min-h-[180px]`}
                                />
                                <InputError
                                    message={deanErrors.dean_greeting}
                                />
                            </div>

                            <div className="flex justify-end">
                                <Button type="submit" disabled={deanSubmitting}>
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
                        <form onSubmit={submitAbout} className="space-y-4 p-5">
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
                                    className={`${textareaClass} min-h-[140px]`}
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

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="ab-mis">
                                        Misi Fakultas (1 baris per poin)
                                    </Label>
                                    <textarea
                                        id="ab-mis"
                                        value={
                                            aboutForm.data.about_mission_text
                                        }
                                        onChange={(e) =>
                                            aboutForm.setData(
                                                'about_mission_text',
                                                e.target.value,
                                            )
                                        }
                                        className={`${textareaClass} min-h-[130px]`}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="ab-obj">
                                        Tujuan Fakultas (1 baris per poin)
                                    </Label>
                                    <textarea
                                        id="ab-obj"
                                        value={
                                            aboutForm.data.about_objectives_text
                                        }
                                        onChange={(e) =>
                                            aboutForm.setData(
                                                'about_objectives_text',
                                                e.target.value,
                                            )
                                        }
                                        className={`${textareaClass} min-h-[130px]`}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="ab-time">
                                    Timeline Sejarah (1 baris: Tahun | Judul |
                                    Keterangan)
                                </Label>
                                <textarea
                                    id="ab-time"
                                    value={aboutForm.data.about_timeline_text}
                                    onChange={(e) =>
                                        aboutForm.setData(
                                            'about_timeline_text',
                                            e.target.value,
                                        )
                                    }
                                    className={`${textareaClass} min-h-[110px]`}
                                />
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

                {/* TAB 5: Fasilitas */}
                {tab === 'fasilitas' && (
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

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="pt-file">
                                    Unggah Logo (PNG/WebP/SVG)
                                </Label>
                                <Input
                                    id="pt-file"
                                    type="file"
                                    accept=".svg,image/png,image/jpeg,image/webp"
                                    onChange={(e) =>
                                        setPartnerState((p) => ({
                                            ...p,
                                            logo_file:
                                                e.target.files?.[0] ?? null,
                                        }))
                                    }
                                />
                                <InputError message={partnerErrors.logo_file} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="pt-logo-path">
                                    Atau Tautan Logo
                                </Label>
                                <Input
                                    id="pt-logo-path"
                                    value={partnerState.logo_path}
                                    onChange={(e) =>
                                        setPartnerState((p) => ({
                                            ...p,
                                            logo_path: e.target.value,
                                        }))
                                    }
                                    placeholder="/images/partners/..."
                                />
                            </div>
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

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="fc-file">
                                    Unggah Foto (maks. 5 MB)
                                </Label>
                                <Input
                                    id="fc-file"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) =>
                                        setFacilityState((p) => ({
                                            ...p,
                                            image_file:
                                                e.target.files?.[0] ?? null,
                                        }))
                                    }
                                />
                                <InputError
                                    message={facilityErrors.image_file}
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="fc-img-url">
                                    Atau Tautan Gambar
                                </Label>
                                <Input
                                    id="fc-img-url"
                                    value={facilityState.image_path}
                                    onChange={(e) =>
                                        setFacilityState((p) => ({
                                            ...p,
                                            image_path: e.target.value,
                                        }))
                                    }
                                    placeholder="https://..."
                                />
                            </div>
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
