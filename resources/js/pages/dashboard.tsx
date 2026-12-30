import { Head, usePage } from '@inertiajs/react';
import {
    Award,
    Calendar,
    FlaskConical,
    GraduationCap,
    MapPin,
    MessageSquareWarning,
    Newspaper,
    UserCheck,
    Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useLiveVisitors } from '@/hooks/use-live-visitors';
import { formatDate } from '@/lib/format';
import { dashboard } from '@/routes';

type DashboardStats = {
    newsPublished: number;
    newsPendingReview: number;
    eventsUpcoming: number;
    scholarshipsTotal: number;
    studyPrograms: number;
    journals: number;
    publications: number;
    complaintsOpen: number;
    usersActive: number;
};

type RecentPost = {
    id: number;
    title: string;
    category: string;
    status: string;
    statusLabel: string;
    date: string | null;
};

type UpcomingEvent = {
    id: number;
    title: string;
    startsAt: string;
    venue: string;
    locationType: string;
};

type RecentComplaint = {
    id: number;
    name: string;
    reportType: string;
    department: string;
    status: string;
    createdAt: string | null;
};

type DashboardProps = {
    stats?: DashboardStats;
    recentPosts?: RecentPost[];
    upcomingEvents?: UpcomingEvent[];
    recentComplaints?: RecentComplaint[];
};

const defaultStats: DashboardStats = {
    newsPublished: 0,
    newsPendingReview: 0,
    eventsUpcoming: 0,
    scholarshipsTotal: 0,
    studyPrograms: 0,
    journals: 0,
    publications: 0,
    complaintsOpen: 0,
    usersActive: 0,
};

function statusBadgeClass(status: string): string {
    switch (status) {
        case 'terbit':
            return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
        case 'menunggu_tinjauan':
            return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
        case 'perlu_revisi':
            return 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300';
        case 'ditolak':
            return 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300';
        default:
            return 'bg-muted text-muted-foreground';
    }
}

