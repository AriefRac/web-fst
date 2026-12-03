import { Head } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    CheckCircle2,
    Download,
    ExternalLink,
    FileText,
    Search,
    Shield,
    ShieldCheck,
    Star,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import {
    alurLayanan,
    daftarLayanan,
    portalTautan,
    standarMutu,
} from '@/data/layanan';
import { useLanguage } from '@/hooks/use-language';
import {
    localizeAlurLayanan,
    localizeDaftarLayanan,
    localizePortalTautan,
    localizeStandarMutu,
} from '@/i18n/collections';

type TabType = 'layanan' | 'mutu';

type Props = {
    initialTab?: TabType;
};

export default function LayananAdministrasi({ initialTab = 'layanan' }: Props) {
    const { language, t } = useLanguage();
    const [activeTab, setActiveTab] = useState<TabType>(initialTab);
    const [searchLayanan, setSearchLayanan] = useState<string>('');

    const localizedPortals = localizePortalTautan(portalTautan, language);
    const localizedAlur = localizeAlurLayanan(alurLayanan, language);
    const localizedLayanan = localizeDaftarLayanan(daftarLayanan, language);
    const localizedMutu = localizeStandarMutu(standarMutu, language);

    const filteredLayanan = localizedLayanan.filter((item) => {
        const q = searchLayanan.trim().toLowerCase();
        if (!q) return true;
        return (
            item.title.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.requirements.some((req) => req.toLowerCase().includes(q))
        );
    });

    return (
        <>
            <Head
                title={t(
                    'Layanan Administrasi & Penjaminan Mutu - FST UIN Banten',
                    'Administrative Services & Quality Assurance - FST UIN Banten',
                )}
            />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-surface-purple via-primary to-primary/85 py-16 md:py-24 dark:from-surface-purple dark:via-[#2b0b47] dark:to-neutral-950">
                <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl" />

                <div className="relative mx-auto max-w-5xl px-4 text-center md:px-6">
                    <Reveal>
                        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider text-brand-yellow uppercase backdrop-blur-md">
                            <ShieldCheck className="size-3.5" />
                            {t(
                                'Pelayanan Publik Prima & Transparan',
                                'Excellent & Transparent Public Service',
                            )}
                        </span>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {t(
                                'Layanan Administrasi & Penjaminan Mutu',
                                'Administrative Services & Quality Assurance',
                            )}
                        </h1>
                        <p className="mx-auto mt-4 max-w-3xl text-base text-white/80 md:text-lg">
                            {t(
                                'Portal terpadu pengurusan administrasi online dan sistem penjaminan mutu pendidikan yang transparan, akuntabel, dan bebas pungutan liar.',
                                'An integrated portal for online administrative services and transparent, accountable, extortion-free educational quality assurance.',
                            )}
                        </p>
                    </Reveal>

                    {/* Ringkasan Skor Kepuasan */}
                    <Reveal delay={0.1}>
                        <div className="mx-auto mt-8 flex max-w-md flex-wrap items-center justify-center gap-3">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                                <Star className="size-4 fill-brand-yellow text-brand-yellow" />
                                <span>
                                    {t(
                                        'IKM Pelayanan: 4.84 / 5.00 (Sangat Baik)',
                                        'Service Satisfaction: 4.84 / 5.00 (Excellent)',
                                    )}
                                </span>
                            </div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                                <Shield className="size-4 text-brand-yellow" />
                                <span>
                                    {t(
                                        'Kawasan Bebas Gratifikasi & Pungli',
                                        'Zero-Gratification & Anti-Extortion Zone',
                                    )}
                                </span>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Navigasi Tab Sticky */}
            <div className="sticky top-0 z-20 border-b border-border bg-background/95 shadow-sm backdrop-blur-md">
                <div className="no-scrollbar mx-auto flex max-w-7xl items-center justify-center overflow-x-auto px-4 py-3 md:px-6">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setActiveTab('layanan')}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'layanan'
                                    ? 'scale-105 bg-primary text-primary-foreground shadow-sm'
                                    : 'bg-muted text-foreground/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <FileText className="size-4" />
                            <span>
                                {t(
                                    'Layanan Administrasi Online',
                                    'Online Administrative Services',
                                )}
                            </span>
                        </button>

                        <button
                            onClick={() => setActiveTab('mutu')}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'mutu'
                                    ? 'scale-105 bg-primary text-primary-foreground shadow-sm'
                                    : 'bg-muted text-foreground/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <Award className="size-4" />
                            <span>
                                {t(
                                    'Penjaminan Mutu (SPMI)',
                                    'Quality Assurance (SPMI)',
                                )}
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Isi Konten Berdasarkan Tab */}
            <main className="min-h-[60vh] bg-muted/25 py-12 md:py-20 dark:bg-background">
                <div className="mx-auto max-w-7xl px-4 md:px-6">
                    {/* ============================================================== */}
                    {/* TAB 1: LAYANAN ADMINISTRASI ONLINE */}
                    {/* ============================================================== */}
                    {activeTab === 'layanan' && (
                        <div className="space-y-16">
                            {/* Portal Sistem Terintegrasi */}
                            <section>
                                <Reveal>
                                    <div className="mb-6">
                                        <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                                            {t(
                                                'Akses Cepat Sistem Informasi',
                                                'Information System Quick Access',
                                            )}
                                        </p>
                                        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                            {t(
                                                'Portal Akademik & Kemahasiswaan',
                                                'Academic & Student Portals',
                                            )}
                                        </h2>
                                    </div>
                                </Reveal>

                                <div className="grid gap-6 md:grid-cols-3">
                                    {localizedPortals.map((portal, idx) => (
                                        <Reveal
                                            key={portal.name}
                                            delay={0.05 * idx}
                                        >
                                            <a
                                                href={portal.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="group flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
                                                            {portal.badge}
                                                        </span>
                                                        <ExternalLink className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                                                    </div>
                                                    <h3 className="mt-4 text-lg font-bold text-foreground transition-colors group-hover:text-primary">
                                                        {portal.name}
                                                    </h3>
                                                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                                        {portal.description}
                                                    </p>
                                                </div>
                                                <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-primary">
                                                    <span>
                                                        {t(
                                                            'Buka Portal',
                                                            'Open Portal',
                                                        )}
                                                    </span>
                                                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                                                </div>
                                            </a>
                                        </Reveal>
                                    ))}
                                </div>
                            </section>

                            {/* Alur Prosedur Layanan 4 Langkah */}
                            <section>
                                <Reveal>
                                    <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary-soft/40 to-card p-6 md:p-10">
                                        <div className="text-center">
                                            <span className="text-xs font-bold tracking-widest text-primary uppercase">
                                                {t(
                                                    'Standar Operasional Prosedur',
                                                    'Standard Operating Procedure',
                                                )}
                                            </span>
                                            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                                {t(
                                                    'Alur Pelayanan Administrasi FST',
                                                    'FST Administrative Service Workflow',
                                                )}
                                            </h2>
                                            <p className="mx-auto mt-2 max-w-2xl text-xs text-muted-foreground md:text-sm">
                                                {t(
                                                    'Prosedur baku pengajuan dokumen akademik agar proses cepat, transparan, dan dapat dipantau statusnya.',
                                                    'Standardized procedure for academic document submissions ensuring speed, transparency, and trackable progress.',
                                                )}
                                            </p>
                                        </div>

                                        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                            {localizedAlur.map((alur) => (
                                                <div
                                                    key={alur.step}
                                                    className="relative flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
                                                >
                                                    <div className="mb-3 flex size-8 items-center justify-center rounded-full bg-primary text-xs font-black text-primary-foreground">
                                                        {alur.step}
                                                    </div>
                                                    <h3 className="text-sm font-bold text-foreground">
                                                        {alur.title}
                                                    </h3>
                                                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                                                        {alur.desc}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </Reveal>
                            </section>

                            {/* Katalog Layanan Surat & Dokumen */}
                            <section>
                                <Reveal>
                                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                                        <div>
                                            <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                                                {t(
                                                    'Pengajuan Mandiri',
                                                    'Self-Service Requests',
                                                )}
                                            </p>
                                            <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                                {t(
                                                    'Katalog Layanan Surat & Perizinan',
                                                    'Correspondence & Permit Service Catalog',
                                                )}
                                            </h2>
                                            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                                {t(
                                                    'Pilih jenis layanan persuratan akademik, alumni, atau peminjaman sarana di bawah ini.',
                                                    'Select academic correspondence, alumni services, or facility booking options below.',
                                                )}
                                            </p>
                                        </div>

                                        {/* Kolom Pencarian */}
                                        <div className="relative w-full sm:w-80">
                                            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                                            <input
                                                type="text"
                                                value={searchLayanan}
                                                onChange={(e) =>
                                                    setSearchLayanan(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={t(
                                                    'Cari layanan surat atau perizinan...',
                                                    'Search correspondence or permit services...',
                                                )}
                                                className="h-10 w-full rounded-full border border-input bg-card pr-9 pl-10 text-xs text-foreground shadow-xs outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary"
                                            />
                                            {searchLayanan && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSearchLayanan('')
                                                    }
                                                    aria-label={t(
                                                        'Hapus pencarian',
                                                        'Clear search',
                                                    )}
                                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                >
                                                    <X className="size-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </Reveal>

                                {filteredLayanan.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-border bg-card py-12 text-center text-sm text-muted-foreground">
                                        {t(
                                            'Tidak ada layanan surat atau perizinan yang cocok dengan kata kunci pencarian.',
                                            'No correspondence or permit services match your search.',
                                        )}
                                    </div>
                                ) : (
                                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                        {filteredLayanan.map((layanan, i) => (
                                            <Reveal
                                                key={layanan.id}
                                                delay={0.05 * i}
                                            >
                                                <div className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-sm transition-all hover:shadow-lg">
                                                    <div>
                                                        <h3 className="text-base font-bold text-foreground">
                                                            {layanan.title}
                                                        </h3>
                                                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                                            {
                                                                layanan.description
                                                            }
                                                        </p>

                                                        {/* Syarat Berkas */}
                                                        <div className="mt-4 border-t border-border/70 pt-3">
                                                            <p className="mb-2 text-[11px] font-bold tracking-wider text-foreground uppercase">
                                                                {t(
                                                                    'Persyaratan Berkas:',
                                                                    'Required Documents:',
                                                                )}
                                                            </p>
                                                            <ul className="space-y-1.5 text-xs text-muted-foreground">
                                                                {layanan.requirements.map(
                                                                    (
                                                                        req,
                                                                        idx,
                                                                    ) => (
                                                                        <li
                                                                            key={
                                                                                idx
                                                                            }
                                                                            className="flex items-start gap-1.5"
                                                                        >
                                                                            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                                                            <span>
                                                                                {
                                                                                    req
                                                                                }
                                                                            </span>
                                                                        </li>
                                                                    ),
                                                                )}
                                                            </ul>
                                                        </div>
                                                    </div>

                                                    <div className="mt-6 border-t border-border/70 pt-4">
                                                        <a
                                                            href={
                                                                layanan.targetUrl
                                                            }
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
                                                        >
                                                            <span>
                                                                {
                                                                    layanan.ctaLabel
                                                                }
                                                            </span>
                                                            <ExternalLink className="size-3.5" />
                                                        </a>
                                                    </div>
                                                </div>
                                            </Reveal>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </div>
                    )}

                    {/* ============================================================== */}
                    {/* TAB 2: PENJAMINAN MUTU (SPMI) */}
                    {/* ============================================================== */}
                    {activeTab === 'mutu' && (
                        <div className="space-y-16">
                            {/* Pengantar SPMI */}
                            <Reveal>
                                <div className="grid gap-8 rounded-3xl border border-border/80 bg-card p-6 shadow-sm md:grid-cols-12 md:p-10">
                                    <div className="md:col-span-8">
                                        <span className="text-xs font-bold tracking-widest text-primary uppercase">
                                            {t(
                                                'Gugus Penjaminan Mutu (GPM)',
                                                'Quality Assurance Unit (GPM)',
                                            )}
                                        </span>
                                        <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                            {t(
                                                'Sistem Penjaminan Mutu Internal (SPMI)',
                                                'Internal Quality Assurance System (SPMI)',
                                            )}
                                        </h2>
                                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                                            {t(
                                                'Gugus Penjaminan Mutu FST memastikan siklus penetapan, pelaksanaan, evaluasi, pengendalian, dan peningkatan (PPEPP) standar pendidikan tinggi berjalan secara konsisten di seluruh program studi.',
                                                'The FST Quality Assurance Unit ensures that the PPEPP cycle (Setting, Implementation, Evaluation, Control, and Improvement) of higher education standards operates consistently across every study program.',
                                            )}
                                        </p>
                                        <div className="mt-6 flex flex-wrap gap-4 text-xs font-semibold">
                                            <div className="flex items-center gap-2 rounded-xl bg-muted px-3.5 py-2">
                                                <Award className="size-4 text-primary" />
                                                <span>
                                                    {t(
                                                        'Siklus PPEPP Aktif',
                                                        'Active PPEPP Cycle',
                                                    )}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 rounded-xl bg-muted px-3.5 py-2">
                                                <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                                                <span>
                                                    {t(
                                                        'Audit Mutu Internal (AMI) Tahunan',
                                                        'Annual Internal Quality Audit (AMI)',
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-center md:col-span-4">
                                        <div className="rounded-2xl border border-primary/20 bg-primary-soft p-6 text-center">
                                            <p className="text-3xl font-black text-primary">
                                                98.2%
                                            </p>
                                            <p className="mt-1 text-xs font-bold text-foreground">
                                                {t(
                                                    'Ketercapaian Standar SPMI',
                                                    'SPMI Standard Achievement',
                                                )}
                                            </p>
                                            <p className="mt-1 text-[11px] text-muted-foreground">
                                                {t(
                                                    'Berdasarkan hasil AMI Periode 2025/2026',
                                                    'Based on 2025/2026 AMI Audit Results',
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Reveal>

                            {/* Daftar Dokumen Standar Mutu */}
                            <section>
                                <Reveal>
                                    <div className="mb-6">
                                        <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                                            {t(
                                                'Arsip Resmi',
                                                'Official Archive',
                                            )}
                                        </p>
                                        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                            {t(
                                                'Dokumen Standar & Laporan Mutu',
                                                'Quality Standards & Audit Reports',
                                            )}
                                        </h2>
                                    </div>
                                </Reveal>

                                <div className="grid gap-6 sm:grid-cols-2">
                                    {localizedMutu.map((doc, idx) => (
                                        <Reveal
                                            key={doc.code}
                                            delay={0.05 * idx}
                                        >
                                            <div className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-sm transition-all hover:shadow-md">
                                                <div>
                                                    <div className="flex items-center justify-between border-b border-border/70 pb-3">
                                                        <span className="font-mono text-xs font-bold text-primary">
                                                            {doc.code}
                                                        </span>
                                                        <span className="text-[11px] font-semibold text-muted-foreground">
                                                            {doc.fileType} •{' '}
                                                            {doc.fileSize}
                                                        </span>
                                                    </div>
                                                    <h3 className="mt-3 text-base font-bold text-foreground">
                                                        {doc.title}
                                                    </h3>
                                                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                                        {doc.desc}
                                                    </p>
                                                </div>
                                                <div className="mt-5 border-t border-border/70 pt-3">
                                                    <button
                                                        onClick={() =>
                                                            alert(
                                                                t(
                                                                    `Mengunduh dokumen: ${doc.title}`,
                                                                    `Downloading document: ${doc.title}`,
                                                                ),
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                                                    >
                                                        <Download className="size-3.5" />
                                                        <span>
                                                            {t(
                                                                'Unduh Dokumen Standar',
                                                                'Download Standard Document',
                                                            )}
                                                        </span>
                                                    </button>
                                                </div>
                                            </div>
                                        </Reveal>
                                    ))}
                                </div>
                            </section>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
