import { useSyncExternalStore } from 'react';

export type Language = 'id' | 'en';

export type UseLanguageReturn = {
    readonly language: Language;
    readonly isEn: boolean;
    readonly setLanguage: (lang: Language) => void;
    readonly toggleLanguage: () => void;
    readonly t: <T>(idText: T, enText: T) => T;
};

const STORAGE_KEY = 'language';
const listeners = new Set<() => void>();
let currentLanguage: Language = 'id';

const setCookie = (name: string, value: string, days = 365): void => {
    if (typeof document === 'undefined') {
        return;
    }

    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
};

const normalizeLanguage = (value: string | null | undefined): Language =>
    value === 'en' ? 'en' : 'id';

const getStoredLanguage = (): Language => {
    if (typeof window === 'undefined') {
        return 'id';
    }

    return normalizeLanguage(localStorage.getItem(STORAGE_KEY));
};

const applyLanguage = (language: Language): void => {
    if (typeof document === 'undefined') {
        return;
    }

    document.documentElement.lang = language;
};

const subscribe = (callback: () => void) => {
    listeners.add(callback);

    return () => listeners.delete(callback);
};

const notify = (): void => listeners.forEach((listener) => listener());

export function getLanguage(): Language {
    return currentLanguage;
}

export function initializeLanguage(): void {
    if (typeof window === 'undefined') {
        return;
    }

    if (!localStorage.getItem(STORAGE_KEY)) {
        localStorage.setItem(STORAGE_KEY, 'id');
        setCookie(STORAGE_KEY, 'id');
    }

    currentLanguage = getStoredLanguage();
    applyLanguage(currentLanguage);
}

export function useLanguage(): UseLanguageReturn {
    const language: Language = useSyncExternalStore(
        subscribe,
        () => currentLanguage,
        () => 'id',
    );

    const setLanguage = (nextLanguage: Language): void => {
        if (currentLanguage === nextLanguage) {
            return;
        }

        currentLanguage = nextLanguage;
        localStorage.setItem(STORAGE_KEY, nextLanguage);
        setCookie(STORAGE_KEY, nextLanguage);
        applyLanguage(nextLanguage);
        notify();
    };

    const toggleLanguage = (): void => {
        setLanguage(currentLanguage === 'id' ? 'en' : 'id');
    };

    const t = <T,>(idText: T, enText: T): T =>
        language === 'en' ? enText : idText;

    return {
        language,
        isEn: language === 'en',
        setLanguage,
        toggleLanguage,
        t,
    } as const;
}