export default function Dashboard({
    stats = defaultStats,
    recentPosts = [],
    upcomingEvents = [],
    recentComplaints = [],
}: DashboardProps) {
    const { auth, onlineVisitors } = usePage().props;
    const onlineCount = useLiveVisitors('poll', onlineVisitors ?? 0);
    const isSuperAdmin = auth.user?.role === 'super_admin';

    const primaryCards = [
        {
            label: 'Berita Terbit',
            value: stats.newsPublished,
            note:
                stats.newsPendingReview > 0
                    ? `${stats.newsPendingReview} menunggu tinjauan`
                    : 'Tidak ada antrean',
            icon: Newspaper,
        },
        {
            label: 'Agenda Mendatang',
            value: stats.eventsUpcoming,
            note:
                stats.eventsUpcoming > 0
                    ? 'Tampil di Slide 3 Beranda'
                    : 'Slide 3 nonaktif otomatis',
            icon: Calendar,
        },
        {
            label: 'Program Studi',
            value: stats.studyPrograms,
            note: `${stats.journals} jurnal · ${stats.publications} artikel`,
            icon: GraduationCap,
        },
        ...(isSuperAdmin
            ? [
                  {
                      label: 'Pengguna Aktif',
                      value: stats.usersActive,
                      note:
                          stats.complaintsOpen > 0
                              ? `${stats.complaintsOpen} pengaduan belum selesai`
                              : 'Semua pengaduan ditangani',
                      icon: UserCheck,
                  },
              ]
            : [
                  {
                      label: 'Beasiswa',
                      value: stats.scholarshipsTotal,
                      note: 'Program terdaftar',
                      icon: Award,
                  },
              ]),
    ];

    return (
        <>
            <Head title="Ringkasan" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header ringkas */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Ringkasan
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {auth.user?.name}
                        </p>
                    </div>
                    <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-semibold text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-200">
                        <span className="relative flex size-2">
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                        </span>
                        <Users className="size-3.5" />
                        <span>
                            {onlineCount.toLocaleString('id-ID')} Pengunjung
                            Online
                        </span>
                    </div>
                </div>

                {/* Kartu metrik utama */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {primaryCards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <div
                                key={card.label}
                                className="cms-surface rounded-xl p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-muted-foreground">
                                        {card.label}
                                    </span>
                                    <Icon className="size-4 text-primary" />
                                </div>
                                <p className="mt-3 text-3xl font-bold tracking-tight text-foreground">
                                    {card.value}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {card.note}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Ringkasan tambahan dalam satu baris rapi */}
                <div className="grid gap-4 lg:grid-cols-2">
                    {/* Berita Terbaru */}
                    <section className="cms-surface overflow-hidden rounded-xl">
                        <div className="cms-surface-header flex items-center justify-between px-5 py-3.5">
                            <h2 className="text-base font-bold tracking-tight text-foreground">
                                Berita Terbaru
                            </h2>
                            <Newspaper className="size-4 text-primary" />
                        </div>

                        {recentPosts.length === 0 ? (
                            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                                Belum ada data berita.
                            </p>
                        ) : (
                            <ul className="divide-y divide-border">
                                {recentPosts.map((post) => (
                                    <li
                                        key={post.id}
                                        className="flex items-start justify-between gap-3 px-5 py-3.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-[15px] font-semibold leading-snug text-foreground">
                                                {post.title}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {post.category}
                                                {post.date
                                                    ? ` · ${formatDate(post.date, 'id')}`
                                                    : ''}
                                            </p>
                                        </div>
                                        <Badge
                                            variant="secondary"
                                            className={`shrink-0 text-[11px] font-medium ${statusBadgeClass(post.status)}`}
                                        >
                                            {post.statusLabel}
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    {/* Agenda Mendatang */}
                    <section className="cms-surface overflow-hidden rounded-xl">
                        <div className="cms-surface-header flex items-center justify-between px-5 py-3.5">
                            <h2 className="text-base font-bold tracking-tight text-foreground">
                                Agenda Mendatang
                            </h2>
                            <Calendar className="size-4 text-primary" />
                        </div>

                        {upcomingEvents.length === 0 ? (
                            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                                Belum ada agenda mendatang. Slide 3 Beranda
                                otomatis nonaktif.
                            </p>
                        ) : (
                            <ul className="divide-y divide-border">
                                {upcomingEvents.map((event) => (
                                    <li
                                        key={event.id}
                                        className="flex items-start justify-between gap-3 px-5 py-3.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-[15px] font-semibold leading-snug text-foreground">
                                                {event.title}
                                            </p>
                                            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                                                <MapPin className="size-3 shrink-0" />
                                                <span className="truncate">
                                                    {event.venue ||
                                                        event.locationType}
                                                </span>
                                            </p>
                                        </div>
                                        <span className="shrink-0 text-xs font-medium text-primary">
                                            {formatDate(event.startsAt, 'id')}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>

                {/* Pengaduan Terbaru (khusus Super Admin) */}
                {isSuperAdmin && (
                    <section className="cms-surface overflow-hidden rounded-xl">
                        <div className="cms-surface-header flex items-center justify-between px-5 py-3.5">
                            <h2 className="text-base font-bold tracking-tight text-foreground">
                                Kritik &amp; Saran Terbaru
                            </h2>
                            <MessageSquareWarning className="size-4 text-primary" />
                        </div>

                        {recentComplaints.length === 0 ? (
                            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                                Belum ada laporan atau masukan masuk.
                            </p>
                        ) : (
                            <ul className="divide-y divide-border">
                                {recentComplaints.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between gap-3 px-5 py-3.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-[15px] font-semibold leading-snug text-foreground">
                                                {item.name}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {item.reportType} ·{' '}
                                                {item.department}
                                                {item.createdAt
                                                    ? ` · ${formatDate(item.createdAt, 'id')}`
                                                    : ''}
                                            </p>
                                        </div>
                                        <Badge
                                            variant="secondary"
                                            className="shrink-0 text-[11px] font-medium capitalize"
                                        >
                                            {item.status}
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                )}

                {/* Indikator cepat modul riset & beasiswa */}
                {isSuperAdmin && (
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="cms-surface flex items-center justify-between rounded-xl px-5 py-4">
                            <div className="flex items-center gap-3">
                                <Award className="size-4 text-primary" />
                                <span className="text-sm font-medium text-foreground">
                                    Beasiswa Terdaftar
                                </span>
                            </div>
                            <span className="text-lg font-bold text-foreground">
                                {stats.scholarshipsTotal}
                            </span>
                        </div>
                        <div className="cms-surface flex items-center justify-between rounded-xl px-5 py-4">
                            <div className="flex items-center gap-3">
                                <FlaskConical className="size-4 text-primary" />
                                <span className="text-sm font-medium text-foreground">
                                    Jurnal & Publikasi
                                </span>
                            </div>
                            <span className="text-lg font-bold text-foreground">
                                {stats.journals + stats.publications}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Ringkasan',
            href: dashboard(),
        },
    ],
};
