/**
 * Tipe konten publik. Bentuknya mengikuti model data di docs/PRD.md
 * supaya nanti tinggal diganti dengan props dari controller Laravel.
 */

export type Banner = {
    id: number;
    title: string;
    subtitle?: string | null;
    imageDesktop: string;
    imageMobile?: string | null;
    imageFit?: 'cover' | 'contain';
    ctaLabel?: string | null;
    ctaUrl?: string | null;
};

export type PostSummary = {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    thumbnail: string;
    category: string;
    publishedAt: string; // ISO 8601
};

export type EventLocationType = 'offline' | 'online' | 'hybrid';
export type EventExecutionStatus = 'scheduled' | 'postponed' | 'cancelled';

export type EventSummary = {
    id: number;
    title: string;
    slug: string;
    category: string;
    startsAt: string;
    endsAt: string;
    locationType: EventLocationType;
    venue?: string | null;
    executionStatus: EventExecutionStatus;
};

export type AnnouncementSummary = {
    id: number;
    title: string;
    slug: string;
    category: string;
    priority: 'normal' | 'important';
    isPinned: boolean;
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
    logo?: string;
    href: string;
};

export type HistoryTimelineItem = {
    year: string;
    title: string;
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
