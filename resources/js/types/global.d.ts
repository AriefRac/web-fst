import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

export type SiteSettingsShared = {
    address: string;
    phone: string;
    phoneHref: string;
    email: string;
    mapsQuery: string;
    mapsUrl: string;
    socials: {
        instagram: string | null;
        youtube: string | null;
        facebook: string | null;
        tiktok: string | null;
    };
    links: {
        pmb: string;
        portalAkademik: string;
        ppid: string;
    };
    studentCount: number;
    dean: {
        name: string;
        photo: string | null;
        greeting: string;
        greetingEn: string;
    };
    profileVideo: {
        youtubeId: string;
    };
};

export type NavStudyProgramShared = {
    name: string;
    slug: string;
    href: string;
};

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            flash?: {
                success?: string | null;
                error?: string | null;
            };
            siteSettings?: SiteSettingsShared | null;
            navStudyPrograms?: NavStudyProgramShared[] | null;
            onlineVisitors?: number;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
