export type AnnouncementItem = {
    id: number;
    title: string;
    titleEn?: string | null;
    slug: string;
    category: string;
    priority: 'normal' | 'important';
    isPinned?: boolean;
    publishedAt: string;
    validUntil?: string;
    summary: string;
    summaryEn?: string | null;
    content: string;
    contentEn?: string | null;
    attachmentName?: string;
    attachmentSize?: string;
    issuer: string;
    issuerEn?: string | null;
};

export const allAnnouncements: AnnouncementItem[] = [];

export const announcementCategories = [
    'Semua',
    'Akademik',
    'Beasiswa',
    'Kemahasiswaan',
    'Keuangan',
    'Umum',
] as const;
