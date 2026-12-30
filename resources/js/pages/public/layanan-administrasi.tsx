import { Head } from '@inertiajs/react';
import {
    Award,
    CheckCircle2,
    ChevronDown,
    Download,
    ExternalLink,
    FileText,
    Search,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { alurLayanan, daftarLayanan, standarMutu } from '@/data/layanan';
import {
    useAutoTranslateEntries,
    type AutoTranslateEntry,
} from '@/hooks/use-auto-translate';
import { useLanguage } from '@/hooks/use-language';
import {
    localizeAlurLayanan,
    localizeDaftarLayanan,
    localizeStandarMutu,
} from '@/i18n/collections';
import { parseGDriveUrl } from '@/lib/gdrive';

type TabType = 'layanan' | 'mutu';

export type ServicePortalProp = {
    id: number;
    name: string;
    nameEn?: string | null;
    description: string;
    descriptionEn?: string | null;
    url: string;
};

export type ServiceFlowProp = {
    id?: number;
    step: number;
    title: string;
    titleEn?: string | null;
    desc: string;
    descEn?: string | null;
};

export type AdministrativeServiceProp = {
    id: string;
    dbId?: number;
    title: string;
    titleEn?: string | null;
    description: string;
    descriptionEn?: string | null;
    requirements: string[];
    requirementsEn?: string[] | null;
    targetUrl?: string | null;
    isExternal?: boolean;
};

export type SpmiProfileProp = {
    title: string;
    titleEn?: string | null;
    description: string;
    descriptionEn?: string | null;
    cycleLabel: string;
    cycleLabelEn?: string | null;
    auditLabel: string;
    auditLabelEn?: string | null;
    achievementValue: string;
    achievementLabel: string;
    achievementLabelEn?: string | null;
    achievementPeriod: string;
    achievementPeriodEn?: string | null;
};

export type QualityStandardProp = {
    id: number | string;
    title: string;
    titleEn?: string | null;
    desc: string;
    descEn?: string | null;
    documentUrl?: string | null;
    downloadUrl?: string | null;
};

type Props = {
    initialTab?: TabType;
    flows?: ServiceFlowProp[] | null;
    services?: AdministrativeServiceProp[] | null;
    spmiProfile?: SpmiProfileProp | null;
    qualityStandards?: QualityStandardProp[] | null;
};

export default function LayananAdministrasi({
    initialTab = 'layanan',
    flows,
    services,
    spmiProfile,
    qualityStandards,
}: Props) {
    const { language, t } = useLanguage();
    const [activeTab, setActiveTab] = useState<TabType>(initialTab);
    const [searchLayanan, setSearchLayanan] = useState<string>('');
    const [openReqIds, setOpenReqIds] = useState<Record<string, boolean>>({});

    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        const entries: AutoTranslateEntry[] = [];

        if (flows) {
            for (const alur of flows) {
                const k = alur.id ?? alur.step;
                if (!alur.titleEn && alur.title) {
                    entries.push({ key: `alur:${k}:title`, text: alur.title });
                }
                if (!alur.descEn && alur.desc) {
                    entries.push({ key: `alur:${k}:desc`, text: alur.desc });
                }
            }
        }

        if (services) {
            for (const item of services) {
                if (!item.titleEn && item.title) {
                    entries.push({ key: `svc:${item.id}:title`, text: item.title });
                }
                if (!item.descriptionEn && item.description) {
                    entries.push({
                        key: `svc:${item.id}:desc`,
                        text: item.description,
                    });
                }
                if (
                    (!item.requirementsEn ||
                        item.requirementsEn.length === 0) &&
                    item.requirements.length > 0
                ) {
                    item.requirements.forEach((req, idx) => {
                        if (req) {
                            entries.push({
                                key: `svc:${item.id}:req:${idx}`,
                                text: req,
                            });
                        }
                    });
                }
            }
        }

        if (spmiProfile) {
            if (!spmiProfile.titleEn && spmiProfile.title) {
                entries.push({
                    key: 'spmi:title',
                    text: spmiProfile.title,
                });
            }
            if (!spmiProfile.descriptionEn && spmiProfile.description) {
                entries.push({
                    key: 'spmi:desc',
                    text: spmiProfile.description,
                });
            }
            if (!spmiProfile.cycleLabelEn && spmiProfile.cycleLabel) {
                entries.push({
                    key: 'spmi:cycle',
                    text: spmiProfile.cycleLabel,
                });
            }
            if (!spmiProfile.auditLabelEn && spmiProfile.auditLabel) {
                entries.push({
                    key: 'spmi:audit',
                    text: spmiProfile.auditLabel,
                });
            }
            if (
                !spmiProfile.achievementLabelEn &&
                spmiProfile.achievementLabel
            ) {
                entries.push({
                    key: 'spmi:achLabel',
                    text: spmiProfile.achievementLabel,
                });
            }
            if (
                !spmiProfile.achievementPeriodEn &&
                spmiProfile.achievementPeriod
            ) {
                entries.push({
                    key: 'spmi:achPeriod',
                    text: spmiProfile.achievementPeriod,
                });
            }
        }

        if (qualityStandards) {
            for (const doc of qualityStandards) {
                if (!doc.titleEn && doc.title) {
                    entries.push({ key: `qs:${doc.id}:title`, text: doc.title });
                }
                if (!doc.descEn && doc.desc) {
                    entries.push({ key: `qs:${doc.id}:desc`, text: doc.desc });
                }
            }
        }

        return entries;
    }, [flows, language, qualityStandards, services, spmiProfile]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    function toggleRequirements(id: string) {
        setOpenReqIds((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    }

    const localizedAlur = flows
        ? flows.map((alur) => {
              const k = alur.id ?? alur.step;
              return {
                  step: alur.step,
                  title:
                      language === 'en'
                          ? alur.titleEn ||
                            autoMap[`alur:${k}:title`] ||
                            alur.title
                          : alur.title,
                  desc:
                      language === 'en'
                          ? alur.descEn || autoMap[`alur:${k}:desc`] || alur.desc
                          : alur.desc,
              };
          })
        : localizeAlurLayanan(alurLayanan, language);

    const localizedLayanan = services
        ? services.map((item) => ({
              id: item.id,
              title:
                  language === 'en'
                      ? item.titleEn ||
                        autoMap[`svc:${item.id}:title`] ||
                        item.title
                      : item.title,
              description:
                  language === 'en'
                      ? item.descriptionEn ||
                        autoMap[`svc:${item.id}:desc`] ||
                        item.description
                      : item.description,
              requirements:
                  language === 'en'
                      ? item.requirementsEn && item.requirementsEn.length > 0
                          ? item.requirementsEn
                          : item.requirements.map(
                                (req, idx) =>
                                    autoMap[`svc:${item.id}:req:${idx}`] ?? req,
                            )
                      : item.requirements,
              targetUrl: item.targetUrl ?? null,
              isExternal: item.isExternal ?? true,
          }))
        : localizeDaftarLayanan(daftarLayanan, language).map((item) => ({
              id: item.id,
              title: item.title,
              description: item.description,
              requirements: item.requirements,
              targetUrl: item.targetUrl ?? null,
              isExternal: item.isExternal ?? true,
          }));

    const spmiOverview = {
        title: spmiProfile
            ? language === 'en'
                ? spmiProfile.titleEn ||
                  autoMap['spmi:title'] ||
                  spmiProfile.title
                : spmiProfile.title
            : t(
                  'Sistem Penjaminan Mutu Internal (SPMI)',
                  'Internal Quality Assurance System (SPMI)',
              ),
        description: spmiProfile
            ? language === 'en'
                ? spmiProfile.descriptionEn ||
                  autoMap['spmi:desc'] ||
                  spmiProfile.description
                : spmiProfile.description
            : t(
                  'Gugus Penjaminan Mutu FST memastikan siklus penetapan, pelaksanaan, evaluasi, pengendalian, dan peningkatan (PPEPP) standar pendidikan tinggi berjalan secara konsisten di seluruh program studi.',
                  'The FST Quality Assurance Unit ensures that the PPEPP cycle (Setting, Implementation, Evaluation, Control, and Improvement) of higher education standards operates consistently across every study program.',
              ),
        cycleLabel: spmiProfile
            ? language === 'en'
                ? spmiProfile.cycleLabelEn ||
                  autoMap['spmi:cycle'] ||
                  spmiProfile.cycleLabel
                : spmiProfile.cycleLabel
            : t('Siklus PPEPP Aktif', 'Active PPEPP Cycle'),
        auditLabel: spmiProfile
            ? language === 'en'
                ? spmiProfile.auditLabelEn ||
                  autoMap['spmi:audit'] ||
                  spmiProfile.auditLabel
                : spmiProfile.auditLabel
            : t(
                  'Audit Mutu Internal (AMI) Tahunan',
                  'Annual Internal Quality Audit (AMI)',
              ),
        achievementValue: spmiProfile?.achievementValue ?? '98.2%',
        achievementLabel: spmiProfile
            ? language === 'en'
                ? spmiProfile.achievementLabelEn ||
                  autoMap['spmi:achLabel'] ||
                  spmiProfile.achievementLabel
                : spmiProfile.achievementLabel
            : t('Ketercapaian Standar SPMI', 'SPMI Standard Achievement'),
        achievementPeriod: spmiProfile
            ? language === 'en'
                ? spmiProfile.achievementPeriodEn ||
                  autoMap['spmi:achPeriod'] ||
                  spmiProfile.achievementPeriod
                : spmiProfile.achievementPeriod
            : t(
                  'Berdasarkan hasil AMI Periode 2025/2026',
                  'Based on 2025/2026 AMI Audit Results',
              ),
    };

    const localizedMutu = qualityStandards
        ? qualityStandards.map((doc) => ({
              id: doc.id,
              title:
                  language === 'en'
                      ? doc.titleEn ||
                        autoMap[`qs:${doc.id}:title`] ||
                        doc.title
                      : doc.title,
              desc:
                  language === 'en'
                      ? doc.descEn || autoMap[`qs:${doc.id}:desc`] || doc.desc
                      : doc.desc,
              documentUrl: doc.documentUrl ?? null,
              downloadUrl: doc.downloadUrl ?? null,
          }))
        : localizeStandarMutu(standarMutu, language).map((doc) => ({
              id: doc.id,
              title: doc.title,
              desc: doc.desc,
              documentUrl: doc.documentUrl ?? null,
              downloadUrl: null as string | null,
          }));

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
            <section className="relative overflow-hidden bg-gradient-to-br from-surface-purple via-primary to-primary/85 py-7 sm:py-10 md:py-16 dark:from-surface-purple dark:via-[#2b0b47] dark:to-neutral-950">
                <div className="relative mx-auto max-w-5xl px-4 text-center md:px-6">
                    <Reveal disableOnMobile>
                        <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {t(
                                'Layanan Administrasi & Penjaminan Mutu',
                                'Administrative Services & Quality Assurance',
                            )}
                        </h1>
                        <p className="mx-auto mt-2 max-w-3xl text-[11px] leading-snug text-white/85 sm:mt-4 sm:text-base sm:leading-relaxed md:text-lg">
                            {t(
                                'Portal terpadu pengurusan administrasi online dan sistem penjaminan mutu pendidikan yang transparan, akuntabel, dan bebas pungutan liar.',
                                'An integrated portal for online administrative services and transparent, accountable, extortion-free educational quality assurance.',
                            )}
                        </p>
                    </Reveal>
                </div>
            </section>

            {/* Navigasi Tab Sticky */}
            <div className="sticky top-0 z-20 border-b border-border bg-background shadow-sm">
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
            <main className="min-h-[60vh] bg-muted/25 py-7 sm:py-10 md:py-12 dark:bg-background">
                <div className="mx-auto max-w-7xl px-4 md:px-6">
                    {/* ============================================================== */}
                    {/* TAB 1: LAYANAN ADMINISTRASI ONLINE */}
                    {/* ============================================================== */}
                    {activeTab === 'layanan' && (
                        <div className="space-y-8 sm:space-y-10">
                            {/* Alur Prosedur Layanan 4 Langkah */}
                            <section>
                                <Reveal disableOnMobile>
                                    <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary-soft/40 to-card p-6 md:p-8">
                                        <div className="text-center">
                                            <h2 className="text-2xl font-bold tracking-tight text-amber-600 md:text-3xl dark:text-brand-yellow">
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
                                <Reveal disableOnMobile>
                                    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                                        <div>
                                            <h2 className="text-2xl font-bold tracking-tight text-amber-600 md:text-3xl dark:text-brand-yellow">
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
                                        {filteredLayanan.map((layanan, i) => {
                                            const isReqOpen = Boolean(
                                                openReqIds[layanan.id],
                                            );

                                            return (
                                                <Reveal
                                                    disableOnMobile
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

                                                            {/* Syarat Berkas (Gulir Buka-Tutup) */}
                                                            {layanan.requirements
                                                                .length > 0 && (
                                                                <div className="mt-4 border-t border-border/70 pt-3">
                                                                    <button
                                                                        type="button"
                                                                        aria-expanded={
                                                                            isReqOpen
                                                                        }
                                                                        onClick={() =>
                                                                            toggleRequirements(
                                                                                layanan.id,
                                                                            )
                                                                        }
                                                                        className="flex w-full items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-left text-[11px] font-bold tracking-wider text-foreground uppercase transition-colors hover:border-primary/40 hover:bg-primary-soft/50"
                                                                    >
                                                                        <span>
                                                                            {t(
                                                                                'Persyaratan Berkas',
                                                                                'Required Documents',
                                                                            )}{' '}
                                                                            (
                                                                            {
                                                                                layanan
                                                                                    .requirements
                                                                                    .length
                                                                            }
                                                                            )
                                                                        </span>
                                                                        <ChevronDown
                                                                            className={`size-4 shrink-0 text-primary transition-transform duration-200 ${
                                                                                isReqOpen
                                                                                    ? 'rotate-180'
                                                                                    : ''
                                                                            }`}
                                                                        />
                                                                    </button>

                                                                    {isReqOpen && (
                                                                        <ul className="mt-2.5 space-y-1.5 text-xs text-muted-foreground">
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
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>

                                                        {layanan.targetUrl && (
                                                            <div className="mt-5 border-t border-border/70 pt-4">
                                                                <a
                                                                    href={
                                                                        layanan.targetUrl
                                                                    }
                                                                    target={
                                                                        layanan.isExternal
                                                                            ? '_blank'
                                                                            : undefined
                                                                    }
                                                                    rel={
                                                                        layanan.isExternal
                                                                            ? 'noreferrer'
                                                                            : undefined
                                                                    }
                                                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
                                                                >
                                                                    <span>
                                                                        {t(
                                                                            'Ajukan',
                                                                            'Apply',
                                                                        )}
                                                                    </span>
                                                                    {layanan.isExternal && (
                                                                        <ExternalLink className="size-3.5" />
                                                                    )}
                                                                </a>
                                                            </div>
                                                        )}
                                                    </div>
                                                </Reveal>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>
                        </div>
                    )}

                    {/* ============================================================== */}
                    {/* TAB 2: PENJAMINAN MUTU (SPMI) */}
                    {/* ============================================================== */}
                    {activeTab === 'mutu' && (
                        <div className="space-y-8 sm:space-y-10">
                            {/* Pengantar SPMI */}
                            <Reveal disableOnMobile>
                                <div className="grid gap-6 rounded-3xl border border-border/80 bg-card p-6 shadow-sm md:grid-cols-12 md:p-8">
                                    <div className="md:col-span-8">
                                        <h2 className="text-2xl font-bold tracking-tight text-amber-600 md:text-3xl dark:text-brand-yellow">
                                            {spmiOverview.title}
                                        </h2>
                                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                                            {spmiOverview.description}
                                        </p>
                                        <div className="mt-6 flex flex-wrap gap-4 text-xs font-semibold">
                                            <div className="flex items-center gap-2 rounded-xl bg-muted px-3.5 py-2">
                                                <Award className="size-4 text-primary" />
                                                <span>
                                                    {spmiOverview.cycleLabel}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 rounded-xl bg-muted px-3.5 py-2">
                                                <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                                                <span>
                                                    {spmiOverview.auditLabel}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-center md:col-span-4">
                                        <div className="rounded-2xl border border-primary/20 bg-primary-soft p-6 text-center">
                                            <p className="text-3xl font-black text-primary">
                                                {spmiOverview.achievementValue}
                                            </p>
                                            <p className="mt-1 text-xs font-bold text-foreground">
                                                {spmiOverview.achievementLabel}
                                            </p>
                                            <p className="mt-1 text-[11px] text-muted-foreground">
                                                {spmiOverview.achievementPeriod}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Reveal>

                            {/* Daftar Dokumen Standar Mutu */}
                            <section>
                                <Reveal disableOnMobile>
                                    <div className="mb-5">
                                        <h2 className="text-2xl font-bold tracking-tight text-amber-600 md:text-3xl dark:text-brand-yellow">
                                            {t(
                                                'Dokumen Standar & Laporan Mutu',
                                                'Quality Standards & Audit Reports',
                                            )}
                                        </h2>
                                    </div>
                                </Reveal>

                                <div className="grid gap-6 sm:grid-cols-2">
                                    {localizedMutu.map((doc, idx) => {
                                        const parsedDrive = doc.documentUrl
                                            ? parseGDriveUrl(doc.documentUrl)
                                            : null;
                                        const downloadHref =
                                            parsedDrive?.downloadUrl ??
                                            doc.downloadUrl ??
                                            doc.documentUrl ??
                                            null;
                                        const isExternalDownload = downloadHref
                                            ? /^https?:\/\//i.test(
                                                  downloadHref,
                                              ) || Boolean(parsedDrive)
                                            : false;

                                        return (
                                            <Reveal
                                                disableOnMobile
                                                key={doc.id}
                                                delay={0.05 * idx}
                                            >
                                                <div className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-sm transition-all hover:shadow-md">
                                                    <div>
                                                        <h3 className="text-base font-bold text-foreground">
                                                            {doc.title}
                                                        </h3>
                                                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                                            {doc.desc}
                                                        </p>
                                                    </div>
                                                    <div className="mt-5 border-t border-border/70 pt-3">
                                                        {downloadHref ? (
                                                            <a
                                                                href={
                                                                    downloadHref
                                                                }
                                                                target={
                                                                    isExternalDownload
                                                                        ? '_blank'
                                                                        : undefined
                                                                }
                                                                rel={
                                                                    isExternalDownload
                                                                        ? 'noopener noreferrer'
                                                                        : undefined
                                                                }
                                                                download={
                                                                    !isExternalDownload
                                                                        ? ''
                                                                        : undefined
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
                                                            </a>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                                <FileText className="size-3.5" />
                                                                <span>
                                                                    {t(
                                                                        'Dokumen belum tersedia',
                                                                        'Document not yet available',
                                                                    )}
                                                                </span>
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </Reveal>
                                        );
                                    })}
                                </div>
                            </section>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
