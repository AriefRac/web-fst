import { Head, useForm } from '@inertiajs/react';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type CmsBanner = {
    id: number;
    sortOrder: number;
    title: string;
    titleEn: string;
    subtitle: string;
    subtitleEn: string;
    imageDesktop: string;
    ctaLabel: string;
    ctaLabelEn: string;
    ctaUrl: string;
    isActive: boolean;
};

const textareaClass =
    'flex min-h-[84px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const PAGE_TARGET_OPTIONS: { label: string; url: string }[] = [
    { label: 'Program Studi', url: '/program-studi' },
    { label: 'Akreditasi', url: '/akreditasi' },
    { label: 'Sambutan Dekan', url: '/profil/sambutan-dekan' },
    { label: 'Sekilas FST', url: '/profil/sekilas-fst' },
    { label: 'Struktur Organisasi', url: '/struktur-organisasi' },
    { label: 'Sumber Daya Manusia (Dosen & Tendik)', url: '/sumber-daya-manusia' },
    { label: 'Alumni', url: '/alumni' },
    { label: 'Fasilitas', url: '/fasilitas' },
    { label: 'Zona Integritas', url: '/zona-integritas' },
    { label: 'Berita', url: '/berita' },
    { label: 'Pengumuman', url: '/pengumuman' },
    { label: 'Agenda', url: '/agenda' },
    { label: 'Dokumen Unduhan', url: '/dokumen' },
    { label: 'Beasiswa', url: '/beasiswa' },
    { label: 'Kalender Akademik', url: '/kalender' },
    { label: 'Panduan Akademik', url: '/panduan-akademik' },
    {
        label: 'Portal Akademik & Kemahasiswaan',
        url: '/portal-akademik',
    },
    { label: 'Layanan Administrasi', url: '/layanan-administrasi' },
    { label: 'Kritik & Saran', url: '/kritik-saran' },
    { label: 'Penelitian & Jurnal (Informatika)', url: '/informatika' },
    { label: 'Penelitian & Jurnal (Matematika)', url: '/matematika' },
    { label: 'Penelitian & Jurnal (Fisika)', url: '/fisika' },
    { label: 'Penelitian & Jurnal (Kimia)', url: '/kimia' },
    { label: 'Penelitian & Jurnal (Biologi)', url: '/biologi' },
];

export default function BannersCmsPage({ banners }: { banners: CmsBanner[] }) {
    const [editing, setEditing] = useState<CmsBanner | null>(null);

    const form = useForm({
        title: '',
        subtitle: '',
        cta_label: '',
        cta_url: '',
        is_active: true,
    });

    const openEdit = (banner: CmsBanner) => {
        setEditing(banner);
        form.clearErrors();
        form.setData({
            title: banner.title,
            subtitle: banner.subtitle,
            cta_label: banner.ctaLabel,
            cta_url: banner.ctaUrl,
            is_active: banner.isActive,
        });
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();
        if (!editing) return;
        form.put(`/banners/${editing.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        });
    };

    return (
        <>
            <Head title="Banner Beranda" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                        Banner Beranda
                    </h1>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        Atur judul, keterangan, dan tombol pada Slide 1 &amp;
                        Slide 2. Slide 3 otomatis terisi dari agenda terdekat.
                    </p>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    {banners.map((banner) => (
                        <article
                            key={banner.id}
                            className="cms-surface overflow-hidden rounded-xl"
                        >
                            <div className="relative aspect-[16/7] bg-surface-purple/90">
                                {banner.imageDesktop && (
                                    <img
                                        src={banner.imageDesktop}
                                        alt=""
                                        className="size-full object-cover opacity-80"
                                    />
                                )}
                                <div className="absolute top-3 left-3 flex items-center gap-2">
                                    <Badge className="bg-surface-purple text-white">
                                        Slide {banner.sortOrder}
                                    </Badge>
                                    <Badge
                                        variant="secondary"
                                        className={
                                            banner.isActive
                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                                                : 'bg-muted text-muted-foreground'
                                        }
                                    >
                                        {banner.isActive ? 'Aktif' : 'Nonaktif'}
                                    </Badge>
                                </div>
                            </div>

                            <div className="space-y-3 p-5">
                                <div>
                                    <h2 className="text-lg font-bold leading-snug text-foreground">
                                        {banner.title}
                                    </h2>
                                    {banner.subtitle && (
                                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                                            {banner.subtitle}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                                    <span className="truncate text-xs text-muted-foreground">
                                        Tombol: {banner.ctaLabel || '—'}
                                        {banner.ctaUrl
                                            ? ` (${banner.ctaUrl})`
                                            : ''}
                                    </span>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="shrink-0 gap-1.5"
                                        onClick={() => openEdit(banner)}
                                    >
                                        <Pencil className="size-3.5" />
                                        Ubah
                                    </Button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>

            <Dialog
                open={editing !== null}
                onOpenChange={(open) => !open && setEditing(null)}
            >
                <DialogContent className="cms-surface sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            Ubah Banner Slide {editing?.sortOrder}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="banner-title">Judul Utama</Label>
                            <Input
                                id="banner-title"
                                value={form.data.title}
                                onChange={(e) =>
                                    form.setData('title', e.target.value)
                                }
                                required
                            />
                            <InputError message={form.errors.title} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="banner-subtitle">Keterangan</Label>
                            <textarea
                                id="banner-subtitle"
                                value={form.data.subtitle}
                                onChange={(e) =>
                                    form.setData('subtitle', e.target.value)
                                }
                                className={textareaClass}
                            />
                            <InputError message={form.errors.subtitle} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="banner-cta-label">
                                    Teks Tombol
                                </Label>
                                <Input
                                    id="banner-cta-label"
                                    value={form.data.cta_label}
                                    onChange={(e) =>
                                        form.setData(
                                            'cta_label',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Jelajahi Program Studi"
                                />
                                <InputError message={form.errors.cta_label} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="banner-cta-url">
                                    Halaman Tujuan Tombol
                                </Label>
                                <select
                                    id="banner-cta-url"
                                    value={form.data.cta_url}
                                    onChange={(e) =>
                                        form.setData('cta_url', e.target.value)
                                    }
                                    className={selectClass}
                                >
                                    <option value="">
                                        — Tanpa Tautan Halaman —
                                    </option>
                                    {form.data.cta_url &&
                                        !PAGE_TARGET_OPTIONS.some(
                                            (opt) =>
                                                opt.url === form.data.cta_url,
                                        ) && (
                                            <option value={form.data.cta_url}>
                                                {form.data.cta_url}
                                            </option>
                                        )}
                                    {PAGE_TARGET_OPTIONS.map((opt) => (
                                        <option key={opt.url} value={opt.url}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                                {form.data.cta_url && (
                                    <p className="text-xs text-muted-foreground">
                                        Tautan otomatis:{' '}
                                        <span className="font-medium text-foreground">
                                            {form.data.cta_url}
                                        </span>
                                    </p>
                                )}
                                <InputError message={form.errors.cta_url} />
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <Checkbox
                                id="banner-active"
                                checked={form.data.is_active}
                                onCheckedChange={(checked) =>
                                    form.setData('is_active', checked === true)
                                }
                            />
                            <Label
                                htmlFor="banner-active"
                                className="font-normal"
                            >
                                Tampilkan slide ini di Beranda
                            </Label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setEditing(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Simpan Perubahan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

BannersCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Banner Beranda', href: '/cms/banner' },
    ],
};
