import { useEffect, useMemo, useState } from 'react';
import type { Language } from '@/hooks/use-language';

export type AutoTranslateEntry = {
    key: string;
    text: string;
    format?: 'text' | 'html';
    preserve?: string[];
};

const STORAGE_KEY = 'fst_auto_tr_v1';
const memoryCache = new Map<string, string>();
const inFlightKeys = new Set<string>();
let storageHydrated = false;

function cacheKey(
    lang: Language,
    format: 'text' | 'html',
    text: string,
): string {
    return `${lang}|${format}|${text}`;
}

function hydrateFromSessionStorage(): void {
    if (storageHydrated || typeof window === 'undefined') {
        return;
    }

    storageHydrated = true;
    try {
        const raw = window.sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Record<string, string>;
        for (const [k, v] of Object.entries(parsed)) {
            if (typeof v === 'string') {
                memoryCache.set(k, v);
            }
        }
    } catch {
        // Abaikan jika sessionStorage tidak tersedia atau korup
    }
}

function persistToSessionStorage(): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        // Batasi entri agar tidak melebihi kuota sessionStorage
        const entries = Array.from(memoryCache.entries()).slice(-300);
        window.sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(Object.fromEntries(entries)),
        );
    } catch {
        // Abaikan kuota penuh / private browsing
    }
}

function getXsrfToken(): string | null {
    if (typeof document === 'undefined') {
        return null;
    }

    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='));
    if (!match) {
        return null;
    }

    try {
        return decodeURIComponent(match.split('=')[1] ?? '');
    } catch {
        return null;
    }
}

/**
 * Menerjemahkan secara otomatis daftar teks/HTML dinamis yang belum memiliki terjemahan bawaan
 * (misalnya berita, agenda, pengumuman, dokumen, atau beasiswa baru yang diterbitkan admin).
 */
export function useAutoTranslateEntries(
    entries: AutoTranslateEntry[],
    language: Language,
): Record<string, string> {
    hydrateFromSessionStorage();

    const [version, setVersion] = useState(0);

    const requestSignature = useMemo(
        () =>
            entries
                .map((e) => `${e.key}:${e.format ?? 'text'}:${e.text}`)
                .join('\n'),
        [entries],
    );

    useEffect(() => {
        if (language !== 'en' || entries.length === 0) {
            return;
        }

        const missing: AutoTranslateEntry[] = [];
        for (const entry of entries) {
            const trimmed = entry.text.trim();
            if (!trimmed) continue;
            const format = entry.format ?? 'text';
            const cKey = cacheKey(language, format, entry.text);
            if (!memoryCache.has(cKey) && !inFlightKeys.has(cKey)) {
                missing.push(entry);
                inFlightKeys.add(cKey);
            }
        }

        if (missing.length === 0) {
            return;
        }

        let cancelled = false;

        const sendBatch = async () => {
            try {
                const headers: Record<string, string> = {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                };
                const xsrf = getXsrfToken();
                if (xsrf) {
                    headers['X-XSRF-TOKEN'] = xsrf;
                }

                // Kirim maksimal 40 item per batch agar sesuai batas validasi endpoint
                for (let i = 0; i < missing.length; i += 40) {
                    const chunk = missing.slice(i, i + 40);
                    const response = await fetch('/api/translate-batch', {
                        method: 'POST',
                        headers,
                        credentials: 'same-origin',
                        body: JSON.stringify({
                            source: 'id',
                            target: language,
                            items: chunk,
                        }),
                    });

                    if (!response.ok) {
                        continue;
                    }

                    const data = (await response.json()) as {
                        translations?: Record<string, string>;
                    };
                    const map = data.translations ?? {};

                    for (const item of chunk) {
                        const translated = map[item.key];
                        if (
                            typeof translated === 'string' &&
                            translated !== ''
                        ) {
                            const cKey = cacheKey(
                                language,
                                item.format ?? 'text',
                                item.text,
                            );
                            memoryCache.set(cKey, translated);
                        }
                    }
                }

                persistToSessionStorage();
                if (!cancelled) {
                    setVersion((v) => v + 1);
                }
            } catch {
                // Jika offline/gagal, fallback tetap menampilkan teks asli tanpa merusak UI
            } finally {
                for (const item of missing) {
                    inFlightKeys.delete(
                        cacheKey(language, item.format ?? 'text', item.text),
                    );
                }
            }
        };

        void sendBatch();

        return () => {
            cancelled = true;
        };
    }, [language, requestSignature]);

    return useMemo(() => {
        if (language !== 'en' || version < 0) {
            return {};
        }

        const resolved: Record<string, string> = {};
        for (const entry of entries) {
            const cKey = cacheKey(language, entry.format ?? 'text', entry.text);
            const cached = memoryCache.get(cKey);
            if (cached) {
                resolved[entry.key] = cached;
            }
        }

        return resolved;
    }, [entries, language, version]);
}
