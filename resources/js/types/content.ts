/**
 * Tipe konten publik. Bentuknya mengikuti model data di docs/PRD.md
 * supaya nanti tinggal diganti dengan props dari controller Laravel.
 */

export type Banner = {
    id: number;
    title: string;
    titleEn?: string | null;
    subtitle?: string | null;
    subtitleEn?: string | null;
    imageDesktop: string;
    imageMobile?: string | null;
    imageFit?: 'cover' | 'contain';
    ctaLabel?: string | null;
    ctaLabelEn?: string | null;
    ctaUrl?: string | null;
    /** Tanggal ISO 8601 agenda terdekat untuk menampilkan visual kalender pada Slide 3. */
    calendarDate?: string | null;
};

export type PostSummary = {
    id: number;
    title: string;
    titleEn?: string | null;
    slug: string;
    excerpt: string;
    excerptEn?: string | null;
    thumbnail: string;
    category: string;
    publishedAt: string; // ISO 8601
};

export type EventLocationType = 'offline' | 'online' | 'hybrid';
export type EventExecutionStatus = 'scheduled' | 'postponed' | 'cancelled';

export type EventSummary = {
    id: number;
    title: string;
    titleEn?: string | null;
    slug: string;
    category: string;
    startsAt: string;
    endsAt: string;
    locationType: EventLocationType;
    venue?: string | null;
    venueEn?: string | null;
    executionStatus: EventExecutionStatus;
};

export type AnnouncementSummary = {
    id: number;
    title: string;
    titleEn?: string | null;
    slug: string;
    category: string;
    priority: 'normal' | 'important';
    isPinned: boolean;
    thumbnail?: string | null;
    publishedAt: string;
};

export type LecturerEducation = {
    degree: string;
    field: string;
    institution: string;
    year: string;
};

export type LecturerPosition = {
    role: string;
    unit: string;
    period: string;
};

export type LecturerSummary = {
    id: number;
    name: string; // sudah termasuk gelar
    slug: string;
    photo?: string | null;
    studyProgram: string;
    functionalPosition: string;
    expertise: string[];
    educationHistory: LecturerEducation[];
    positionsHeld: LecturerPosition[];
    sintaUrl?: string | null;
    scholarUrl?: string | null;
    scopusUrl?: string | null;
};

export type StaffMemberSummary = {
    id: number;
    name: string;
    position: string;
    unit: string;
    email?: string | null;
    photo?: string | null;
};

export type DocumentCategoryLink = {
    label: string;
    count: number;
    href: string;
};

export type StudyProgramSummary = {
    id: number;
    name: string;
    slug: string;
    degree: string;
    accreditation: string;
    description?: string;
    coverImage?: string;
    logo?: string;
    href: string;
};

export type ProgramAccreditation = {
    id: number;
    studyProgram: string;
    degree: string;
    accreditation: string;
    validUntil: string;
    decreeNumber?: string | null;
    issuer?: string | null;
    certificateUrl?: string | null;
};

export type ScholarshipStatus = 'Dibuka' | 'Segera Dibuka' | 'Ditutup';

export type ScholarshipSummary = {
    id: number;
    title: string;
    titleEn?: string | null;
    provider?: string | null;
    providerEn?: string | null;
    shortDescription: string;
    shortDescriptionEn?: string | null;
    poster: string;
    /** Tanggal buka pendaftaran format YYYY-MM-DD (diatur admin di CMS). */
    registrationStart: string;
    /** Tanggal tutup pendaftaran format YYYY-MM-DD (diatur admin di CMS). */
    registrationEnd: string;
    /** Label periode opsional; jika kosong diformat otomatis dari start–end. */
    registrationPeriod?: string;
    registrationUrl: string;
    /** Status opsional jika perlu override manual; default dihitung otomatis dari tanggal berjalan. */
    status?: ScholarshipStatus;
};

export type HistoryTimelineItem = {
    year: string;
    title: string;
    description?: string;
};

export type SekilasFstContent = {
    historyTitle: string;
    historyParagraphs: string[];
    timeline: HistoryTimelineItem[];
    vision: string;
    missions: string[];
    objectives: string[];
    strategicTargets: string[];
};

export type AlumniTestimonial = {
    id: number;
    name: string;
    photo?: string | null;
    graduationYear: string;
    studyProgram: string;
    message: string;
};

export type OrgSlotBranch =
    | 'dekan'
    | 'wakil-dekan'
    | 'prodi'
    | 'laboratorium'
    | 'tata-usaha'
    | 'fungsional';

export type OrgTier = {
    level: number;
    name: string;
    description: string;
};

export type OrgChartThemeKey = 'amber' | 'blue' | 'rose' | 'violet' | 'teal';

export type OrgDivision = {
    code: string;
    name: string;
    taskDescription: string;
    tierLevel: number;
    parentDivisionCode?: string | null;
    /** Kode slot atasan jika divisi ditempatkan langsung di bawah suatu jabatan (opsional). */
    parentSlotCode?: string | null;
    /** Warna aksen cabang pada tampilan bagan (otomatis dirotasi bila kosong). */
    themeColor?: OrgChartThemeKey;
    order: number;
};

export type OrgPositionHolder = {
    /** ID master SDM (Dosen/Tendik) untuk integrasi drag & drop CMS. */
    staffId?: number | null;
    staffType?: 'dosen' | 'tendik';
    name: string;
    photo?: string | null;
    unitDetail?: string | null;
};

export type OrgPositionSlot = {
    /** Kode slot jabatan tetap pada struktur organisasi (target drop di CMS). */
    slotCode: string;
    title: string;
    shortTitle?: string;
    /** Level tier jabatan (1 = Dekanat, 2 = Divisi, 3 = Pelaksana/Sub-unit, dst. fleksibel via CMS). */
    tierLevel: number;
    divisionCode: string;
    branch: OrgSlotBranch;
    /** Kode slot atasan langsung dalam bagan hierarki. */
    parentSlotCode?: string | null;
    studyProgram?: string | null;
    prodiRole?: 'Ketua' | 'Sekretaris' | null;
    order: number;
    /** Pemangku jabatan saat ini (`null` jika slot belum diisi admin). */
    holder: OrgPositionHolder | null;
};
