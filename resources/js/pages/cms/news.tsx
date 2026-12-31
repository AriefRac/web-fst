import { Head, router, useForm } from '@inertiajs/react';
import {
    Bold,
    CheckCircle2,
    ExternalLink,
    Italic,
    Lock,
    Pencil,
    Pin,
    PinOff,
    Plus,
    Search,
    Send,
    Trash2,
    Underline,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    CategoryManagerDialog,
    type CmsCategoryItem,
} from '@/components/cms/category-manager-dialog';
import { CurrentImagePreview } from '@/components/cms/current-asset-preview';
import { convertImageToWebp } from '@/lib/image-upload';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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

type CmsPost = {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    thumbnail: string;
    category: string;
    authorName: string;
    programStudiId: number | null;
    studyProgramName: string | null;
    status:
        | 'draft'
        | 'menunggu_tinjauan'
        | 'perlu_revisi'
        | 'terbit'
        | 'ditolak';
    statusLabel: string;
    submittedAt: string | null;
    autoPublishAt: string | null;
    reviewNotes: string | null;
    isHeadline: boolean;
    headlineDurationDays: number | null;
    headlineUntil: string | null;
    publishedAt: string | null;
    updatedAt: string | null;
};

type NewsPageProps = {
    posts: CmsPost[];
    studyPrograms: { id: number; name: string }[];
    pinDurations: number[];
    canManageNews: boolean;
    categories: string[];
    categoryItems: CmsCategoryItem[];
};

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const textareaClass =
    'flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

function statusBadgeClass(status: CmsPost['status']): string {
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

function normalizeInitialHtml(raw: string): string {
    if (!raw) return '';
    // Jika teks lama berupa plain text tanpa tag HTML, pertahankan baris barunya.
    if (!/<[a-z][\s\S]*>/i.test(raw)) {
        return raw
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n/g, '<br>');
    }
    return raw;
}

function RichTextEditor({
    id,
    value,
    onChange,
}: {
    id: string;
    value: string;
    onChange: (html: string) => void;
}) {
    const editorRef = useRef<HTMLDivElement>(null);
    const [activeFormats, setActiveFormats] = useState({
        bold: false,
        italic: false,
        underline: false,
    });

    useEffect(() => {
        if (!editorRef.current) return;
        const normalized = normalizeInitialHtml(value);
        if (editorRef.current.innerHTML !== normalized) {
            editorRef.current.innerHTML = normalized;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const syncFormats = () => {
        setActiveFormats({
            bold: document.queryCommandState('bold'),
            italic: document.queryCommandState('italic'),
            underline: document.queryCommandState('underline'),
        });
    };

    const applyFormat = (command: 'bold' | 'italic' | 'underline') => {
        editorRef.current?.focus();
        document.execCommand(command, false);
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
        syncFormats();
    };

    const btnClass = (active: boolean) =>
        `inline-flex h-8 w-8 items-center justify-center rounded-md border text-sm transition-colors ${
            active
                ? 'border-primary/40 bg-primary-soft text-primary'
                : 'border-transparent text-foreground hover:bg-muted'
        }`;

    return (
        <div className="cms-white-field overflow-hidden rounded-md border focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-surface-purple">
            <div className="flex items-center gap-1 border-b border-border bg-muted/40 px-2 py-1.5">
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat('bold')}
                    className={btnClass(activeFormats.bold)}
                    title="Tebal (Ctrl+B)"
                    aria-label="Tebal"
                    aria-pressed={activeFormats.bold}
                >
                    <Bold className="size-4" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat('italic')}
                    className={btnClass(activeFormats.italic)}
                    title="Miring (Ctrl+I)"
                    aria-label="Miring"
                    aria-pressed={activeFormats.italic}
                >
                    <Italic className="size-4" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat('underline')}
                    className={btnClass(activeFormats.underline)}
                    title="Garis Bawah (Ctrl+U)"
                    aria-label="Garis Bawah"
                    aria-pressed={activeFormats.underline}
                >
                    <Underline className="size-4" />
                </button>
                <span className="ml-2 text-xs text-muted-foreground">
                    Ctrl+B · Ctrl+I · Ctrl+U
                </span>
            </div>
            <div
                id={id}
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                role="textbox"
                aria-multiline="true"
                aria-label="Isi Berita"
                onInput={(e) => onChange(e.currentTarget.innerHTML)}
                onKeyUp={syncFormats}
                onMouseUp={syncFormats}
                onPaste={(e) => {
                    e.preventDefault();
                    const text = e.clipboardData.getData('text/plain');
                    document.execCommand('insertText', false, text);
                }}
                className="min-h-[180px] w-full px-3 py-2 text-sm leading-relaxed outline-none [&_em]:italic [&_i]:italic [&_strong]:font-bold [&_b]:font-bold [&_u]:underline"
            />
        </div>
    );
}

