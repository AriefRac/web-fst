import { useMemo } from 'react';
import type { AnnouncementItem } from '@/data/announcements';
import type { DocumentItem } from '@/data/documents';
import type { EventItem } from '@/data/events';
import type { PostDetail } from '@/data/news';
import {
    useAutoTranslateEntries,
    type AutoTranslateEntry,
} from '@/hooks/use-auto-translate';
import type { Language } from '@/hooks/use-language';
import {
    hasStaticAnnouncementTranslation,
    hasStaticDocumentTranslation,
    hasStaticEventTranslation,
    hasStaticPostTranslation,
    localizeAnnouncementItem,
    localizeDocumentItem,
    localizeEventItem,
    localizePostDetail,
} from '@/i18n/collections';
import {
    hasStaticAnnouncementSummaryTranslation,
    hasStaticEventSummaryTranslation,
    hasStaticPostSummaryTranslation,
    hasStaticScholarshipTranslation,
    localizeAnnouncementSummary,
    localizeEventSummary,
    localizePostSummary,
    localizeScholarship,
} from '@/i18n/dummy-content';
import type {
    AnnouncementSummary,
    EventSummary,
    PostSummary,
    ScholarshipSummary,
} from '@/types/content';

export function useLocalizedPostSummaries(
    posts: PostSummary[],
    language: Language,
): PostSummary[] {
    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        const entries: AutoTranslateEntry[] = [];
        for (const post of posts) {
            if (hasStaticPostSummaryTranslation(post)) continue;
            entries.push(
                { key: `ps:${post.id}:title`, text: post.title },
                { key: `ps:${post.id}:excerpt`, text: post.excerpt },
            );
        }
        return entries;
    }, [language, posts]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    return useMemo(
        () =>
            posts.map((post) => {
                const localized = localizePostSummary(post, language);
                if (
                    language !== 'en' ||
                    hasStaticPostSummaryTranslation(post)
                ) {
                    return localized;
                }
                return {
                    ...localized,
                    title: autoMap[`ps:${post.id}:title`] ?? localized.title,
                    excerpt:
                        autoMap[`ps:${post.id}:excerpt`] ?? localized.excerpt,
                };
            }),
        [autoMap, language, posts],
    );
}

export function useLocalizedAnnouncementSummaries(
    items: AnnouncementSummary[],
    language: Language,
): AnnouncementSummary[] {
    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        return items
            .filter((item) => !hasStaticAnnouncementSummaryTranslation(item))
            .map((item) => ({ key: `as:${item.id}:title`, text: item.title }));
    }, [items, language]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    return useMemo(
        () =>
            items.map((item) => {
                const localized = localizeAnnouncementSummary(item, language);
                if (
                    language !== 'en' ||
                    hasStaticAnnouncementSummaryTranslation(item)
                ) {
                    return localized;
                }
                return {
                    ...localized,
                    title: autoMap[`as:${item.id}:title`] ?? localized.title,
                };
            }),
        [autoMap, items, language],
    );
}

export function useLocalizedEventSummaries(
    events: EventSummary[],
    language: Language,
): EventSummary[] {
    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        const entries: AutoTranslateEntry[] = [];
        for (const ev of events) {
            if (hasStaticEventSummaryTranslation(ev)) continue;
            entries.push({ key: `es:${ev.id}:title`, text: ev.title });
            if (ev.venue) {
                entries.push({ key: `es:${ev.id}:venue`, text: ev.venue });
            }
        }
        return entries;
    }, [events, language]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    return useMemo(
        () =>
            events.map((ev) => {
                const localized = localizeEventSummary(ev, language);
                if (language !== 'en' || hasStaticEventSummaryTranslation(ev)) {
                    return localized;
                }
                return {
                    ...localized,
                    title: autoMap[`es:${ev.id}:title`] ?? localized.title,
                    venue: ev.venue
                        ? (autoMap[`es:${ev.id}:venue`] ?? localized.venue)
                        : localized.venue,
                };
            }),
        [autoMap, events, language],
    );
}

