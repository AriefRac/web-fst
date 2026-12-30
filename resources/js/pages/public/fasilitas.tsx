import { Head } from '@inertiajs/react';
import { Expand, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { PageHeader } from '@/components/public/page-header';
import {
    useAutoTranslateEntries,
    type AutoTranslateEntry,
} from '@/hooks/use-auto-translate';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';

type FacilityCategory = 'laboratorium' | 'ruangan-khusus' | 'lainnya';

type FacilityItem = {
    id: string;
    nameId: string;
    nameEn: string;
    descriptionId: string;
    descriptionEn: string;
    category: FacilityCategory;
    image: string;
};

const CATEGORY_TABS: {
    key: 'semua' | FacilityCategory;
    labelId: string;
    labelEn: string;
}[] = [
    { key: 'semua', labelId: 'Semua', labelEn: 'All' },
    { key: 'laboratorium', labelId: 'Laboratorium', labelEn: 'Laboratories' },
    {
        key: 'ruangan-khusus',
        labelId: 'Ruangan Khusus',
        labelEn: 'Special Rooms',
    },
    { key: 'lainnya', labelId: 'Lainnya', labelEn: 'Others' },
];

const FACILITIES: FacilityItem[] = [
    {
        id: 'lab-komputasi',
        nameId: 'Laboratorium Komputasi & AI',
        nameEn: 'Computing & AI Laboratory',
        descriptionId:
            'Dilengkapi perangkat workstation berperforma tinggi untuk praktikum pemrograman, kecerdasan buatan, dan rekayasa perangkat lunak.',
        descriptionEn:
            'Equipped with high-performance workstations for programming, artificial intelligence, and software engineering practicums.',
        category: 'laboratorium',
        image: 'https://picsum.photos/seed/fst-lab-komputasi/900/600',
    },
    {
        id: 'lab-fisika',
        nameId: 'Laboratorium Fisika & Instrumentasi',
        nameEn: 'Physics & Instrumentation Laboratory',
        descriptionId:
            'Fasilitas praktikum dan eksperimen bidang optik, elektronika, material maju, serta riset energi terbarukan.',
        descriptionEn:
            'Laboratory facilities for optics, electronics, advanced materials, and renewable energy experiments.',
        category: 'laboratorium',
        image: 'https://picsum.photos/seed/fst-lab-fisika/900/600',
    },
    {
        id: 'lab-kimia',
        nameId: 'Laboratorium Kimia Analisis & Halal',
        nameEn: 'Analytical Chemistry & Halal Laboratory',
        descriptionId:
            'Menunjang praktikum analisis senyawa kimia, sintesis material, serta pengujian laboratorium berbasis riset produk halal.',
        descriptionEn:
            'Supports chemical compound analysis, material synthesis, and halal product laboratory testing.',
        category: 'laboratorium',
        image: 'https://picsum.photos/seed/fst-lab-kimia/900/600',
    },
    {
        id: 'lab-biologi',
        nameId: 'Laboratorium Bioteknologi & Mikrobiologi',
        nameEn: 'Biotechnology & Microbiology Laboratory',
        descriptionId:
            'Sarana pengamatan mikroskopis, kultur jaringan, serta penelitian biodiversitas dan ekologi terapan.',
        descriptionEn:
            'Facilities for microscopic observation, tissue culture, and applied biodiversity and ecology research.',
        category: 'laboratorium',
        image: 'https://picsum.photos/seed/fst-lab-biologi/900/600',
    },
    {
        id: 'ruang-smart-class',
        nameId: 'Ruang Kuliah Cerdas (Smart Classroom)',
        nameEn: 'Smart Classroom',
        descriptionId:
            'Ruang perkuliahan interaktif dengan proyektor definisi tinggi, perangkat telekonferensi, dan tata ruang ergonomis.',
        descriptionEn:
            'Interactive lecture room with high-definition projection, teleconferencing gear, and ergonomic seating.',
        category: 'ruangan-khusus',
        image: 'https://picsum.photos/seed/fst-smart-classroom/900/600',
    },
    {
        id: 'ruang-auditorium',
        nameId: 'Auditorium & Ruang Seminar',
        nameEn: 'Auditorium & Seminar Hall',
        descriptionId:
            'Ruang pertemuan berkapasitas besar untuk penyelenggaraan kuliah umum, seminar ilmiah, dan sidang terbuka.',
        descriptionEn:
            'Large-capacity venue for guest lectures, scientific conferences, and open academic defenses.',
        category: 'ruangan-khusus',
        image: 'https://picsum.photos/seed/fst-auditorium-room/900/600',
    },
    {
        id: 'ruang-baca',
        nameId: 'Perpustakaan & Ruang Baca',
        nameEn: 'Library & Reading Room',
        descriptionId:
            'Ruang koleksi buku referensi sains-teknologi, arsip tugas akhir, serta area belajar yang nyaman dan tenang.',
        descriptionEn:
            'Reference collection space for science textbooks, thesis archives, and a quiet study environment.',
        category: 'ruangan-khusus',
        image: 'https://picsum.photos/seed/fst-reading-room/900/600',
    },
    {
        id: 'ruang-sidang',
        nameId: 'Ruang Sidang & Rapat Akademik',
        nameEn: 'Defense & Academic Meeting Room',
        descriptionId:
            'Ruangan khusus pelaksanaan ujian seminar proposal, sidang munaqasyah skripsi, dan rapat koordinasi pimpinan.',
        descriptionEn:
            'Dedicated room for thesis proposal seminars, final oral examinations, and faculty coordination meetings.',
        category: 'ruangan-khusus',
        image: 'https://picsum.photos/seed/fst-meeting-room/900/600',
    },
    {
        id: 'ptsp',
        nameId: 'Pelayanan Terpadu Satu Pintu (PTSP)',
        nameEn: 'One-Stop Service Desk (PTSP)',
        descriptionId:
            'Loket layanan administrasi terpadu bagi mahasiswa, dosen, dan tamu untuk pengurusan surat dan informasi akademik.',
        descriptionEn:
            'Integrated administrative service counter for students, lecturers, and guests handling academic letters and inquiries.',
        category: 'lainnya',
        image: 'https://picsum.photos/seed/fst-ptsp-desk/900/600',
    },
    {
        id: 'musholla',
        nameId: 'Musholla Fakultas',
        nameEn: 'Faculty Prayer Room',
        descriptionId:
            'Tempat ibadah yang bersih dan sejuk bagi seluruh sivitas akademika di lingkungan gedung fakultas.',
        descriptionEn:
            'Clean and comfortable prayer space available for the entire academic community inside the faculty building.',
        category: 'lainnya',
        image: 'https://picsum.photos/seed/fst-musholla/900/600',
    },
    {
        id: 'student-lounge',
        nameId: 'Teras Diskusi & Ruang Laktasi',
        nameEn: 'Discussion Terrace & Lactation Room',
        descriptionId:
            'Area berkumpul dan diskusi mahasiswa yang dilengkapi akses Wi-Fi serta ruang laktasi yang nyaman dan privat.',
        descriptionEn:
            'Student gathering and discussion area with campus Wi-Fi alongside a comfortable, private lactation room.',
        category: 'lainnya',
        image: 'https://picsum.photos/seed/fst-lounge/900/600',
    },
    {
        id: 'akses-parkir',
        nameId: 'Area Parkir & Jalur Ramah Disabilitas',
        nameEn: 'Parking Area & Accessible Pathways',
        descriptionId:
            'Fasilitas parkir tertata serta jalur landai (ramp) untuk memastikan aksesibilitas yang aman bagi semua pengunjung.',
        descriptionEn:
            'Organized parking zones and accessible ramps ensuring safe mobility for every campus visitor.',
        category: 'lainnya',
        image: 'https://picsum.photos/seed/fst-access/900/600',
    },
];

const DENAH_IMAGE = 'https://picsum.photos/seed/fst-denah-gedung/1400/800';

type FloorPlanItem = {
    id: number;
    title: string;
    description: string;
    image: string;
};

export default function Fasilitas({
    facilities: dbFacilities,
    floorPlans: dbFloorPlans,
}: {
    facilities?: FacilityItem[] | null;
    floorPlans?: FloorPlanItem[] | null;
}) {
    const resolvedFacilities =
        dbFacilities && dbFacilities.length > 0 ? dbFacilities : FACILITIES;
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);
    const [selectedCategory, setSelectedCategory] = useState<
        'semua' | FacilityCategory
    >('semua');
    const [isDenahOpen, setIsDenahOpen] = useState(false);
    const [activeFloorIdx, setActiveFloorIdx] = useState(0);

    const rawFloorPlans: FloorPlanItem[] = useMemo(
        () =>
            dbFloorPlans && dbFloorPlans.length > 0
                ? dbFloorPlans
                : [
                      {
                          id: 0,
                          title: t(
                              `Denah Lokasi Fasilitas ${facultyName}`,
                              `${facultyName} Facility Floor Plan`,
                          ),
                          description: t(
                              'Panduan visual tata letak ruangan, laboratorium, dan area layanan di lingkungan gedung fakultas.',
                              'Visual guide showing the layout of rooms, laboratories, and service areas across the faculty building.',
                          ),
                          image: DENAH_IMAGE,
                      },
                  ],
        [dbFloorPlans, facultyName, t],
    );

    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        const entries: AutoTranslateEntry[] = [];

        if (dbFacilities && dbFacilities.length > 0) {
            for (const item of dbFacilities) {
                if ((!item.nameEn || item.nameEn === item.nameId) && item.nameId) {
                    entries.push({
                        key: `fac:${item.id}:name`,
                        text: item.nameId,
                    });
                }
                if (
                    (!item.descriptionEn ||
                        item.descriptionEn === item.descriptionId) &&
                    item.descriptionId
                ) {
                    entries.push({
                        key: `fac:${item.id}:desc`,
                        text: item.descriptionId,
                    });
                }
            }
        }

        if (dbFloorPlans && dbFloorPlans.length > 0) {
            for (const plan of dbFloorPlans) {
                if (plan.title) {
                    entries.push({
                        key: `floor:${plan.id}:title`,
                        text: plan.title,
                    });
                }
            }
        }

        return entries;
    }, [dbFacilities, dbFloorPlans, language]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    const localizedFacilities = useMemo(
        () =>
            resolvedFacilities.map((item) => ({
                ...item,
                nameEn:
                    item.nameEn && item.nameEn !== item.nameId
                        ? item.nameEn
                        : (autoMap[`fac:${item.id}:name`] ?? item.nameId),
                descriptionEn:
                    item.descriptionEn &&
                    item.descriptionEn !== item.descriptionId
                        ? item.descriptionEn
                        : (autoMap[`fac:${item.id}:desc`] ??
                          item.descriptionId),
            })),
        [autoMap, resolvedFacilities],
    );

    const resolvedFloorPlans = useMemo(
        () =>
            rawFloorPlans.map((plan) => ({
                ...plan,
                title:
                    language === 'en' && dbFloorPlans && dbFloorPlans.length > 0
                        ? (autoMap[`floor:${plan.id}:title`] ?? plan.title)
                        : plan.title,
            })),
        [autoMap, dbFloorPlans, language, rawFloorPlans],
    );

    const currentFloorPlan =
        resolvedFloorPlans[activeFloorIdx] ?? resolvedFloorPlans[0];

    const directorySections = useMemo(() => {
        const categories = CATEGORY_TABS.filter(
            (
                tab,
            ): tab is {
                key: FacilityCategory;
                labelId: string;
                labelEn: string;
            } =>
                tab.key !== 'semua' &&
                (selectedCategory === 'semua' || tab.key === selectedCategory),
        );

        return categories
            .map((cat) => ({
                ...cat,
                items: localizedFacilities.filter(
                    (item) => item.category === cat.key,
                ),
            }))
            .filter((section) => section.items.length > 0);
    }, [localizedFacilities, selectedCategory]);

    return (
        <>
            <Head
                title={t(
                    `Fasilitas - ${facultyName}`,
                    `Facilities - ${facultyName}`,
                )}
            />

            <PageHeader
                eyebrow={t('Tata Kelola', 'Governance')}
                title={t('Fasilitas Fakultas', 'Faculty Facilities')}
                description={t(
                    `Galeri sarana dan prasarana penunjang kegiatan akademik, praktikum, riset, serta pelayanan di lingkungan ${facultyName}.`,
                    `Gallery of infrastructure supporting academic activities, practicums, research, and campus services at ${facultyName}.`,
                )}
                decoration="building"
            />

            {/* Section Denah Lokasi Fasilitas (Paling Atas) */}
            <section className="border-b border-border bg-muted/20 py-6 sm:py-8 md:py-10 dark:bg-background">
                <div className="mx-auto max-w-7xl px-4 md:px-6">
                    <Reveal>
                        <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-5 sm:gap-4">
                            <h2 className="text-xl leading-snug font-extrabold tracking-tight text-amber-600 sm:text-2xl md:text-3xl dark:text-brand-yellow">
                                {t(
                                    `Denah Lokasi Fasilitas ${facultyName}`,
                                    `${facultyName} Facility Floor Plan`,
                                )}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setIsDenahOpen(true)}
                                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-xs transition-colors hover:border-primary hover:text-primary"
                            >
                                <Expand className="size-3.5" />
                                <span>
                                    {t('Perbesar Denah', 'Enlarge Floor Plan')}
                                </span>
                            </button>
                        </div>

                        {resolvedFloorPlans.length > 1 && (
                            <div className="mb-4 flex flex-wrap gap-2">
                                {resolvedFloorPlans.map((plan, idx) => (
                                    <button
                                        key={plan.id}
                                        type="button"
                                        onClick={() => setActiveFloorIdx(idx)}
                                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                                            activeFloorIdx === idx
                                                ? 'bg-primary text-primary-foreground shadow-sm'
                                                : 'border border-border bg-card text-foreground/80 hover:border-primary/40 hover:text-primary'
                                        }`}
                                    >
                                        {plan.title}
                                    </button>
                                ))}
                            </div>
                        )}
                    </Reveal>

                    <Reveal delay={0.08}>
                        <button
                            type="button"
                            onClick={() => setIsDenahOpen(true)}
                            className="group block w-full overflow-hidden rounded-3xl border-2 border-border bg-card shadow-md transition-all hover:border-primary/50 hover:shadow-xl"
                        >
                            <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                                <img
                                    src={currentFloorPlan.image}
                                    alt={currentFloorPlan.title}
                                    loading="lazy"
                                    className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                                />
                            </div>
                        </button>
                    </Reveal>
                </div>
            </section>

            {/* Filter Kategori Sticky */}
            <div className="sticky top-0 z-20 border-b border-border bg-background shadow-sm">
                <div className="no-scrollbar mx-auto flex max-w-7xl items-center justify-start gap-1.5 overflow-x-auto px-4 py-2.5 sm:justify-center sm:gap-2 sm:py-3 md:px-6">
                    {CATEGORY_TABS.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setSelectedCategory(tab.key)}
                            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition-all sm:px-4 sm:py-1.5 sm:text-sm ${
                                selectedCategory === tab.key
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'bg-muted text-foreground/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            {language === 'en' ? tab.labelEn : tab.labelId}
                        </button>
                    ))}
                </div>
            </div>

            <main className="bg-muted/25 py-6 sm:py-8 md:py-12 dark:bg-background">
                <div className="mx-auto max-w-7xl space-y-7 px-4 sm:space-y-10 md:px-6">
                    {/* Direktori Fasilitas Berdasarkan Kategori */}
                    <div className="space-y-7 sm:space-y-10">
                        {directorySections.map((section) => (
                            <section key={section.key} id={section.key}>
                                <Reveal>
                                    <div className="mb-4 flex items-baseline justify-between border-b border-border pb-2.5 sm:mb-6 sm:pb-3">
                                        <h2 className="border-l-4 border-primary pl-2.5 text-lg leading-snug font-extrabold tracking-tight text-amber-600 sm:pl-3 sm:text-xl md:text-2xl dark:text-brand-yellow">
                                            {language === 'en'
                                                ? section.labelEn
                                                : section.labelId}
                                        </h2>
                                        <span className="text-[11px] font-semibold text-muted-foreground sm:text-xs">
                                            {section.items.length}{' '}
                                            {t('Fasilitas', 'Facilities')}
                                        </span>
                                    </div>
                                </Reveal>

                                <div className="grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-3">
                                    {section.items.map((item, idx) => {
                                        const name =
                                            language === 'en'
                                                ? item.nameEn
                                                : item.nameId;
                                        const description =
                                            language === 'en'
                                                ? item.descriptionEn
                                                : item.descriptionId;

                                        return (
                                            <Reveal
                                                key={item.id}
                                                delay={0.04 * idx}
                                            >
                                                <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg sm:rounded-2xl">
                                                    <div className="aspect-[16/10] overflow-hidden bg-muted">
                                                        <img
                                                            src={item.image}
                                                            alt={name}
                                                            loading="lazy"
                                                            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                        />
                                                    </div>
                                                    <div className="flex flex-1 flex-col p-3 sm:p-5 md:p-6">
                                                        <h3 className="text-xs leading-snug font-bold text-foreground sm:text-base md:text-lg">
                                                            {name}
                                                        </h3>
                                                        <p className="mt-1 line-clamp-2 text-[10.5px] leading-snug text-muted-foreground sm:mt-2 sm:line-clamp-none sm:text-sm sm:leading-relaxed">
                                                            {description}
                                                        </p>
                                                    </div>
                                                </article>
                                            </Reveal>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                    </div>
                </div>
            </main>

            {/* Modal Lightbox Perbesar Foto Denah */}
            {isDenahOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={t(
                        'Pratinjau Denah Fasilitas',
                        'Facility Floor Plan Preview',
                    )}
                    onClick={() => setIsDenahOpen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-h-[90vh] max-w-6xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
                    >
                        <button
                            type="button"
                            onClick={() => setIsDenahOpen(false)}
                            aria-label={t('Tutup pratinjau', 'Close preview')}
                            className="absolute top-3 right-3 z-10 flex size-9 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-black"
                        >
                            <X className="size-4" />
                        </button>
                        <img
                            src={currentFloorPlan.image}
                            alt={currentFloorPlan.title}
                            className="max-h-[85vh] w-auto object-contain"
                        />
                    </div>
                </div>
            )}
        </>
    );
}