export default function NewsCmsPage({
    posts,
    studyPrograms,
    pinDurations,
    canManageNews,
    categories,
    categoryItems,
}: NewsPageProps) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('semua');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingPost, setEditingPost] = useState<CmsPost | null>(null);
    const [submittingPost, setSubmittingPost] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    const [pinTarget, setPinTarget] = useState<CmsPost | null>(null);
    const [reviewTarget, setReviewTarget] = useState<CmsPost | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<CmsPost | null>(null);
    const [deleting, setDeleting] = useState(false);

    const [formState, setFormState] = useState({
        title: '',
        category: categories[0] ?? 'Kegiatan',
        excerpt: '',
        content: '',
        thumbnail_file: null as File | null,
        author_name: '',
        program_studi_id: '',
        status: (canManageNews
            ? 'terbit'
            : 'menunggu_tinjauan') as CmsPost['status'],
        is_headline: false,
        headline_duration_days: pinDurations[1] ?? 7,
    });

    const pinForm = useForm({
        is_headline: true,
        headline_duration_days: pinDurations[1] ?? 7,
    });

    const reviewForm = useForm({
        decision: 'terbitkan' as 'terbitkan' | 'revisi' | 'tolak',
        review_notes: '',
        is_headline: false,
        headline_duration_days: pinDurations[1] ?? 7,
    });

    const filteredPosts = useMemo(() => {
        const q = search.trim().toLowerCase();
        return posts.filter((p) => {
            const matchStatus =
                statusFilter === 'semua' || p.status === statusFilter;
            const matchQuery =
                !q ||
                p.title.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q) ||
                p.authorName.toLowerCase().includes(q) ||
                (p.studyProgramName?.toLowerCase().includes(q) ?? false);
            return matchStatus && matchQuery;
        });
    }, [posts, search, statusFilter]);

    const openCreate = () => {
        setEditingPost(null);
        setFormErrors({});
        setFormState({
            title: '',
            category: categories[0] ?? 'Kegiatan',
            excerpt: '',
            content: '',
            thumbnail_file: null,
            author_name: '',
            program_studi_id: '',
            status: canManageNews ? 'terbit' : 'menunggu_tinjauan',
            is_headline: false,
            headline_duration_days: pinDurations[1] ?? 7,
        });
        setModalOpen(true);
    };

    const openEdit = (post: CmsPost) => {
        setEditingPost(post);
        setFormErrors({});
        setFormState({
            title: post.title,
            category: post.category,
            excerpt: post.excerpt,
            content: post.content,
            thumbnail_file: null,
            author_name: post.authorName,
            program_studi_id: post.programStudiId
                ? String(post.programStudiId)
                : '',
            status:
                !canManageNews && post.status === 'perlu_revisi'
                    ? 'menunggu_tinjauan'
                    : post.status,
            is_headline: post.isHeadline,
            headline_duration_days:
                post.headlineDurationDays ?? pinDurations[1] ?? 7,
        });
        setModalOpen(true);
    };

    const submitPost = (e: FormEvent) => {
        e.preventDefault();
        setSubmittingPost(true);
        setFormErrors({});

        const data = new FormData();
        data.append('title', formState.title);
        data.append('category', formState.category);
        data.append('excerpt', formState.excerpt);
        data.append('content', formState.content);
        if (formState.author_name.trim() !== '') {
            data.append('author_name', formState.author_name.trim());
        }
        if (formState.thumbnail_file) {
            data.append('thumbnail_file', formState.thumbnail_file);
        }
        if (formState.program_studi_id) {
            data.append('program_studi_id', formState.program_studi_id);
        }
        if (
            canManageNews ||
            formState.status === 'draft' ||
            formState.status === 'menunggu_tinjauan'
        ) {
            data.append('status', formState.status);
        }
        if (canManageNews && formState.status === 'terbit') {
            data.append('is_headline', formState.is_headline ? '1' : '0');
            if (formState.is_headline) {
                data.append(
                    'headline_duration_days',
                    String(formState.headline_duration_days),
                );
            }
        }

        if (editingPost) {
            data.append('_method', 'put');
            router.post(`/berita/${editingPost.id}`, data, {
                forceFormData: true,
                preserveScroll: true,
                onError: (errors) => setFormErrors(errors),
                onSuccess: () => setModalOpen(false),
                onFinish: () => setSubmittingPost(false),
            });
        } else {
            router.post('/berita', data, {
                forceFormData: true,
                preserveScroll: true,
                onError: (errors) => setFormErrors(errors),
                onSuccess: () => setModalOpen(false),
                onFinish: () => setSubmittingPost(false),
            });
        }
    };

    const submitPin = (e: FormEvent) => {
        e.preventDefault();
        if (!pinTarget) return;
        pinForm.put(`/berita/${pinTarget.id}/pin`, {
            preserveScroll: true,
            onSuccess: () => setPinTarget(null),
        });
    };

    const unpinPost = (post: CmsPost) => {
        router.put(
            `/berita/${post.id}/pin`,
            { is_headline: false },
            { preserveScroll: true },
        );
    };

    const submitForReview = (post: CmsPost) => {
        router.post(`/berita/${post.id}/ajukan`, {}, { preserveScroll: true });
    };

    const submitReview = (e: FormEvent) => {
        e.preventDefault();
        if (!reviewTarget) return;
        reviewForm.post(`/berita/${reviewTarget.id}/tinjau`, {
            preserveScroll: true,
            onSuccess: () => setReviewTarget(null),
        });
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/berita/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Berita" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Berita
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {canManageNews
                                ? 'Kelola berita, tinjauan ajuan prodi, dan pin Berita Utama'
                                : 'Buat dan ajukan berita prodi untuk ditinjau Admin Humas'}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {canManageNews && (
                            <CategoryManagerDialog
                                group="berita"
                                groupLabel="Berita"
                                categories={categoryItems}
                            />
                        )}
                        <Button onClick={openCreate} className="w-fit gap-1.5">
                            <Plus className="size-4" />
                            Tulis Berita
                        </Button>
                    </div>
                </div>

                {/* Filter */}
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari judul, kategori, atau penulis..."
                            className="pl-9"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className={`${selectClass} sm:w-52`}
                        aria-label="Filter status berita"
                    >
                        <option value="semua">Semua Status</option>
                        <option value="terbit">Terbit</option>
                        <option value="menunggu_tinjauan">
                            Menunggu Tinjauan
                        </option>
                        <option value="perlu_revisi">Perlu Revisi</option>
                        <option value="draft">Draft</option>
                        <option value="ditolak">Ditolak</option>
                    </select>
                </div>

                {/* Tabel Berita */}
                <div className="cms-surface overflow-x-auto rounded-xl">
                    <table className="w-full min-w-[780px] text-left text-sm">
                        <thead className="text-xs font-bold tracking-wider uppercase">
                            <tr>
                                <th className="px-4 py-3">Judul</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Tanggal</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filteredPosts.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-10 text-center text-muted-foreground"
                                    >
                                        Belum ada data berita.
                                    </td>
                                </tr>
                            ) : (
                                filteredPosts.map((post) => (
                                    <tr
                                        key={post.id}
                                        className="transition-colors"
                                    >
                                        <td className="max-w-md px-4 py-3">
                                            <div className="flex items-start gap-3">
                                                <img
                                                    src={post.thumbnail}
                                                    alt=""
                                                    className="h-11 w-16 shrink-0 rounded-md object-cover"
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate text-[15px] font-semibold leading-snug text-foreground">
                                                        {post.title}
                                                    </p>
                                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                                        {post.studyProgramName
                                                            ? `${post.studyProgramName} · `
                                                            : ''}
                                                        {post.authorName}
                                                    </p>
                                                    {post.isHeadline && (
                                                        <span className="mt-1 inline-flex items-center gap-1 rounded bg-primary-soft px-1.5 py-0.5 text-[11px] font-medium text-primary">
                                                            <Pin className="size-3" />
                                                            Berita Utama
                                                            {post.headlineUntil
                                                                ? ` s.d. ${formatDate(post.headlineUntil, 'id')}`
                                                                : ''}
                                                        </span>
                                                    )}
                                                    {post.status ===
                                                        'menunggu_tinjauan' &&
                                                        post.autoPublishAt && (
                                                            <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
                                                                Otomatis terbit
                                                                bila belum
                                                                ditinjau s.d.{' '}
                                                                {formatDate(
                                                                    post.autoPublishAt,
                                                                    'id',
                                                                )}
                                                            </p>
                                                        )}
                                                    {post.reviewNotes && (
                                                        <p
                                                            className={`mt-1 text-xs ${
                                                                post.status ===
                                                                'terbit'
                                                                    ? 'text-emerald-700 dark:text-emerald-300'
                                                                    : 'text-orange-700 dark:text-orange-300'
                                                            }`}
                                                        >
                                                            Catatan Humas:{' '}
                                                            {post.reviewNotes}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {post.category}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge
                                                variant="secondary"
                                                className={`text-xs font-medium ${statusBadgeClass(post.status)}`}
                                            >
                                                {post.statusLabel}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                            {post.publishedAt
                                                ? formatDate(
                                                      post.publishedAt,
                                                      'id',
                                                  )
                                                : post.updatedAt
                                                  ? formatDate(
                                                        post.updatedAt,
                                                        'id',
                                                    )
                                                  : '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                {canManageNews &&
                                                    post.status ===
                                                        'menunggu_tinjauan' && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            className="gap-1 text-xs"
                                                            onClick={() => {
                                                                reviewForm.clearErrors();
                                                                reviewForm.setData(
                                                                    {
                                                                        decision:
                                                                            'terbitkan',
                                                                        review_notes:
                                                                            '',
                                                                        is_headline: false,
                                                                        headline_duration_days:
                                                                            pinDurations[1] ??
                                                                            7,
                                                                    },
                                                                );
                                                                setReviewTarget(
                                                                    post,
                                                                );
                                                            }}
                                                        >
                                                            <CheckCircle2 className="size-3.5" />
                                                            Tinjau
                                                        </Button>
                                                    )}
                                                {canManageNews &&
                                                    post.status === 'terbit' &&
                                                    (post.isHeadline ? (
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="ghost"
                                                            onClick={() =>
                                                                unpinPost(post)
                                                            }
                                                            title="Lepas pin Berita Utama"
                                                            aria-label="Lepas pin Berita Utama"
                                                        >
                                                            <PinOff className="size-4 text-primary" />
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="ghost"
                                                            onClick={() => {
                                                                pinForm.setData(
                                                                    {
                                                                        is_headline: true,
                                                                        headline_duration_days:
                                                                            pinDurations[1] ??
                                                                            7,
                                                                    },
                                                                );
                                                                setPinTarget(
                                                                    post,
                                                                );
                                                            }}
                                                            title="Sematkan sebagai Berita Utama"
                                                            aria-label="Sematkan sebagai Berita Utama"
                                                        >
                                                            <Pin className="size-4" />
                                                        </Button>
                                                    ))}
                                                {!canManageNews &&
                                                    (post.status === 'draft' ||
                                                        post.status ===
                                                            'perlu_revisi') && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            className="gap-1 text-xs"
                                                            onClick={() =>
                                                                submitForReview(
                                                                    post,
                                                                )
                                                            }
                                                        >
                                                            <Send className="size-3.5" />
                                                            Ajukan
                                                        </Button>
                                                    )}
                                                {canManageNews ||
                                                post.status === 'draft' ||
                                                post.status ===
                                                    'perlu_revisi' ? (
                                                    <>
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="ghost"
                                                            onClick={() =>
                                                                openEdit(post)
                                                            }
                                                            aria-label={`Ubah ${post.title}`}
                                                        >
                                                            <Pencil className="size-4" />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="ghost"
                                                            onClick={() =>
                                                                setDeleteTarget(
                                                                    post,
                                                                )
                                                            }
                                                            aria-label={`Hapus ${post.title}`}
                                                            className="text-destructive hover:text-destructive"
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <>
                                                        {post.status ===
                                                            'terbit' && (
                                                            <Button
                                                                type="button"
                                                                size="icon"
                                                                variant="ghost"
                                                                asChild
                                                                title="Lihat berita terbit"
                                                                aria-label={`Lihat ${post.title}`}
                                                            >
                                                                <a
                                                                    href={`/berita/${post.slug}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                >
                                                                    <ExternalLink className="size-4" />
                                                                </a>
                                                            </Button>
                                                        )}
                                                        <span
                                                            title={
                                                                post.status ===
                                                                'terbit'
                                                                    ? 'Berita sudah terbit dan terkunci. Hubungi Admin Humas untuk perubahan atau penghapusan.'
                                                                    : post.status ===
                                                                        'menunggu_tinjauan'
                                                                      ? 'Berita sedang ditinjau Admin Humas sehingga belum dapat diubah.'
                                                                      : 'Berita yang ditolak tidak dapat diubah atau dihapus.'
                                                            }
                                                            className="inline-flex size-9 items-center justify-center text-muted-foreground/70"
                                                        >
                                                            <Lock className="size-4" />
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Tulis / Ubah Berita */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingPost ? 'Ubah Berita' : 'Tulis Berita'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitPost} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="news-title">Judul Berita</Label>
                            <Input
                                id="news-title"
                                value={formState.title}
                                onChange={(e) =>
                                    setFormState((prev) => ({
                                        ...prev,
                                        title: e.target.value,
                                    }))
                                }
                                required
                            />
                            <InputError message={formErrors.title} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="news-category">Kategori</Label>
                                <select
                                    id="news-category"
                                    value={formState.category}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            category: e.target.value,
                                        }))
                                    }
                                    className={selectClass}
                                >
                                    {formState.category &&
                                        !categories.includes(
                                            formState.category,
                                        ) && (
                                            <option value={formState.category}>
                                                {formState.category}
                                            </option>
                                        )}
                                    {categories.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={formErrors.category} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="news-author">
                                    Penulis (opsional)
                                </Label>
                                <Input
                                    id="news-author"
                                    value={formState.author_name}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            author_name: e.target.value,
                                        }))
                                    }
                                    placeholder="Otomatis dari nama akun"
                                />
                                <InputError message={formErrors.author_name} />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="news-excerpt">
                                Ringkasan Singkat (opsional)
                            </Label>
                            <textarea
                                id="news-excerpt"
                                value={formState.excerpt}
                                onChange={(e) =>
                                    setFormState((prev) => ({
                                        ...prev,
                                        excerpt: e.target.value,
                                    }))
                                }
                                className={`${textareaClass} min-h-[70px]`}
                                placeholder="Jika dikosongkan, otomatis diambil dari isi berita"
                            />
                            <InputError message={formErrors.excerpt} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="news-content">Isi Berita</Label>
                            <RichTextEditor
                                key={editingPost?.id ?? 'new'}
                                id="news-content"
                                value={formState.content}
                                onChange={(html) =>
                                    setFormState((prev) => ({
                                        ...prev,
                                        content: html,
                                    }))
                                }
                            />
                            <InputError message={formErrors.content} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="news-thumb-file">
                                Gambar Sampul (JPG/PNG/WebP, maks. 5 MB)
                            </Label>
                            <Input
                                id="news-thumb-file"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={async (e) => {
                                    const file = await convertImageToWebp(
                                        e.target.files?.[0] ?? null,
                                        1600,
                                    );
                                    setFormState((prev) => ({
                                        ...prev,
                                        thumbnail_file: file,
                                    }));
                                }}
                            />
                            <InputError message={formErrors.thumbnail_file} />
                            <CurrentImagePreview
                                imageUrl={editingPost?.thumbnail || null}
                                pendingFile={formState.thumbnail_file}
                                alt={formState.title || 'Sampul berita'}
                                label="Gambar sampul tersimpan"
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="news-status">Status</Label>
                                <select
                                    id="news-status"
                                    value={formState.status}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            status: e.target
                                                .value as CmsPost['status'],
                                        }))
                                    }
                                    className={selectClass}
                                >
                                    {canManageNews ? (
                                        <>
                                            <option value="terbit">
                                                Terbit
                                            </option>
                                            <option value="draft">Draft</option>
                                            {editingPost && (
                                                <option value="perlu_revisi">
                                                    Perlu Revisi
                                                </option>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <option value="menunggu_tinjauan">
                                                Ajukan ke Admin Humas
                                            </option>
                                            <option value="draft">Draft</option>
                                        </>
                                    )}
                                </select>
                            </div>

                            {studyPrograms.length > 0 && !editingPost && (
                                <div className="grid gap-1.5">
                                    <Label htmlFor="news-prodi">
                                        Program Studi (opsional)
                                    </Label>
                                    <select
                                        id="news-prodi"
                                        value={formState.program_studi_id}
                                        onChange={(e) =>
                                            setFormState((prev) => ({
                                                ...prev,
                                                program_studi_id:
                                                    e.target.value,
                                            }))
                                        }
                                        className={selectClass}
                                    >
                                        <option value="">Umum Fakultas</option>
                                        {studyPrograms.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>

                        {canManageNews && formState.status === 'terbit' && (
                            <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-3.5">
                                <div className="flex items-center gap-2.5">
                                    <Checkbox
                                        id="news-headline"
                                        checked={formState.is_headline}
                                        onCheckedChange={(checked) =>
                                            setFormState((prev) => ({
                                                ...prev,
                                                is_headline: checked === true,
                                            }))
                                        }
                                    />
                                    <Label
                                        htmlFor="news-headline"
                                        className="font-medium"
                                    >
                                        Sematkan sebagai Berita Utama
                                    </Label>
                                </div>
                                {formState.is_headline && (
                                    <div className="grid gap-1.5 sm:max-w-[200px]">
                                        <Label htmlFor="news-pin-duration">
                                            Durasi Pin
                                        </Label>
                                        <select
                                            id="news-pin-duration"
                                            value={
                                                formState.headline_duration_days
                                            }
                                            onChange={(e) =>
                                                setFormState((prev) => ({
                                                    ...prev,
                                                    headline_duration_days:
                                                        Number(e.target.value),
                                                }))
                                            }
                                            className={selectClass}
                                        >
                                            {pinDurations.map((d) => (
                                                <option key={d} value={d}>
                                                    {d} hari
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        )}

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setModalOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={submittingPost}>
                                {editingPost ? 'Simpan Perubahan' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Pin Berita Utama */}
            <Dialog
                open={pinTarget !== null}
                onOpenChange={(open) => !open && setPinTarget(null)}
            >
                <DialogContent className="cms-surface sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Sematkan Berita Utama</DialogTitle>
                        <DialogDescription>
                            Pilih durasi tampil untuk{' '}
                            <strong>{pinTarget?.title}</strong>.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitPin} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="pin-duration">Durasi Pin</Label>
                            <select
                                id="pin-duration"
                                value={pinForm.data.headline_duration_days}
                                onChange={(e) =>
                                    pinForm.setData(
                                        'headline_duration_days',
                                        Number(e.target.value),
                                    )
                                }
                                className={selectClass}
                            >
                                {pinDurations.map((d) => (
                                    <option key={d} value={d}>
                                        {d} hari
                                    </option>
                                ))}
                            </select>
                            <InputError
                                message={pinForm.errors.headline_duration_days}
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setPinTarget(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={pinForm.processing}>
                                Sematkan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Tinjau Ajuan Berita */}
            <Dialog
                open={reviewTarget !== null}
                onOpenChange={(open) => !open && setReviewTarget(null)}
            >
                <DialogContent className="cms-surface sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Tinjau Ajuan Berita</DialogTitle>
                        <DialogDescription>
                            {reviewTarget?.title}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitReview} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="review-decision">Keputusan</Label>
                            <select
                                id="review-decision"
                                value={reviewForm.data.decision}
                                onChange={(e) =>
                                    reviewForm.setData(
                                        'decision',
                                        e.target.value as
                                            | 'terbitkan'
                                            | 'revisi'
                                            | 'tolak',
                                    )
                                }
                                className={selectClass}
                            >
                                <option value="terbitkan">Terbitkan</option>
                                <option value="revisi">Minta Revisi</option>
                                <option value="tolak">Tolak</option>
                            </select>
                        </div>

                        {reviewForm.data.decision === 'terbitkan' && (
                            <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-3">
                                <div className="flex items-center gap-2.5">
                                    <Checkbox
                                        id="review-headline"
                                        checked={reviewForm.data.is_headline}
                                        onCheckedChange={(checked) =>
                                            reviewForm.setData(
                                                'is_headline',
                                                checked === true,
                                            )
                                        }
                                    />
                                    <Label htmlFor="review-headline">
                                        Jadikan Berita Utama
                                    </Label>
                                </div>
                                {reviewForm.data.is_headline && (
                                    <select
                                        value={
                                            reviewForm.data
                                                .headline_duration_days
                                        }
                                        onChange={(e) =>
                                            reviewForm.setData(
                                                'headline_duration_days',
                                                Number(e.target.value),
                                            )
                                        }
                                        className={selectClass}
                                    >
                                        {pinDurations.map((d) => (
                                            <option key={d} value={d}>
                                                {d} hari
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        )}

                        <div className="grid gap-1.5">
                            <Label htmlFor="review-notes">
                                Catatan{' '}
                                {reviewForm.data.decision === 'terbitkan'
                                    ? '(opsional)'
                                    : '(wajib)'}
                            </Label>
                            <textarea
                                id="review-notes"
                                value={reviewForm.data.review_notes}
                                onChange={(e) =>
                                    reviewForm.setData(
                                        'review_notes',
                                        e.target.value,
                                    )
                                }
                                required={
                                    reviewForm.data.decision !== 'terbitkan'
                                }
                                className={`${textareaClass} min-h-[80px]`}
                            />
                            <InputError
                                message={reviewForm.errors.review_notes}
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setReviewTarget(null)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={reviewForm.processing}
                            >
                                Simpan Keputusan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Hapus */}
            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
            >
                <DialogContent className="cms-surface sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Berita</DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus{' '}
                            <strong>{deleteTarget?.title}</strong>? Tindakan ini
                            tidak dapat dibatalkan.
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

NewsCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Berita', href: '/cms/berita' },
    ],
};
