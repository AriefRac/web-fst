import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    Award,
    BookOpen,
    Building2,
    CheckCircle2,
    Clock,
    Download,
    ExternalLink,
    FileCheck,
    FileText,
    GraduationCap,
    HeartHandshake,
    Lock,
    Mail,
    MessageSquare,
    Phone,
    Send,
    Shield,
    ShieldAlert,
    ShieldCheck,
    Sparkles,
    Star,
    UserCheck,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import {
    alurLayanan,
    daftarLayanan,
    pilarZonaIntegritas,
    portalTautan,
    standarMutu,
} from '@/data/layanan';

type TabType = 'layanan' | 'integritas' | 'mutu' | 'pengaduan';

type Props = {
    initialTab?: TabType;
};

export default function LayananAdministrasi({ initialTab = 'layanan' }: Props) {
    const [activeTab, setActiveTab] = useState<TabType>(initialTab);
    const [filterCategory, setFilterCategory] = useState<string>('semua');

    // State form pengaduan / kritik saran
    const [complaintForm, setComplaintForm] = useState({
        nama: '',
        email: '',
        kategori: 'Layanan Akademik',
        tipePengaduan: 'Kritik & Saran',
        pesan: '',
        anonim: false,
    });
    const [isSubmitted, setIsSubmitted] = useState(false);

    const filteredLayanan = daftarLayanan.filter((item) => {
        if (filterCategory === 'semua') return true;
        return item.category === filterCategory;
    });

    function handleFormSubmit(e: React.FormEvent) {
        e.preventDefault();
        setIsSubmitted(true);
        setTimeout(() => {
            setIsSubmitted(false);
            setComplaintForm({
                nama: '',
                email: '',
                kategori: 'Layanan Akademik',
                tipePengaduan: 'Kritik & Saran',
                pesan: '',
                anonim: false,
            });
        }, 5000);
    }

    return (
        <>
            <Head title="Layanan Publik & Zona Integritas - FST UIN Banten" />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary-strong via-primary to-primary/85 py-16 md:py-24">
                <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl" />

                <div className="relative mx-auto max-w-5xl px-4 text-center md:px-6">
                    <Reveal>
                        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider text-brand-yellow uppercase backdrop-blur-md">
                            <ShieldCheck className="size-3.5" />
                            Pelayanan Publik Prima Menuju WBK & WBBM
                        </span>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            Layanan Publik & Zona Integritas
                        </h1>
                        <p className="mx-auto mt-4 max-w-3xl text-base text-white/80 md:text-lg">
                            Portal terpadu pengurusan administrasi online,
                            penjaminan mutu pendidikan, serta kanal pengaduan
                            masyarakat yang transparan, akuntabel, dan bebas
                            pungutan liar.
                        </p>
                    </Reveal>

                    {/* Ringkasan Skor Kepuasan */}
                    <Reveal delay={0.1}>
                        <div className="mx-auto mt-8 flex max-w-md flex-wrap items-center justify-center gap-3">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                                <Star className="size-4 fill-brand-yellow text-brand-yellow" />
                                <span>IKM Pelayanan: 4.84 / 5.00 (Sangat Baik)</span>
                            </div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                                <Shield className="size-4 text-brand-yellow" />
                                <span>Kawasan Bebas Gratifikasi & Pungli</span>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Navigasi Tab Sticky */}
            <div className="sticky top-0 z-20 border-b bg-white/95 dark:bg-neutral-950/90 shadow-sm backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-center overflow-x-auto no-scrollbar px-4 py-3 md:px-6">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setActiveTab('layanan')}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'layanan'
                                    ? 'bg-primary text-white shadow-sm scale-105'
                                    : 'bg-neutral-100 dark:bg-neutral-800 text-foreground/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <FileText className="size-4" />
                            <span>Layanan Administrasi Online</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('integritas')}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'integritas'
                                    ? 'bg-primary text-white shadow-sm scale-105'
                                    : 'bg-neutral-100 dark:bg-neutral-800 text-foreground/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <ShieldCheck className="size-4" />
                            <span>Zona Integritas (WBK)</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('mutu')}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'mutu'
                                    ? 'bg-primary text-white shadow-sm scale-105'
                                    : 'bg-neutral-100 dark:bg-neutral-800 text-foreground/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <Award className="size-4" />
                            <span>Penjaminan Mutu (SPMI)</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('pengaduan')}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'pengaduan'
                                    ? 'bg-primary text-white shadow-sm scale-105'
                                    : 'bg-neutral-100 dark:bg-neutral-800 text-foreground/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <MessageSquare className="size-4" />
                            <span>Pengaduan, PPID & PPKS</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Isi Konten Berdasarkan Tab */}
            <main className="min-h-[60vh] bg-neutral-50/50 dark:bg-neutral-950 py-12 md:py-20">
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
                                            Akses Cepat Sistem Informasi
                                        </p>
                                        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                            Portal Akademik & Kemahasiswaan
                                        </h2>
                                    </div>
                                </Reveal>

                                <div className="grid gap-6 md:grid-cols-3">
                                    {portalTautan.map((portal, idx) => (
                                        <Reveal key={portal.name} delay={0.05 * idx}>
                                            <a
                                                href={portal.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="group flex h-full flex-col justify-between rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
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
                                                    <span>Buka Portal</span>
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
                                    <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary-soft/40 to-white p-6 md:p-10">
                                        <div className="text-center">
                                            <span className="text-xs font-bold tracking-widest text-primary uppercase">
                                                Standar Operasional Prosedur
                                            </span>
                                            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                                Alur Pelayanan Administrasi FST
                                            </h2>
                                            <p className="mx-auto mt-2 max-w-2xl text-xs text-muted-foreground md:text-sm">
                                                Prosedur baku pengajuan dokumen akademik agar proses cepat, transparan, dan dapat dipantau statusnya.
                                            </p>
                                        </div>

                                        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                            {alurLayanan.map((alur) => (
                                                <div
                                                    key={alur.step}
                                                    className="relative flex flex-col rounded-2xl bg-white dark:bg-neutral-900 p-5 shadow-sm border border-neutral-100 dark:border-neutral-800"
                                                >
                                                    <div className="mb-3 flex size-8 items-center justify-center rounded-full bg-primary font-black text-white text-xs">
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
                                                Pengajuan Mandiri
                                            </p>
                                            <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                                Katalog Layanan Surat & Perizinan
                                            </h2>
                                            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                                Pilih jenis layanan persuratan akademik, alumni, atau peminjaman sarana di bawah ini.
                                            </p>
                                        </div>

                                        {/* Filter Kategori */}
                                        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                                            {['semua', 'akademik', 'alumni', 'sarana'].map(
                                                (cat) => (
                                                    <button
                                                        key={cat}
                                                        onClick={() => setFilterCategory(cat)}
                                                        className={`rounded-full px-3.5 py-1.5 font-bold uppercase tracking-wider transition-all ${
                                                            filterCategory === cat
                                                                ? 'bg-primary text-white shadow-sm'
                                                                : 'bg-white dark:bg-neutral-900 border text-foreground/70 hover:bg-neutral-100 dark:bg-neutral-800'
                                                        }`}
                                                    >
                                                        {cat === 'semua'
                                                            ? 'Semua Layanan'
                                                            : cat}
                                                    </button>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </Reveal>

                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {filteredLayanan.map((layanan, i) => (
                                        <Reveal key={layanan.id} delay={0.05 * i}>
                                            <div className="flex h-full flex-col justify-between rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm transition-all hover:shadow-lg">
                                                <div>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold text-primary uppercase tracking-wide">
                                                            {layanan.category}
                                                        </span>
                                                        <span className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                                                            <Clock className="size-3 text-primary" />
                                                            {layanan.processTime}
                                                        </span>
                                                    </div>

                                                    <h3 className="mt-3 text-base font-bold text-foreground">
                                                        {layanan.title}
                                                    </h3>
                                                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                                        {layanan.description}
                                                    </p>

                                                    {/* Syarat Berkas */}
                                                    <div className="mt-4 border-t border-neutral-100 dark:border-neutral-800 pt-3">
                                                        <p className="mb-2 text-[11px] font-bold text-foreground uppercase tracking-wider">
                                                            Persyaratan Berkas:
                                                        </p>
                                                        <ul className="space-y-1.5 text-xs text-muted-foreground">
                                                            {layanan.requirements.map(
                                                                (req, idx) => (
                                                                    <li
                                                                        key={idx}
                                                                        className="flex items-start gap-1.5"
                                                                    >
                                                                        <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 mt-0.5" />
                                                                        <span>{req}</span>
                                                                    </li>
                                                                ),
                                                            )}
                                                        </ul>
                                                    </div>
                                                </div>

                                                <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                                                    <a
                                                        href={layanan.targetUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-primary-strong"
                                                    >
                                                        <span>{layanan.ctaLabel}</span>
                                                        <ExternalLink className="size-3.5" />
                                                    </a>
                                                </div>
                                            </div>
                                        </Reveal>
                                    ))}
                                </div>
                            </section>
                        </div>
                    )}

                    {/* ============================================================== */}
                    {/* TAB 2: ZONA INTEGRITAS (WBK-WBBM) */}
                    {/* ============================================================== */}
                    {activeTab === 'integritas' && (
                        <div className="space-y-16">
                            {/* Maklumat Pelayanan */}
                            <Reveal>
                                <div className="rounded-3xl border-2 border-brand-yellow/30 bg-gradient-to-br from-amber-500/10 via-white to-primary-soft/30 p-8 text-center md:p-12 shadow-sm">
                                    <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-yellow text-brand-yellow-foreground shadow-md mb-4">
                                        <Award className="size-7" />
                                    </div>
                                    <span className="text-xs font-bold tracking-widest text-primary uppercase">
                                        Komitmen Bersama Dekanat FST
                                    </span>
                                    <h2 className="mt-2 text-2xl font-black text-foreground md:text-3xl">
                                        Maklumat Pelayanan Fakultas Sains dan Teknologi
                                    </h2>
                                    <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-foreground/80 md:text-base italic">
                                        &ldquo;Dengan ini, kami pimpinan dan seluruh civitas akademika Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten menyatakan sanggup menyelenggarakan pelayanan publik sesuai standar pelayanan yang telah ditetapkan, dan apabila tidak menepati janji ini, kami siap menerima sanksi sesuai ketentuan peraturan perundang-undangan.&rdquo;
                                    </p>
                                    <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white dark:bg-neutral-900 px-5 py-2 text-xs font-bold text-primary shadow-sm border border-neutral-200 dark:border-neutral-800">
                                        <CheckCircle2 className="size-4 text-emerald-600" />
                                        <span>Dekan & Jajaran Pimpinan FST UIN Banten</span>
                                    </div>
                                </div>
                            </Reveal>

                            {/* 6 Pilar Area Perubahan */}
                            <section>
                                <Reveal>
                                    <div className="mb-6">
                                        <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                                            Reformasi Birokrasi
                                        </p>
                                        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                            6 Area Perubahan Zona Integritas (WBK & WBBM)
                                        </h2>
                                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                            Pilar penguatan tata kelola institusi dalam rangka mewujudkan birokrasi yang bersih, akuntabel, dan melayani.
                                        </p>
                                    </div>
                                </Reveal>

                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                    {pilarZonaIntegritas.map((pilar, idx) => (
                                        <Reveal key={pilar.number} delay={0.05 * idx}>
                                            <div className="flex h-full flex-col rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm transition-all hover:shadow-lg">
                                                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
                                                    <span className="text-xl font-black text-primary font-mono">
                                                        {pilar.number}
                                                    </span>
                                                    <ShieldCheck className="size-5 text-brand-yellow" />
                                                </div>
                                                <h3 className="mt-3 text-base font-bold text-foreground">
                                                    {pilar.title}
                                                </h3>
                                                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                                    {pilar.desc}
                                                </p>
                                            </div>
                                        </Reveal>
                                    ))}
                                </div>
                            </section>
                        </div>
                    )}

                    {/* ============================================================== */}
                    {/* TAB 3: PENJAMINAN MUTU (SPMI) */}
                    {/* ============================================================== */}
                    {activeTab === 'mutu' && (
                        <div className="space-y-16">
                            {/* Pengantar SPMI */}
                            <Reveal>
                                <div className="grid gap-8 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm md:grid-cols-12 md:p-10">
                                    <div className="md:col-span-8">
                                        <span className="text-xs font-bold tracking-widest text-primary uppercase">
                                            Gugus Penjaminan Mutu (GPM)
                                        </span>
                                        <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                            Sistem Penjaminan Mutu Internal (SPMI)
                                        </h2>
                                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                                            Gugus Penjaminan Mutu FST memastikan siklus penetapan, pelaksanaan, evaluasi, pengendalian, dan peningkatan (PPEPP) standar pendidikan tinggi berjalan secara konsisten di seluruh program studi.
                                        </p>
                                        <div className="mt-6 flex flex-wrap gap-4 text-xs font-semibold">
                                            <div className="flex items-center gap-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 px-3.5 py-2">
                                                <Award className="size-4 text-primary" />
                                                <span>Siklus PPEPP Aktif</span>
                                            </div>
                                            <div className="flex items-center gap-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 px-3.5 py-2">
                                                <CheckCircle2 className="size-4 text-emerald-600" />
                                                <span>Audit Mutu Internal (AMI) Tahunan</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-center md:col-span-4">
                                        <div className="rounded-2xl bg-primary-soft p-6 text-center border border-primary/20">
                                            <p className="text-3xl font-black text-primary">
                                                98.2%
                                            </p>
                                            <p className="mt-1 text-xs font-bold text-foreground">
                                                Ketercapaian Standar SPMI
                                            </p>
                                            <p className="mt-1 text-[11px] text-muted-foreground">
                                                Berdasarkan hasil AMI Periode 2025/2026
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
                                            Arsip Resmi
                                        </p>
                                        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                            Dokumen Standar & Laporan Mutu
                                        </h2>
                                    </div>
                                </Reveal>

                                <div className="grid gap-6 sm:grid-cols-2">
                                    {standarMutu.map((doc, idx) => (
                                        <Reveal key={doc.code} delay={0.05 * idx}>
                                            <div className="flex h-full flex-col justify-between rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm transition-all hover:shadow-md">
                                                <div>
                                                    <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
                                                        <span className="font-mono text-xs font-bold text-primary">
                                                            {doc.code}
                                                        </span>
                                                        <span className="text-[11px] font-semibold text-muted-foreground">
                                                            {doc.fileType} • {doc.fileSize}
                                                        </span>
                                                    </div>
                                                    <h3 className="mt-3 text-base font-bold text-foreground">
                                                        {doc.title}
                                                    </h3>
                                                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                                        {doc.desc}
                                                    </p>
                                                </div>
                                                <div className="mt-5 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                                                    <button
                                                        onClick={() => alert(`Mengunduh dokumen: ${doc.title}`)}
                                                        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                                                    >
                                                        <Download className="size-3.5" />
                                                        <span>Unduh Dokumen Standar</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </Reveal>
                                    ))}
                                </div>
                            </section>
                        </div>
                    )}

                    {/* ============================================================== */}
                    {/* TAB 4: PENGADUAN, PPID & PPKS */}
                    {/* ============================================================== */}
                    {activeTab === 'pengaduan' && (
                        <div className="space-y-16">
                            {/* Tiga Kanal Utama: WBS, PPID, PPKS */}
                            <div className="grid gap-6 md:grid-cols-3">
                                {/* PPID */}
                                <Reveal delay={0.05}>
                                    <div className="flex h-full flex-col justify-between rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm">
                                        <div>
                                            <div className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 font-bold">
                                                <BookOpen className="size-5" />
                                            </div>
                                            <h3 className="text-lg font-bold text-foreground">
                                                Layanan PPID Fakultas
                                            </h3>
                                            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                                Pejabat Pengelola Informasi dan Dokumentasi (PPID) menjamin hak publik untuk memperoleh informasi yang transparan dan akuntabel sesuai UU KIP No. 14 Tahun 2008.
                                            </p>
                                        </div>
                                        <div className="mt-6 border-t border-neutral-100 dark:border-neutral-800 pt-3">
                                            <span className="text-[11px] font-semibold text-muted-foreground block">
                                                Email: ppid.fst@uinbanten.ac.id
                                            </span>
                                        </div>
                                    </div>
                                </Reveal>

                                {/* WBS */}
                                <Reveal delay={0.1}>
                                    <div className="flex h-full flex-col justify-between rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm">
                                        <div>
                                            <div className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 font-bold">
                                                <ShieldAlert className="size-5" />
                                            </div>
                                            <h3 className="text-lg font-bold text-foreground">
                                                Whistleblowing System (WBS)
                                            </h3>
                                            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                                Kanal pelaporan dugaan penyimpangan, maladministrasi, atau pungutan liar dengan perlindungan kerahasiaan identitas pelapor (*whistleblower protection*).
                                            </p>
                                        </div>
                                        <div className="mt-6 border-t border-neutral-100 dark:border-neutral-800 pt-3">
                                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700">
                                                <Lock className="size-3" />
                                                100% Identitas Terlindungi & Rahasia
                                            </span>
                                        </div>
                                    </div>
                                </Reveal>

                                {/* Satgas PPKS */}
                                <Reveal delay={0.15}>
                                    <div className="flex h-full flex-col justify-between rounded-2xl border border-primary/30 bg-primary-soft/30 p-6 shadow-sm">
                                        <div>
                                            <div className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-primary text-white font-bold">
                                                <HeartHandshake className="size-5" />
                                            </div>
                                            <h3 className="text-lg font-bold text-foreground">
                                                Satgas PPKS Kampus
                                            </h3>
                                            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                                Pencegahan dan Penanganan Kekerasan Seksual. Menyediakan pendampingan psikologis, medis, dan advokasi hukum dengan ruang aman dan tanpa stigma.
                                            </p>
                                        </div>
                                        <div className="mt-6 border-t border-primary/20 pt-3">
                                            <a
                                                href="https://wa.me/6281234567890?text=Halo%20Satgas%20PPKS%20FST"
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                                            >
                                                <Phone className="size-3.5" />
                                                <span>Hotline Darurat PPKS: 0812-3456-7890</span>
                                            </a>
                                        </div>
                                    </div>
                                </Reveal>
                            </div>

                            {/* Formulir Pengaduan, Kritik & Saran */}
                            <section>
                                <Reveal>
                                    <div className="overflow-hidden rounded-3xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm md:p-10">
                                        <div className="mb-6">
                                            <span className="text-xs font-bold tracking-widest text-primary uppercase">
                                                Kanal Aspirasi & Pengaduan
                                            </span>
                                            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                                Kirimkan Masukan, Kritik, atau Laporan Anda
                                            </h2>
                                            <p className="mt-2 text-xs text-muted-foreground md:text-sm">
                                                Setiap masukan sangat berharga bagi kami untuk terus meningkatkan mutu pelayanan akademik dan kebersihan birokrasi di lingkungan Fakultas Sains dan Teknologi.
                                            </p>
                                        </div>

                                        {isSubmitted ? (
                                            <div className="rounded-2xl bg-emerald-50 p-6 text-center border border-emerald-200">
                                                <CheckCircle2 className="mx-auto size-12 text-emerald-600 mb-2" />
                                                <h3 className="text-lg font-bold text-emerald-900">
                                                    Terima Kasih, Laporan Berhasil Dikirim!
                                                </h3>
                                                <p className="mt-1 text-xs text-emerald-700">
                                                    Pengaduan / aspirasi Anda telah masuk ke sistem dan akan ditindaklanjuti oleh Tim Pengawasan Layanan FST dalam 1–2 hari kerja.
                                                </p>
                                            </div>
                                        ) : (
                                            <form onSubmit={handleFormSubmit} className="space-y-4">
                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    <div>
                                                        <label className="block text-xs font-bold text-foreground mb-1">
                                                            Nama Lengkap
                                                        </label>
                                                        <input
                                                            type="text"
                                                            disabled={complaintForm.anonim}
                                                            value={complaintForm.anonim ? 'Anonim (Dirahasiakan)' : complaintForm.nama}
                                                            onChange={(e) =>
                                                                setComplaintForm({
                                                                    ...complaintForm,
                                                                    nama: e.target.value,
                                                                })
                                                            }
                                                            placeholder="Nama Anda..."
                                                            required={!complaintForm.anonim}
                                                            className="h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 px-3.5 text-xs outline-none focus:border-primary focus:bg-white dark:bg-neutral-900"
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="block text-xs font-bold text-foreground mb-1">
                                                            Alamat Email / Nomor Kontak
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={complaintForm.email}
                                                            onChange={(e) =>
                                                                setComplaintForm({
                                                                    ...complaintForm,
                                                                    email: e.target.value,
                                                                })
                                                            }
                                                            placeholder="email@uinbanten.ac.id / WhatsApp..."
                                                            required
                                                            className="h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 px-3.5 text-xs outline-none focus:border-primary focus:bg-white dark:bg-neutral-900"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    <div>
                                                        <label className="block text-xs font-bold text-foreground mb-1">
                                                            Jenis Laporan
                                                        </label>
                                                        <select
                                                            value={complaintForm.tipePengaduan}
                                                            onChange={(e) =>
                                                                setComplaintForm({
                                                                    ...complaintForm,
                                                                    tipePengaduan: e.target.value,
                                                                })
                                                            }
                                                            className="h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 px-3 text-xs outline-none focus:border-primary focus:bg-white dark:bg-neutral-900"
                                                        >
                                                            <option value="Kritik & Saran">Kritik & Saran Perbaikan Layanan</option>
                                                            <option value="Pengaduan Layanan">Keluhan Keterlambatan Layanan</option>
                                                            <option value="WBS / Gratifikasi">Laporan Dugaan Pungli / WBS</option>
                                                            <option value="Permohonan Informasi">Permohonan Informasi Publik (PPID)</option>
                                                        </select>
                                                    </div>

                                                    <div>
                                                        <label className="block text-xs font-bold text-foreground mb-1">
                                                            Kategori Bidang
                                                        </label>
                                                        <select
                                                            value={complaintForm.kategori}
                                                            onChange={(e) =>
                                                                setComplaintForm({
                                                                    ...complaintForm,
                                                                    kategori: e.target.value,
                                                                })
                                                            }
                                                            className="h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 px-3 text-xs outline-none focus:border-primary focus:bg-white dark:bg-neutral-900"
                                                        >
                                                            <option value="Layanan Akademik">Layanan Tata Usaha & Akademik</option>
                                                            <option value="Sarana & Lab">Fasilitas Kelas & Laboratorium</option>
                                                            <option value="Kemahasiswaan">Kegiatan Kemahasiswaan & Ormawa</option>
                                                            <option value="Keuangan & UKT">Layanan Keuangan & UKT</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block text-xs font-bold text-foreground mb-1">
                                                        Uraian Laporan / Saran
                                                    </label>
                                                    <textarea
                                                        rows={4}
                                                        value={complaintForm.pesan}
                                                        onChange={(e) =>
                                                            setComplaintForm({
                                                                ...complaintForm,
                                                                pesan: e.target.value,
                                                            })
                                                        }
                                                        placeholder="Sampaikan pesan, keluhan, kronologi, atau saran perbaikan Anda secara terperinci..."
                                                        required
                                                        className="w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 p-3.5 text-xs outline-none focus:border-primary focus:bg-white dark:bg-neutral-900"
                                                    />
                                                </div>

                                                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                                                    <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={complaintForm.anonim}
                                                            onChange={(e) =>
                                                                setComplaintForm({
                                                                    ...complaintForm,
                                                                    anonim: e.target.checked,
                                                                })
                                                            }
                                                            className="rounded text-primary focus:ring-primary"
                                                        />
                                                        <span>Kirim sebagai Pelapor Anonim (Nama Dirahasiakan)</span>
                                                    </label>

                                                    <button
                                                        type="submit"
                                                        className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-primary-strong"
                                                    >
                                                        <Send className="size-3.5" />
                                                        <span>Kirim Laporan / Masukan</span>
                                                    </button>
                                                </div>
                                            </form>
                                        )}
                                    </div>
                                </Reveal>
                            </section>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
