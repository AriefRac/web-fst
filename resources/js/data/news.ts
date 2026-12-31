import type { PostSummary } from '@/types/content';

export type PostDetail = PostSummary & {
    author: string;
    readingTime: number;
    content: string;
    contentEn?: string | null;
    tags: string[];
    tagsEn?: string[] | null;
    relatedSlugs?: string[];
};

export const allPosts: PostDetail[] = [];

export const categories: string[] = [
    'Akademik',
    'Prestasi',
    'Kegiatan',
    'Inovasi',
    'Kerja Sama',
    'Kemahasiswaan',
];
