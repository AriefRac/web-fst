import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';

export type ServerPaginationMeta = {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
};

type Props = {
    pagination?: ServerPaginationMeta | null;
    onPageChange: (page: number) => void;
    itemLabelId?: string;
    itemLabelEn?: string;
};

export function ServerPagination({
    pagination,
    onPageChange,
    itemLabelId = 'item',
    itemLabelEn = 'items',
}: Props) {
    const { t } = useLanguage();

    if (!pagination || pagination.lastPage <= 1) {
        return null;
    }

    const { currentPage, lastPage, total } = pagination;
    const pages: number[] = [];
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(lastPage, currentPage + 2);
    for (let p = start; p <= end; p++) {
        pages.push(p);
    }

    return (
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/70 pt-6 sm:flex-row">
            <p className="text-xs text-muted-foreground">
                {t('Menampilkan halaman', 'Showing page')}{' '}
                <span className="font-semibold text-foreground">
                    {currentPage}
                </span>{' '}
                {t('dari', 'of')}{' '}
                <span className="font-semibold text-foreground">
                    {lastPage}
                </span>{' '}
                ({t('Total', 'Total')} {total} {t(itemLabelId, itemLabelEn)})
            </p>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                    disabled={currentPage <= 1}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary disabled:pointer-events-none disabled:opacity-40"
                >
                    <ChevronLeft className="size-4" />
                    <span>{t('Sebelumnya', 'Previous')}</span>
                </button>

                <div className="flex items-center gap-1">
                    {pages.map((p) => (
                        <button
                            key={p}
                            type="button"
                            onClick={() => onPageChange(p)}
                            className={`size-8 rounded-full text-xs font-bold transition-all ${
                                p === currentPage
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'border border-border bg-card text-foreground hover:border-primary hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() =>
                        onPageChange(Math.min(lastPage, currentPage + 1))
                    }
                    disabled={currentPage >= lastPage}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary disabled:pointer-events-none disabled:opacity-40"
                >
                    <span>{t('Berikutnya', 'Next')}</span>
                    <ChevronRight className="size-4" />
                </button>
            </div>
        </div>
    );
}
