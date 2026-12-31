export type EventItem = {
    id: number;
    title: string;
    titleEn?: string | null;
    slug: string;
    category: string;
    startsAt: string;
    endsAt: string;
    locationType: 'offline' | 'online' | 'hybrid';
    venue: string;
    venueEn?: string | null;
    speaker?: string;
    organizer: string;
    organizerEn?: string | null;
    description: string;
    descriptionEn?: string | null;
    registrationUrl?: string;
};

export const allEvents: EventItem[] = [];

export const eventCategories = [
    'Semua',
    'Seminar',
    'Kuliah Umum',
    'Workshop',
    'Akademik',
    'Kemahasiswaan',
] as const;
