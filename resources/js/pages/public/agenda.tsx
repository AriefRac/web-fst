import { Head } from '@inertiajs/react';
import {
    Calendar as CalendarIcon,
    Clock,
    Download,
    ExternalLink,
    Filter,
    MapPin,
    Search,
    Sparkles,
    Tag,
    User,
    Video,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { allEvents, eventCategories } from '@/data/events';
import { dateBadge, formatDate, formatTime } from '@/lib/format';

export default function Agenda() {
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'mendatang' | 'selesai'>('mendatang');
    const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

    const now = new Date('2026-11-27T00:00:00+07:00'); // Sesuai timeline sistem

    const filteredEvents = useMemo(() => {
        return allEvents.filter((ev) => {
            const eventEndDate = new Date(ev.endsAt);
            const isUpcoming = eventEndDate >= now;

            const matchTab = activeTab === 'mendatang' ? isUpcoming : !isUpcoming;
            const matchCat =
                selectedCategory === 'Semua' || ev.category === selectedCategory;
            const q = search.trim().toLowerCase();
            const matchSearch =
                !q ||
                ev.title.toLowerCase().includes(q) ||
                ev.description.toLowerCase().includes(q) ||
                ev.venue.toLowerCase().includes(q) ||
                (ev.speaker && ev.speaker.toLowerCase().includes(q));

            return matchTab && matchCat && matchSearch;
        });
    }, [activeTab, selectedCategory, search]);

    function handleAddToCalendar(ev: (typeof allEvents)[0]) {
        alert(
            `Agenda "${ev.title}" siap disimpan ke kalender digital Anda (.ics / Google Calendar).`,
        );
    }

    return (
        <>
            <Head title="Agenda & Kalender Kegiatan - FST UIN Banten" />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary-strong via-primary to-primary/85 py-16 md:py-24">
                <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl" />

                <div className="relative mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal>
                        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider text-brand-yellow uppercase backdrop-blur-md">
                            <CalendarIcon className="size-3.5" />
                            Agenda & Jadwal Kegiatan
                        </span>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            Kalender Agenda FST
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-base text-white/80 md:text-lg">
                            Ikuti berbagai seminar nasional, workshop ilmiah,
                            kuliah umum praktisi, dan agenda akademik di
                            Fakultas Sains dan Teknologi.
                        </p>
                    </Reveal>

                    {/* Search Bar */}
                    <Reveal delay={0.1}>
                        <div className="relative mx-auto mt-8 max-w-lg">
                            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-white/50" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama agenda, narasumber, atau tempat..."
                                className="h-12 w-full rounded-full border border-white/20 bg-white/10 pr-12 pl-11 text-sm text-white placeholder:text-white/50 backdrop-blur-sm outline-none transition-all focus:border-brand-yellow focus:bg-white dark:focus:bg-neutral-900/15 focus:ring-2 focus:ring-brand-yellow/30"
                            />
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Tab Mendatang / Selesai & Filter Kategori (Sticky) */}
            <div className="sticky top-0 z-20 border-b bg-white/95 dark:bg-neutral-950/90 shadow-sm backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 md:px-6">
                    {/* Tab Switcher */}
                    <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 p-1">
                        <button
                            onClick={() => setActiveTab('mendatang')}
                            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'mendatang'
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'text-foreground/70 hover:text-primary'
                            }`}
                        >
                            Agenda Mendatang
                        </button>
                        <button
                            onClick={() => setActiveTab('selesai')}
                            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                                activeTab === 'selesai'
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'text-foreground/70 hover:text-primary'
                            }`}
                        >
                            Telah Selesai
                        </button>
                    </div>

                    {/* Kategori Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                        {eventCategories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                                    selectedCategory === cat
                                        ? 'bg-primary-soft text-primary font-bold'
                                        : 'bg-neutral-100 dark:bg-neutral-800 text-foreground/70 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* List Agenda */}
            <main className="min-h-[50vh] bg-neutral-50/50 dark:bg-neutral-950 py-12 md:py-20">
                <div className="mx-auto max-w-5xl px-4 md:px-6">
                    {filteredEvents.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-12 text-center">
                            <CalendarIcon className="mx-auto size-12 text-muted-foreground/40 mb-3" />
                            <h3 className="text-lg font-bold text-foreground">
                                Tidak ada agenda yang ditemukan
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Coba ganti kata pencarian atau pilih tab status agenda lainnya.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {filteredEvents.map((ev, idx) => {
                                const badge = dateBadge(ev.startsAt);
                                return (
                                    <Reveal key={ev.id} delay={0.05 * idx}>
                                        <div className="group overflow-hidden rounded-3xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm transition-all hover:shadow-xl hover:shadow-primary/5 md:p-8">
                                            <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
                                                {/* Date Badge Besar */}
                                                <div className="flex shrink-0 items-center gap-4 md:flex-col md:gap-1">
                                                    <div className="flex size-20 flex-col items-center justify-center rounded-2xl bg-primary text-white shadow-md md:size-24">
                                                        <span className="text-2xl font-black leading-none md:text-3xl">
                                                            {badge.day}
                                                        </span>
                                                        <span className="text-xs font-bold uppercase tracking-wider text-brand-yellow mt-0.5">
                                                            {badge.month}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Konten Agenda */}
                                                <div className="flex-1 space-y-3">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="rounded-full bg-primary-soft px-3 py-0.5 text-xs font-bold text-primary">
                                                            {ev.category}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 dark:bg-neutral-800 px-3 py-0.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                                                            {ev.locationType === 'online' ? (
                                                                <Video className="size-3 text-blue-600" />
                                                            ) : (
                                                                <MapPin className="size-3 text-rose-600" />
                                                            )}
                                                            <span className="capitalize">
                                                                {ev.locationType}
                                                            </span>
                                                        </span>
                                                        {ev.isFeatured && (
                                                            <span className="rounded-full bg-brand-yellow px-2.5 py-0.5 text-xs font-bold text-brand-yellow-foreground">
                                                                Unggulan
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h2 className="text-xl font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary md:text-2xl">
                                                        {ev.title}
                                                    </h2>

                                                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                                        {ev.description}
                                                    </p>

                                                    {/* Waktu & Lokasi Detail */}
                                                    <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-neutral-100 dark:border-neutral-800 pt-3 text-xs text-muted-foreground">
                                                        <span className="flex items-center gap-1.5 font-medium">
                                                            <Clock className="size-4 text-primary" />
                                                            {formatTime(ev.startsAt)} – {formatTime(ev.endsAt)} WIB
                                                        </span>
                                                        <span className="flex items-center gap-1.5 font-medium">
                                                            <MapPin className="size-4 text-primary" />
                                                            {ev.venue}
                                                        </span>
                                                        {ev.speaker && (
                                                            <span className="flex items-center gap-1.5 font-medium">
                                                                <User className="size-4 text-primary" />
                                                                Narasumber: {ev.speaker}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Action Buttons */}
                                                    <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                                                        {ev.registrationUrl && (
                                                            <a
                                                                href={ev.registrationUrl}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-primary-strong"
                                                            >
                                                                <span>Daftar / Registrasi</span>
                                                                <ExternalLink className="size-3.5" />
                                                            </a>
                                                        )}
                                                        <button
                                                            onClick={() => handleAddToCalendar(ev)}
                                                            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 py-2 text-xs font-bold text-foreground transition-colors hover:border-primary hover:text-primary"
                                                        >
                                                            <CalendarIcon className="size-3.5" />
                                                            <span>Simpan ke Kalender</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Reveal>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