export function useLocalizedPosts(
    posts: PostDetail[],
    language: Language,
    includeContent = false,
): PostDetail[] {
    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        const entries: AutoTranslateEntry[] = [];
        for (const post of posts) {
            if (hasStaticPostTranslation(post)) continue;
            const preserve = post.author ? [post.author] : [];
            if (!post.titleEn) {
                entries.push({
                    key: `p:${post.id}:title`,
                    text: post.title,
                    preserve,
                });
            }
            if (!post.excerptEn) {
                entries.push({
                    key: `p:${post.id}:excerpt`,
                    text: post.excerpt,
                    preserve,
                });
            }
            if (includeContent && !post.contentEn && post.content.trim()) {
                entries.push({
                    key: `p:${post.id}:content`,
                    text: post.content,
                    format: 'html',
                    preserve,
                });
            }
        }
        return entries;
    }, [includeContent, language, posts]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    return useMemo(
        () =>
            posts.map((post) => {
                const localized = localizePostDetail(post, language);
                if (language !== 'en' || hasStaticPostTranslation(post)) {
                    return localized;
                }
                return {
                    ...localized,
                    title:
                        post.titleEn ||
                        autoMap[`p:${post.id}:title`] ||
                        localized.title,
                    excerpt:
                        post.excerptEn ||
                        autoMap[`p:${post.id}:excerpt`] ||
                        localized.excerpt,
                    content:
                        post.contentEn ||
                        autoMap[`p:${post.id}:content`] ||
                        localized.content,
                };
            }),
        [autoMap, language, posts],
    );
}

export function useLocalizedAnnouncements(
    items: AnnouncementItem[],
    language: Language,
): AnnouncementItem[] {
    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        const entries: AutoTranslateEntry[] = [];
        for (const item of items) {
            if (hasStaticAnnouncementTranslation(item)) continue;
            if (!item.titleEn) {
                entries.push({ key: `a:${item.id}:title`, text: item.title });
            }
            if (!item.summaryEn) {
                entries.push({
                    key: `a:${item.id}:summary`,
                    text: item.summary,
                });
            }
            if (!item.contentEn && item.content.trim()) {
                entries.push({
                    key: `a:${item.id}:content`,
                    text: item.content,
                    format: 'html',
                });
            }
            if (!item.issuerEn && item.issuer.trim()) {
                entries.push({ key: `a:${item.id}:issuer`, text: item.issuer });
            }
        }
        return entries;
    }, [items, language]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    return useMemo(
        () =>
            items.map((item) => {
                const localized = localizeAnnouncementItem(item, language);
                if (
                    language !== 'en' ||
                    hasStaticAnnouncementTranslation(item)
                ) {
                    return localized;
                }
                return {
                    ...localized,
                    title:
                        item.titleEn ||
                        autoMap[`a:${item.id}:title`] ||
                        localized.title,
                    summary:
                        item.summaryEn ||
                        autoMap[`a:${item.id}:summary`] ||
                        localized.summary,
                    content:
                        item.contentEn ||
                        autoMap[`a:${item.id}:content`] ||
                        localized.content,
                    issuer:
                        item.issuerEn ||
                        autoMap[`a:${item.id}:issuer`] ||
                        localized.issuer,
                };
            }),
        [autoMap, items, language],
    );
}

