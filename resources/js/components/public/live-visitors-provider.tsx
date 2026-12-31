import { usePage } from '@inertiajs/react';
import { createContext, type ReactNode, useContext } from 'react';
import { useLiveVisitors } from '@/hooks/use-live-visitors';

const LiveVisitorsContext = createContext<number | null>(null);

/**
 * Menyediakan satu sumber heartbeat live visitor untuk seluruh layout publik
 * agar Header (desktop) dan Footer (HP) berbagi angka yang sama tanpa polling ganda.
 */
export function LiveVisitorsProvider({ children }: { children: ReactNode }) {
    const initialCount = usePage().props.onlineVisitors ?? 0;
    const onlineCount = useLiveVisitors('heartbeat', initialCount);

    return (
        <LiveVisitorsContext.Provider value={onlineCount}>
            {children}
        </LiveVisitorsContext.Provider>
    );
}

export function useLiveVisitorsCount(): number {
    const ctx = useContext(LiveVisitorsContext);
    const fallback = usePage().props.onlineVisitors ?? 0;

    return ctx ?? fallback;
}
