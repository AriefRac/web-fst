import type { Language } from '@/hooks/use-language';

const TIME_ZONE = 'Asia/Jakarta';

function intlLocale(language: Language): string {
    return language === 'en' ? 'en-US' : 'id-ID';
}

/** 14 November 2026 / November 14, 2026 */
export function formatDate(iso: string, language: Language = 'id'): string {
    return new Intl.DateTimeFormat(intlLocale(language), {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: TIME_ZONE,
    }).format(new Date(iso));
}

/** 08.00 / 08:00 */
export function formatTime(iso: string, language: Language = 'id'): string {
    return new Intl.DateTimeFormat(intlLocale(language), {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: TIME_ZONE,
    }).format(new Date(iso));
}

/** YYYY-MM-DD berdasarkan zona waktu Asia/Jakarta (WIB). */
export function getTodayJakartaDate(date: Date = new Date()): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: TIME_ZONE,
    }).format(date);
}

/** Menambahkan sejumlah bulan kalender pada tanggal YYYY-MM-DD (mengunci akhir bulan dengan aman). */
export function addMonthsToIsoDate(isoDate: string, months: number): string {
    const [yearStr, monthStr, dayStr] = isoDate.split('-');
    const year = Number(yearStr);
    const monthIndex = Number(monthStr) - 1;
    const day = Number(dayStr);

    if (!year || Number.isNaN(monthIndex) || !day) {
        return isoDate;
    }

    const totalMonths = monthIndex + months;
    const targetYear = year + Math.floor(totalMonths / 12);
    const targetMonth = ((totalMonths % 12) + 12) % 12;
    const lastDay = new Date(
        Date.UTC(targetYear, targetMonth + 1, 0),
    ).getUTCDate();
    const clampedDay = Math.min(day, lastDay);

    return `${String(targetYear).padStart(4, '0')}-${String(targetMonth + 1).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

/** Format rentang tanggal ringkas, mis. "15 November – 20 Desember 2026". */
export function formatDateRange(
    startIso: string,
    endIso: string,
    language: Language = 'id',
): string {
    const start = new Date(startIso);
    const end = new Date(endIso);
    const sameYear =
        new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            timeZone: TIME_ZONE,
        }).format(start) ===
        new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            timeZone: TIME_ZONE,
        }).format(end);

    if (sameYear) {
        const startDayMonth = new Intl.DateTimeFormat(intlLocale(language), {
            day: 'numeric',
            month: 'long',
            timeZone: TIME_ZONE,
        }).format(start);

        return `${startDayMonth} – ${formatDate(endIso, language)}`;
    }

    return `${formatDate(startIso, language)} – ${formatDate(endIso, language)}`;
}

/** { day: '05', month: 'Des' } atau { day: '05', month: 'Dec' } untuk badge tanggal agenda */
export function dateBadge(
    iso: string,
    language: Language = 'id',
): { day: string; month: string } {
    const date = new Date(iso);
    const locale = intlLocale(language);

    return {
        day: new Intl.DateTimeFormat(locale, {
            day: '2-digit',
            timeZone: TIME_ZONE,
        }).format(date),
        month: new Intl.DateTimeFormat(locale, {
            month: 'short',
            timeZone: TIME_ZONE,
        }).format(date),
    };
}
