import { Head, router, useForm } from '@inertiajs/react';
import { BookOpen, Calendar, ExternalLink, Trash2 } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDate } from '@/lib/format';
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type AcademicDoc = {
    id: number;
    title: string;
    description: string;
    gdriveUrl: string;
    updatedAt: string | null;
};

type Props = {
    guide: AcademicDoc | null;
    calendar: AcademicDoc | null;
};

const textareaClass =
    'flex min-h-[84px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function AcademicDocsCmsPage({ guide, calendar }: Props) {
    const [deleteTarget, setDeleteTarget] = useState<
        'guide' | 'calendar' | null
    >(null);
    const [deleting, setDeleting] = useState(false);

    const guideForm = useForm({
        title: guide?.title ?? 'Pedoman Akademik Fakultas Sains dan Teknologi',
        description: guide?.description ?? '',
        gdrive_url: guide?.gdriveUrl ?? '',
    });

    const calendarForm = useForm({
        title:
            calendar?.title ?? 'Kalender Akademik Fakultas Sains dan Teknologi',
        description: calendar?.description ?? '',
        gdrive_url: calendar?.gdriveUrl ?? '',
    });

    const submitGuide = (e: FormEvent) => {
        e.preventDefault();
        guideForm.put('/panduan-akademik', { preserveScroll: true });
    };

    const submitCalendar = (e: FormEvent) => {
        e.preventDefault();
        calendarForm.put('/kalender', { preserveScroll: true });
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        const url =
            deleteTarget === 'guide' ? '/panduan-akademik' : '/kalender';
        router.delete(url, {
            preserveScroll: true,
            onSuccess: () => {
                if (deleteTarget === 'guide') {
                    guideForm.setData({
                        title: 'Pedoman Akademik Fakultas Sains dan Teknologi',
                        description: '',
                        gdrive_url: '',
                    });
                } else {
                    calendarForm.setData({
                        title: 'Kalender Akademik Fakultas Sains dan Teknologi',
                        description: '',
                        gdrive_url: '',
                    });
                }
            },
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Panduan & Kalender" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                        Panduan &amp; Kalender Akademik
                    </h1>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        Kelola tautan Google Drive dokumen Pedoman Akademik dan
                        Kalender Akademik yang tampil di halaman publik
                    </p>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                    {/* Kartu Panduan Akademik */}
                    <section className="cms-surface overflow-hidden rounded-xl">
                        <div className="cms-surface-header flex items-start justify-between gap-3 px-5 py-3.5">
                            <div className="flex items-center gap-2.5">
                                <BookOpen className="size-5 text-primary" />
                                <div>
                                    <h2 className="text-base font-bold tracking-tight text-foreground md:text-lg">
                                        Panduan Akademik
                                    </h2>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {guide?.updatedAt
                                            ? `Diperbarui ${formatDate(guide.updatedAt, 'id')}`
                                            : 'Belum ada dokumen aktif'}
                                    </p>
                                </div>
                            </div>
                            <Badge
                                variant="secondary"
                                className={
                                    guide
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                        : 'bg-white/80 text-neutral-700 dark:bg-white/15 dark:text-white'
                                }
                            >
                                {guide ? 'Tersedia' : 'Kosong'}
                            </Badge>
                        </div>

                        <form onSubmit={submitGuide} className="space-y-4 p-5">
                            <div className="grid gap-1.5">
                                <Label htmlFor="guide-title">
                                    Judul Dokumen
                                </Label>
                                <Input
                                    id="guide-title"
                                    value={guideForm.data.title}
                                    onChange={(e) =>
                                        guideForm.setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={guideForm.errors.title} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="guide-desc">
                                    Keterangan Singkat (opsional)
                                </Label>
                                <textarea
                                    id="guide-desc"
                                    value={guideForm.data.description}
                                    onChange={(e) =>
                                        guideForm.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    className={textareaClass}
                                />
                                <InputError
                                    message={guideForm.errors.description}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="guide-url">
                                    Tautan Google Drive
                                </Label>
                                <Input
                                    id="guide-url"
                                    type="url"
                                    value={guideForm.data.gdrive_url}
                                    onChange={(e) =>
                                        guideForm.setData(
                                            'gdrive_url',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    placeholder="https://drive.google.com/file/d/.../view"
                                />
                                <InputError
                                    message={guideForm.errors.gdrive_url}
                                />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                                <div className="flex items-center gap-2">
                                    {guide?.gdriveUrl && (
                                        <Button
                                            asChild
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="gap-1.5"
                                        >
                                            <a
                                                href={guide.gdriveUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Buka Berkas
                                                <ExternalLink className="size-3.5" />
                                            </a>
                                        </Button>
                                    )}
                                    {guide && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            onClick={() =>
                                                setDeleteTarget('guide')
                                            }
                                            className="gap-1 text-destructive hover:text-destructive"
                                        >
                                            <Trash2 className="size-3.5" />
                                            Hapus
                                        </Button>
                                    )}
                                </div>
                                <Button
                                    type="submit"
                                    disabled={guideForm.processing}
                                >
                                    Simpan Panduan
                                </Button>
                            </div>
                        </form>
                    </section>

                    {/* Kartu Kalender Akademik */}
                    <section className="cms-surface overflow-hidden rounded-xl">
                        <div className="cms-surface-header flex items-start justify-between gap-3 px-5 py-3.5">
                            <div className="flex items-center gap-2.5">
                                <Calendar className="size-5 text-primary" />
                                <div>
                                    <h2 className="text-base font-bold tracking-tight text-foreground md:text-lg">
                                        Kalender Akademik
                                    </h2>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {calendar?.updatedAt
                                            ? `Diperbarui ${formatDate(calendar.updatedAt, 'id')}`
                                            : 'Belum ada dokumen aktif'}
                                    </p>
                                </div>
                            </div>
                            <Badge
                                variant="secondary"
                                className={
                                    calendar
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                        : 'bg-white/80 text-neutral-700 dark:bg-white/15 dark:text-white'
                                }
                            >
                                {calendar ? 'Tersedia' : 'Kosong'}
                            </Badge>
                        </div>

                        <form
                            onSubmit={submitCalendar}
                            className="space-y-4 p-5"
                        >
                            <div className="grid gap-1.5">
                                <Label htmlFor="cal-title">Judul Dokumen</Label>
                                <Input
                                    id="cal-title"
                                    value={calendarForm.data.title}
                                    onChange={(e) =>
                                        calendarForm.setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={calendarForm.errors.title}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="cal-desc">
                                    Keterangan Singkat (opsional)
                                </Label>
                                <textarea
                                    id="cal-desc"
                                    value={calendarForm.data.description}
                                    onChange={(e) =>
                                        calendarForm.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    className={textareaClass}
                                />
                                <InputError
                                    message={calendarForm.errors.description}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="cal-url">
                                    Tautan Google Drive
                                </Label>
                                <Input
                                    id="cal-url"
                                    type="url"
                                    value={calendarForm.data.gdrive_url}
                                    onChange={(e) =>
                                        calendarForm.setData(
                                            'gdrive_url',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    placeholder="https://drive.google.com/file/d/.../view"
                                />
                                <InputError
                                    message={calendarForm.errors.gdrive_url}
                                />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                                <div className="flex items-center gap-2">
                                    {calendar?.gdriveUrl && (
                                        <Button
                                            asChild
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="gap-1.5"
                                        >
                                            <a
                                                href={calendar.gdriveUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Buka Berkas
                                                <ExternalLink className="size-3.5" />
                                            </a>
                                        </Button>
                                    )}
                                    {calendar && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            onClick={() =>
                                                setDeleteTarget('calendar')
                                            }
                                            className="gap-1 text-destructive hover:text-destructive"
                                        >
                                            <Trash2 className="size-3.5" />
                                            Hapus
                                        </Button>
                                    )}
                                </div>
                                <Button
                                    type="submit"
                                    disabled={calendarForm.processing}
                                >
                                    Simpan Kalender
                                </Button>
                            </div>
                        </form>
                    </section>
                </div>
            </div>

            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
            >
                <DialogContent className="cms-surface sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            Hapus{' '}
                            {deleteTarget === 'guide'
                                ? 'Panduan Akademik'
                                : 'Kalender Akademik'}
                        </DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus tautan dokumen ini dari
                            halaman publik?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setDeleteTarget(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={deleting}
                            onClick={confirmDelete}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

AcademicDocsCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Panduan & Kalender', href: '/cms/panduan-kalender' },
    ],
};
