import { m } from 'motion/react';
import type { HTMLMotionProps } from 'motion/react';
import { type ReactNode, useEffect, useState } from 'react';

type RevealProps = Omit<HTMLMotionProps<'div'>, 'children'> & {
    children?: ReactNode;
    /** Jeda sebelum animasi mulai, dalam detik. */
    delay?: number;
    /** Jarak geser awal dalam piksel. */
    y?: number;
    /** Nonaktifkan animasi scroll-reveal di tampilan HP (< 768px). */
    disableOnMobile?: boolean;
};

/**
 * Membungkus elemen agar muncul (fade + geser ke atas) saat masuk viewport.
 * Otomatis tanpa animasi jika pengguna mengaktifkan "reduce motion"
 * (diatur oleh <MotionConfig reducedMotion="user"> di PublicLayout)
 * atau saat `disableOnMobile` aktif di layar HP.
 */
export function Reveal({
    delay = 0,
    y = 12,
    disableOnMobile = false,
    className,
    children,
    ...props
}: RevealProps) {
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== 'undefined'
            ? window.matchMedia('(max-width: 767px)').matches
            : false,
    );

    useEffect(() => {
        if (!disableOnMobile || typeof window === 'undefined') {
            return;
        }
        const media = window.matchMedia('(max-width: 767px)');
        const update = () => setIsMobile(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, [disableOnMobile]);

    if (disableOnMobile && isMobile) {
        return <div className={className}>{children}</div>;
    }

    return (
        <m.div
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{
                duration: 0.32,
                delay: Math.min(delay, 0.15),
                ease: [0.22, 1, 0.36, 1],
            }}
            className={className}
            {...props}
        >
            {children}
        </m.div>
    );
}
