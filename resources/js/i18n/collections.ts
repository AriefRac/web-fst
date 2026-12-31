import type { AnnouncementItem } from '@/data/announcements';
import type { DocumentItem } from '@/data/documents';
import type { EventItem } from '@/data/events';
import type {
    AlurLayananItem,
    LayananItem,
    PilarZonaIntegritasItem,
    PortalTautanItem,
    StandarMutuItem,
} from '@/data/layanan';
import type { PostDetail } from '@/data/news';
import type { Language } from '@/hooks/use-language';

export function hasStaticPostTranslation(post: PostDetail): boolean {
    return Boolean(post.titleEn && post.excerptEn);
}

export function localizePostDetail(
    post: PostDetail,
    lang: Language,
): PostDetail {
    if (lang !== 'en') return post;
    return {
        ...post,
        title: post.titleEn || post.title,
        excerpt: post.excerptEn || post.excerpt,
        tags: post.tagsEn && post.tagsEn.length > 0 ? post.tagsEn : post.tags,
        content: post.contentEn || post.content,
    };
}

export function hasStaticAnnouncementTranslation(
    item: AnnouncementItem,
): boolean {
    return Boolean(item.titleEn && item.contentEn);
}

export function localizeAnnouncementItem(
    item: AnnouncementItem,
    lang: Language,
): AnnouncementItem {
    if (lang !== 'en') return item;
    return {
        ...item,
        title: item.titleEn || item.title,
        summary: item.summaryEn || item.summary,
        content: item.contentEn || item.content,
        issuer: item.issuerEn || item.issuer,
    };
}

export function hasStaticEventTranslation(item: EventItem): boolean {
    return Boolean(item.titleEn && item.descriptionEn);
}

export function localizeEventItem(item: EventItem, lang: Language): EventItem {
    if (lang !== 'en') return item;
    return {
        ...item,
        title: item.titleEn || item.title,
        venue: item.venueEn || item.venue,
        organizer: item.organizerEn || item.organizer,
        description: item.descriptionEn || item.description,
    };
}

export function hasStaticDocumentTranslation(item: DocumentItem): boolean {
    return Boolean(item.titleEn && item.descriptionEn);
}

export function localizeDocumentItem(
    item: DocumentItem,
    lang: Language,
): DocumentItem {
    if (lang !== 'en') return item;
    return {
        ...item,
        title: item.titleEn || item.title,
        description: item.descriptionEn || item.description,
    };
}

export function localizePortalTautan(
    items: PortalTautanItem[],
    _lang: Language,
): PortalTautanItem[] {
    return items;
}

export function localizeDaftarLayanan(
    items: LayananItem[],
    _lang: Language,
): LayananItem[] {
    return items;
}

export function localizeAlurLayanan(
    items: AlurLayananItem[],
    _lang: Language,
): AlurLayananItem[] {
    return items;
}

export function localizeStandarMutu(
    items: StandarMutuItem[],
    _lang: Language,
): StandarMutuItem[] {
    return items;
}

export function localizePilarZonaIntegritas(
    items: PilarZonaIntegritasItem[],
    _lang: Language,
): PilarZonaIntegritasItem[] {
    return items;
}
