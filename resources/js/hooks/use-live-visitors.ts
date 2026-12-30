import { useEffect, useState } from 'react';

const POLL_INTERVAL_MS = 30_000;

function getXsrfToken(): string | null {
    if (typeof document === 'undefined') {
        return null;
    }

    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : null;
}

export function useLiveVisitors(
    mode: 'heartbeat' | 'poll',
    initialCount = 0,
): number {
    const [onlineCount, setOnlineCount] = useState<number>(initialCount);

    useEffect(() => {
        setOnlineCount(initialCount);
    }, [initialCount]);

    useEffect(() => {
        let active = true;

        const syncVisitors = async () => {
            if (document.visibilityState !== 'visible') {
                return;
            }

            try {
                const headers: Record<string, string> = {
                    Accept: 'application/json',
                };

                let response: Response;

                if (mode === 'heartbeat') {
                    const xsrf = getXsrfToken();
                    if (xsrf) {
                        headers['X-XSRF-TOKEN'] = xsrf;
                    }

                    response = await fetch('/api/visitors/heartbeat', {
                        method: 'POST',
                        headers,
                        credentials: 'same-origin',
                    });
                } else {
                    response = await fetch('/api/visitors/online', {
                        method: 'GET',
                        headers,
                        credentials: 'same-origin',
                    });
                }

                if (!response.ok) {
                    return;
                }

                const data = (await response.json()) as { online?: number };
                if (active && typeof data.online === 'number') {
                    setOnlineCount(data.online);
                }
            } catch {
                // Abaikan error jaringan sementara; akan dicoba ulang pada interval berikutnya.
            }
        };

        void syncVisitors();

        const timer = window.setInterval(() => {
            void syncVisitors();
        }, POLL_INTERVAL_MS);

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                void syncVisitors();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            active = false;
            window.clearInterval(timer);
            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange,
            );
        };
    }, [mode]);

    return onlineCount;
}