export function useLocalizedEvents(
    events: EventItem[],
    language: Language,
): EventItem[] {
    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        const entries: AutoTranslateEntry[] = [];
        for (const ev of events) {
            if (hasStaticEventTranslation(ev)) continue;
            const preserve = ev.speaker ? [ev.speaker] : [];
            if (!ev.titleEn) {
                entries.push({
                    key: `e:${ev.id}:title`,
                    text: ev.title,
                    preserve,
                });
            }
            if (!ev.descriptionEn) {
                entries.push({
                    key: `e:${ev.id}:description`,
                    text: ev.description,
                    preserve,
                });
            }
            if (!ev.venueEn && ev.venue.trim()) {
                entries.push({
                    key: `e:${ev.id}:venue`,
                    text: ev.venue,
                    preserve,
                });
            }
            if (!ev.organizerEn && ev.organizer.trim()) {
                entries.push({
                    key: `e:${ev.id}:organizer`,
                    text: ev.organizer,
                    preserve,
                });
            }
        }
        return entries;
    }, [events, language]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    return useMemo(
        () =>
            events.map((ev) => {
                const localized = localizeEventItem(ev, language);
                if (language !== 'en' || hasStaticEventTranslation(ev)) {
                    return localized;
                }
                return {
                    ...localized,
                    title:
                        ev.titleEn ||
                        autoMap[`e:${ev.id}:title`] ||
                        localized.title,
                    description:
                        ev.descriptionEn ||
                        autoMap[`e:${ev.id}:description`] ||
                        localized.description,
                    venue:
                        ev.venueEn ||
                        autoMap[`e:${ev.id}:venue`] ||
                        localized.venue,
                    organizer:
                        ev.organizerEn ||
                        autoMap[`e:${ev.id}:organizer`] ||
                        localized.organizer,
                };
            }),
        [autoMap, events, language],
    );
}

export function useLocalizedDocuments(
    docs: DocumentItem[],
    language: Language,
): DocumentItem[] {
    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        const entries: AutoTranslateEntry[] = [];
        for (const doc of docs) {
            if (hasStaticDocumentTranslation(doc)) continue;
            if (!doc.titleEn) {
                entries.push({ key: `d:${doc.id}:title`, text: doc.title });
            }
            if (!doc.descriptionEn) {
                entries.push({
                    key: `d:${doc.id}:description`,
                    text: doc.description,
                });
            }
        }
        return entries;
    }, [docs, language]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    return useMemo(
        () =>
            docs.map((doc) => {
                const localized = localizeDocumentItem(doc, language);
                if (language !== 'en' || hasStaticDocumentTranslation(doc)) {
                    return localized;
                }
                return {
                    ...localized,
                    title:
                        doc.titleEn ||
                        autoMap[`d:${doc.id}:title`] ||
                        localized.title,
                    description:
                        doc.descriptionEn ||
                        autoMap[`d:${doc.id}:description`] ||
                        localized.description,
                };
            }),
        [autoMap, docs, language],
    );
}

export function useLocalizedScholarships(
    items: ScholarshipSummary[],
    language: Language,
): ScholarshipSummary[] {
    const pendingEntries = useMemo<AutoTranslateEntry[]>(() => {
        if (language !== 'en') return [];
        const entries: AutoTranslateEntry[] = [];
        for (const item of items) {
            if (hasStaticScholarshipTranslation(item)) continue;
            if (!item.titleEn) {
                entries.push({ key: `s:${item.id}:title`, text: item.title });
            }
            if (!item.shortDescriptionEn) {
                entries.push({
                    key: `s:${item.id}:desc`,
                    text: item.shortDescription,
                });
            }
            if (!item.providerEn && item.provider) {
                entries.push({
                    key: `s:${item.id}:provider`,
                    text: item.provider,
                });
            }
        }
        return entries;
    }, [items, language]);

    const autoMap = useAutoTranslateEntries(pendingEntries, language);

    return useMemo(
        () =>
            items.map((item) => {
                const localized = localizeScholarship(item, language);
                if (
                    language !== 'en' ||
                    hasStaticScholarshipTranslation(item)
                ) {
                    return localized;
                }
                return {
                    ...localized,
                    title:
                        item.titleEn ||
                        autoMap[`s:${item.id}:title`] ||
                        localized.title,
                    shortDescription:
                        item.shortDescriptionEn ||
                        autoMap[`s:${item.id}:desc`] ||
                        localized.shortDescription,
                    provider: item.provider
                        ? item.providerEn ||
                          autoMap[`s:${item.id}:provider`] ||
                          localized.provider
                        : localized.provider,
                };
            }),
        [autoMap, items, language],
    );
}
