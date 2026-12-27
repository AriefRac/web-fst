import { Head, router, useForm } from '@inertiajs/react';
import {
    BookOpen,
    ExternalLink,
    FileText,
    Pencil,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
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
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type StudyProgramOption = {
    id: number;
    name: string;
    slug: string;
};

type CmsJournal = {
    id: number;
    studyProgramId: number;
    studyProgramName: string;
    name: string;
    shortName: string;
    description: string;
    issnOnline: string;
    issnPrint: string;
    sintaRank: string;
    frequency: string;
    publisher: string;
    ojsUrl: string;
    submissionUrl: string;
    indexing: string[];
    chiefEditor: string;
    isActive: boolean;
};

type CmsPublication = {
    id: number;
    studyProgramId: number;
    studyProgramName: string;
    title: string;
    authors: string[];
    journalName: string;
    year: number;
    volume: string;
    issue: string;
    indexing: string;
    doi: string;
    doiUrl: string;
    abstract: string;
    pdfUrl: string;
    isActive: boolean;
};

type ResearchCmsProps = {
    isSuperAdmin: boolean;
    studyPrograms: StudyProgramOption[];
    journals: CmsJournal[];
    publications: CmsPublication[];
};

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

const JOURNAL_RANK_OPTIONS = [
    'Scopus Q1',
    'Scopus Q2',
    'Scopus Q3',
    'Scopus Q4',
    'SINTA 1',
    'SINTA 2',
    'SINTA 3',
    'SINTA 4',
    'SINTA 5',
    'SINTA 6',
    'Internasional Bereputasi (WoS / ESCI)',
    'Terakreditasi Nasional',
    'Belum Terakreditasi',
] as const;

const JOURNAL_INDEXING_OPTIONS = [
    'Scopus',
    'Web of Science',
    'DOAJ',
    'SINTA',
    'Garuda',
    'Google Scholar',
    'Crossref',
    'Dimensions',
    'ROAD',
    'Index Copernicus',
] as const;

const PUB_INDEXING_OPTIONS = [
    'Scopus Q1',
    'Scopus Q2',
    'Scopus Q3',
    'Scopus Q4',
    'SINTA 1',
    'SINTA 2',
    'SINTA 3',
    'SINTA 4',
    'SINTA 5',
    'SINTA 6',
    'Internasional Bereputasi (WoS / ESCI)',
    'Internasional Lainnya',
    'Nasional',
] as const;

const textareaClass =
    'flex min-h-[90px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function ResearchCmsPage({
    isSuperAdmin,
    studyPrograms,
    journals,
    publications,
}: ResearchCmsProps) {
    const [tab, setTab] = useState<'jurnal' | 'artikel'>('jurnal');
    const [search, setSearch] = useState('');
    const [prodiFilter, setProdiFilter] = useState('semua');

    const [journalModal, setJournalModal] = useState(false);
    const [editingJournal, setEditingJournal] = useState<CmsJournal | null>(
        null,
    );
    const [selectedJournalIndexing, setSelectedJournalIndexing] = useState<
        string[]
    >([]);
    const [pubModal, setPubModal] = useState(false);
    const [editingPub, setEditingPub] = useState<CmsPublication | null>(null);
    const [customPubIndexing, setCustomPubIndexing] = useState('');

    const [deleteTarget, setDeleteTarget] = useState<{
        type: 'jurnal' | 'artikel';
        id: number;
        title: string;
    } | null>(null);
    const [deleting, setDeleting] = useState(false);

    const journalForm = useForm({
        study_program_id: String(studyPrograms[0]?.id ?? ''),
        name: '',
        short_name: '',
        description: '',
        issn_online: '',
        issn_print: '',
        sinta_rank: '',
        frequency: '',
        publisher: 'Fakultas Sains dan Teknologi UIN SMH Banten',
        ojs_url: '',
        submission_url: '',
        indexing_text: '',
        chief_editor: '',
    });

    const pubForm = useForm({
        study_program_id: String(studyPrograms[0]?.id ?? ''),
        title: '',
        authors_text: '',
        journal_name: '',
        year: String(new Date().getFullYear()),
        volume: '',
        issue: '',
        indexing: '',
        doi: '',
        doi_url: '',
        abstract: '',
        pdf_url: '',
    });

    const filteredJournals = useMemo(() => {
        const q = search.trim().toLowerCase();
        return journals.filter((j) => {
            const matchProdi =
                prodiFilter === 'semua' ||
                String(j.studyProgramId) === prodiFilter;
            const matchQ =
                !q ||
                j.name.toLowerCase().includes(q) ||
                j.sintaRank.toLowerCase().includes(q) ||
                j.studyProgramName.toLowerCase().includes(q);
            return matchProdi && matchQ;
        });
    }, [journals, prodiFilter, search]);

    const filteredPubs = useMemo(() => {
        const q = search.trim().toLowerCase();
        return publications.filter((p) => {
            const matchProdi =
                prodiFilter === 'semua' ||
                String(p.studyProgramId) === prodiFilter;
            const matchQ =
                !q ||
                p.title.toLowerCase().includes(q) ||
                p.journalName.toLowerCase().includes(q) ||
                p.authors.some((a) => a.toLowerCase().includes(q)) ||
                p.studyProgramName.toLowerCase().includes(q);
            return matchProdi && matchQ;
        });
    }, [prodiFilter, publications, search]);

    const openCreateJournal = () => {
        setEditingJournal(null);
        setSelectedJournalIndexing([]);
        journalForm.clearErrors();
        journalForm.setData({
            study_program_id: String(studyPrograms[0]?.id ?? ''),
            name: '',
            short_name: '',
            description: '',
            issn_online: '',
            issn_print: '',
            sinta_rank: '',
            frequency: '2x setahun',
            publisher: 'Fakultas Sains dan Teknologi UIN SMH Banten',
            ojs_url: '',
            submission_url: '',
            indexing_text: '',
            chief_editor: '',
        });
        setJournalModal(true);
    };

    const openEditJournal = (j: CmsJournal) => {
        setEditingJournal(j);
        journalForm.clearErrors();
        const extraIndexing = j.indexing.filter(
            (item) =>
                !(JOURNAL_INDEXING_OPTIONS as readonly string[]).includes(item),
        );
        journalForm.setData({
            study_program_id: String(j.studyProgramId),
            name: j.name,
            short_name: j.shortName,
            description: j.description,
            issn_online: j.issnOnline,
            issn_print: j.issnPrint,
            sinta_rank: j.sintaRank,
            frequency: j.frequency,
            publisher: j.publisher,
            ojs_url: j.ojsUrl,
            submission_url: j.submissionUrl,
            indexing_text: extraIndexing.join(', '),
            chief_editor: j.chiefEditor,
        });
        setSelectedJournalIndexing(
            j.indexing.filter((item) =>
                (JOURNAL_INDEXING_OPTIONS as readonly string[]).includes(item),
            ),
        );
        setJournalModal(true);
    };

    const submitJournal = (e: FormEvent) => {
        e.preventDefault();
        journalForm.transform((data) => {
            const extra = data.indexing_text
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
            const combined = Array.from(
                new Set([...selectedJournalIndexing, ...extra]),
            );

            return {
                study_program_id: Number(data.study_program_id),
                name: data.name,
                short_name: data.short_name.trim() || null,
                description: data.description.trim() || null,
                issn_online: data.issn_online.trim() || null,
                issn_print: data.issn_print.trim() || null,
                sinta_rank: data.sinta_rank.trim() || null,
                frequency: data.frequency.trim() || null,
                publisher: data.publisher.trim() || null,
                ojs_url: data.ojs_url.trim() || null,
                submission_url: data.submission_url.trim() || null,
                chief_editor: data.chief_editor.trim() || null,
                indexing: combined,
            };
        });

        if (editingJournal) {
            journalForm.put(`/jurnal/${editingJournal.id}`, {
                preserveScroll: true,
                onSuccess: () => setJournalModal(false),
            });
        } else {
            journalForm.post('/jurnal', {
                preserveScroll: true,
                onSuccess: () => setJournalModal(false),
            });
        }
    };

    const openCreatePub = () => {
        setEditingPub(null);
        setCustomPubIndexing('');
        pubForm.clearErrors();
        pubForm.setData({
            study_program_id: String(studyPrograms[0]?.id ?? ''),
            title: '',
            authors_text: '',
            journal_name: '',
            year: String(new Date().getFullYear()),
            volume: '',
            issue: '',
            indexing: 'SINTA 2',
            doi: '',
            doi_url: '',
            abstract: '',
            pdf_url: '',
        });
        setPubModal(true);
    };

    const openEditPub = (p: CmsPublication) => {
        setEditingPub(p);
        pubForm.clearErrors();
        const isKnownOption = (
            PUB_INDEXING_OPTIONS as readonly string[]
        ).includes(p.indexing);
        setCustomPubIndexing(isKnownOption ? '' : p.indexing);
        pubForm.setData({
            study_program_id: String(p.studyProgramId),
            title: p.title,
            authors_text: p.authors.join(', '),
            journal_name: p.journalName,
            year: String(p.year),
            volume: p.volume,
            issue: p.issue,
            indexing: p.indexing
                ? isKnownOption
                    ? p.indexing
                    : 'Lainnya'
                : '',
            doi: p.doi,
            doi_url: p.doiUrl,
            abstract: p.abstract,
            pdf_url: p.pdfUrl,
        });
        setPubModal(true);
    };

    const submitPub = (e: FormEvent) => {
        e.preventDefault();
        pubForm.transform((data) => {
            const resolvedIndexing =
                data.indexing === 'Lainnya'
                    ? customPubIndexing.trim() || null
                    : data.indexing.trim() || null;

            return {
                study_program_id: Number(data.study_program_id),
                title: data.title,
                authors: data.authors_text
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                journal_name: data.journal_name,
                year: Number(data.year),
                volume: data.volume.trim() || null,
                issue: data.issue.trim() || null,
                indexing: resolvedIndexing,
                doi: data.doi.trim() || null,
                doi_url: data.doi_url.trim() || null,
                abstract: data.abstract.trim() || null,
                pdf_url: data.pdf_url.trim() || null,
            };
        });

        if (editingPub) {
            pubForm.put(`/publikasi/${editingPub.id}`, {
                preserveScroll: true,
                onSuccess: () => setPubModal(false),
            });
        } else {
            pubForm.post('/publikasi', {
                preserveScroll: true,
                onSuccess: () => setPubModal(false),
            });
        }
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        const url =
            deleteTarget.type === 'jurnal'
                ? `/jurnal/${deleteTarget.id}`
                : `/publikasi/${deleteTarget.id}`;
        router.delete(url, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Jurnal & Artikel" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Jurnal &amp; Artikel
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Kelola daftar jurnal ilmiah dan artikel publikasi
                            program studi
                        </p>
                    </div>
                    <Button
                        onClick={
                            tab === 'jurnal' ? openCreateJournal : openCreatePub
                        }
                        className="w-fit gap-1.5"
                    >
                        <Plus className="size-4" />
                        {tab === 'jurnal' ? 'Tambah Jurnal' : 'Tambah Artikel'}
                    </Button>
                </div>

                {/* Tab switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex gap-1 rounded-lg border border-primary/20 bg-primary-soft/50 p-1">
                        <button
                            type="button"
                            onClick={() => setTab('jurnal')}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                                tab === 'jurnal'
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'text-primary/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <BookOpen className="size-4" />
                            Jurnal ({journals.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('artikel')}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                                tab === 'artikel'
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'text-primary/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            <FileText className="size-4" />
                            Artikel ({publications.length})
                        </button>
                    </div>

                    <div className="flex flex-1 flex-col gap-2 sm:max-w-lg sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={
                                    tab === 'jurnal'
                                        ? 'Cari nama jurnal...'
                                        : 'Cari judul artikel atau penulis...'
                                }
                                className="pl-9"
                            />
                        </div>
                        {isSuperAdmin && (
                            <select
                                value={prodiFilter}
                                onChange={(e) => setProdiFilter(e.target.value)}
                                className={`${selectClass} sm:w-44`}
                                aria-label="Filter program studi"
                            >
                                <option value="semua">Semua Prodi</option>
                                {studyPrograms.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                </div>

                {/* Tabel Jurnal */}
                {tab === 'jurnal' ? (
                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[740px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Nama Jurnal</th>
                                    <th className="px-4 py-3">Program Studi</th>
                                    <th className="px-4 py-3">
                                        Peringkat / ISSN
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredJournals.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada data jurnal.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredJournals.map((j) => (
                                        <tr
                                            key={j.id}
                                            className="transition-colors"
                                        >
                                            <td className="max-w-md px-4 py-3">
                                                <p className="text-[15px] font-semibold leading-snug text-foreground">
                                                    {j.name}
                                                </p>
                                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                                    {j.frequency || '—'}
                                                    {j.chiefEditor
                                                        ? ` · Editor: ${j.chiefEditor}`
                                                        : ''}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {j.studyProgramName}
                                            </td>
                                            <td className="px-4 py-3">
                                                {j.sintaRank && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="bg-primary-soft text-xs text-primary"
                                                    >
                                                        {j.sintaRank}
                                                    </Badge>
                                                )}
                                                {j.issnOnline && (
                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        e-ISSN: {j.issnOnline}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-1">
                                                    {j.ojsUrl && (
                                                        <Button
                                                            asChild
                                                            size="icon"
                                                            variant="ghost"
                                                            aria-label="Buka OJS"
                                                        >
                                                            <a
                                                                href={j.ojsUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                            >
                                                                <ExternalLink className="size-4" />
                                                            </a>
                                                        </Button>
                                                    )}
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            openEditJournal(j)
                                                        }
                                                        aria-label={`Ubah ${j.name}`}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                type: 'jurnal',
                                                                id: j.id,
                                                                title: j.name,
                                                            })
                                                        }
                                                        aria-label={`Hapus ${j.name}`}
                                                        className="text-destructive hover:text-destructive"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    /* Tabel Artikel */
                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[740px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Judul Artikel</th>
                                    <th className="px-4 py-3">Program Studi</th>
                                    <th className="px-4 py-3">
                                        Jurnal &amp; Tahun
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredPubs.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada data artikel publikasi.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredPubs.map((p) => (
                                        <tr
                                            key={p.id}
                                            className="transition-colors"
                                        >
                                            <td className="max-w-md px-4 py-3">
                                                <p className="text-[15px] font-semibold leading-snug text-foreground">
                                                    {p.title}
                                                </p>
                                                <p className="mt-1 truncate text-xs leading-relaxed text-muted-foreground">
                                                    {p.authors.join(', ')}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {p.studyProgramName}
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="text-foreground">
                                                    {p.journalName}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {p.year}
                                                    {p.indexing
                                                        ? ` · ${p.indexing}`
                                                        : ''}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-1">
                                                    {p.doiUrl && (
                                                        <Button
                                                            asChild
                                                            size="icon"
                                                            variant="ghost"
                                                            aria-label="Buka DOI"
                                                        >
                                                            <a
                                                                href={p.doiUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                            >
                                                                <ExternalLink className="size-4" />
                                                            </a>
                                                        </Button>
                                                    )}
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            openEditPub(p)
                                                        }
                                                        aria-label={`Ubah ${p.title}`}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                type: 'artikel',
                                                                id: p.id,
                                                                title: p.title,
                                                            })
                                                        }
                                                        aria-label={`Hapus ${p.title}`}
                                                        className="text-destructive hover:text-destructive"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal Jurnal */}
            <Dialog open={journalModal} onOpenChange={setJournalModal}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingJournal ? 'Ubah Jurnal' : 'Tambah Jurnal'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitJournal} className="space-y-4">
                        {isSuperAdmin && (
                            <div className="grid gap-1.5">
                                <Label htmlFor="j-prodi">Program Studi</Label>
                                <select
                                    id="j-prodi"
                                    value={journalForm.data.study_program_id}
                                    onChange={(e) =>
                                        journalForm.setData(
                                            'study_program_id',
                                            e.target.value,
                                        )
                                    }
                                    className={selectClass}
                                    required
                                >
                                    {studyPrograms.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="j-name">Nama Jurnal</Label>
                                <Input
                                    id="j-name"
                                    value={journalForm.data.name}
                                    onChange={(e) =>
                                        journalForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={journalForm.errors.name} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="j-short">
                                    Singkatan (opsional)
                                </Label>
                                <Input
                                    id="j-short"
                                    value={journalForm.data.short_name}
                                    onChange={(e) =>
                                        journalForm.setData(
                                            'short_name',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="j-desc">Deskripsi Singkat</Label>
                            <textarea
                                id="j-desc"
                                value={journalForm.data.description}
                                onChange={(e) =>
                                    journalForm.setData(
                                        'description',
                                        e.target.value,
                                    )
                                }
                                className={textareaClass}
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-1.5">
                                <Label htmlFor="j-sinta">
                                    Peringkat / Akreditasi
                                </Label>
                                <select
                                    id="j-sinta"
                                    value={journalForm.data.sinta_rank}
                                    onChange={(e) =>
                                        journalForm.setData(
                                            'sinta_rank',
                                            e.target.value,
                                        )
                                    }
                                    className={selectClass}
                                >
                                    <option value="">Pilih peringkat</option>
                                    {JOURNAL_RANK_OPTIONS.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt}
                                        </option>
                                    ))}
                                    {journalForm.data.sinta_rank &&
                                        !(
                                            JOURNAL_RANK_OPTIONS as readonly string[]
                                        ).includes(
                                            journalForm.data.sinta_rank,
                                        ) && (
                                            <option
                                                value={
                                                    journalForm.data.sinta_rank
                                                }
                                            >
                                                {journalForm.data.sinta_rank}
                                            </option>
                                        )}
                                </select>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="j-issno">e-ISSN</Label>
                                <Input
                                    id="j-issno"
                                    value={journalForm.data.issn_online}
                                    onChange={(e) =>
                                        journalForm.setData(
                                            'issn_online',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="j-freq">Frekuensi Terbit</Label>
                                <Input
                                    id="j-freq"
                                    value={journalForm.data.frequency}
                                    onChange={(e) =>
                                        journalForm.setData(
                                            'frequency',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="2x setahun"
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="j-ojs">Tautan OJS</Label>
                                <Input
                                    id="j-ojs"
                                    type="url"
                                    value={journalForm.data.ojs_url}
                                    onChange={(e) =>
                                        journalForm.setData(
                                            'ojs_url',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="https://..."
                                />
                                <InputError
                                    message={journalForm.errors.ojs_url}
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="j-sub">
                                    Tautan Pengiriman Naskah
                                </Label>
                                <Input
                                    id="j-sub"
                                    type="url"
                                    value={journalForm.data.submission_url}
                                    onChange={(e) =>
                                        journalForm.setData(
                                            'submission_url',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="https://..."
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="j-editor">Pemimpin Redaksi</Label>
                                <Input
                                    id="j-editor"
                                    value={journalForm.data.chief_editor}
                                    onChange={(e) =>
                                        journalForm.setData(
                                            'chief_editor',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="j-index-extra">
                                    Pengindeks Tambahan (opsional)
                                </Label>
                                <Input
                                    id="j-index-extra"
                                    value={journalForm.data.indexing_text}
                                    onChange={(e) =>
                                        journalForm.setData(
                                            'indexing_text',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Pisahkan dengan koma"
                                />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label>Indeksasi Jurnal</Label>
                            <div className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-white/60 p-3 sm:grid-cols-3 dark:bg-white/5">
                                {JOURNAL_INDEXING_OPTIONS.map((idx) => {
                                    const checked =
                                        selectedJournalIndexing.includes(idx);
                                    return (
                                        <label
                                            key={idx}
                                            className="flex cursor-pointer items-center gap-2 text-sm"
                                        >
                                            <Checkbox
                                                checked={checked}
                                                onCheckedChange={(state) => {
                                                    setSelectedJournalIndexing(
                                                        (prev) =>
                                                            state === true
                                                                ? [...prev, idx]
                                                                : prev.filter(
                                                                      (item) =>
                                                                          item !==
                                                                          idx,
                                                                  ),
                                                    );
                                                }}
                                            />
                                            <span>{idx}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setJournalModal(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={journalForm.processing}
                            >
                                {editingJournal ? 'Simpan Perubahan' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Artikel */}
            <Dialog open={pubModal} onOpenChange={setPubModal}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingPub ? 'Ubah Artikel' : 'Tambah Artikel'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitPub} className="space-y-4">
                        {isSuperAdmin && (
                            <div className="grid gap-1.5">
                                <Label htmlFor="p-prodi">Program Studi</Label>
                                <select
                                    id="p-prodi"
                                    value={pubForm.data.study_program_id}
                                    onChange={(e) =>
                                        pubForm.setData(
                                            'study_program_id',
                                            e.target.value,
                                        )
                                    }
                                    className={selectClass}
                                    required
                                >
                                    {studyPrograms.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div className="grid gap-1.5">
                            <Label htmlFor="p-title">Judul Artikel</Label>
                            <Input
                                id="p-title"
                                value={pubForm.data.title}
                                onChange={(e) =>
                                    pubForm.setData('title', e.target.value)
                                }
                                required
                            />
                            <InputError message={pubForm.errors.title} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="p-authors">
                                Penulis (pisahkan dengan koma)
                            </Label>
                            <Input
                                id="p-authors"
                                value={pubForm.data.authors_text}
                                onChange={(e) =>
                                    pubForm.setData(
                                        'authors_text',
                                        e.target.value,
                                    )
                                }
                                required
                                placeholder="Dr. Budi Santoso, Siti Aminah"
                            />
                            <InputError
                                message={
                                    (
                                        pubForm.errors as Record<
                                            string,
                                            string | undefined
                                        >
                                    ).authors
                                }
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label htmlFor="p-journal">Nama Jurnal</Label>
                                <Input
                                    id="p-journal"
                                    value={pubForm.data.journal_name}
                                    onChange={(e) =>
                                        pubForm.setData(
                                            'journal_name',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={pubForm.errors.journal_name}
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="p-year">Tahun</Label>
                                <Input
                                    id="p-year"
                                    type="number"
                                    value={pubForm.data.year}
                                    onChange={(e) =>
                                        pubForm.setData('year', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={pubForm.errors.year} />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-1.5">
                                <Label htmlFor="p-vol">Volume</Label>
                                <Input
                                    id="p-vol"
                                    value={pubForm.data.volume}
                                    onChange={(e) =>
                                        pubForm.setData(
                                            'volume',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="p-issue">Nomor / Issue</Label>
                                <Input
                                    id="p-issue"
                                    value={pubForm.data.issue}
                                    onChange={(e) =>
                                        pubForm.setData('issue', e.target.value)
                                    }
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="p-idx">Indeksasi</Label>
                                <select
                                    id="p-idx"
                                    value={pubForm.data.indexing}
                                    onChange={(e) =>
                                        pubForm.setData(
                                            'indexing',
                                            e.target.value,
                                        )
                                    }
                                    className={selectClass}
                                >
                                    <option value="">Pilih indeksasi</option>
                                    {PUB_INDEXING_OPTIONS.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt}
                                        </option>
                                    ))}
                                    <option value="Lainnya">Lainnya</option>
                                </select>
                            </div>
                        </div>
                        {pubForm.data.indexing === 'Lainnya' && (
                            <div className="grid gap-1.5">
                                <Label htmlFor="p-idx-custom">
                                    Sebutkan Indeksasi Lainnya
                                </Label>
                                <Input
                                    id="p-idx-custom"
                                    value={customPubIndexing}
                                    onChange={(e) =>
                                        setCustomPubIndexing(e.target.value)
                                    }
                                    placeholder="Contoh: IEEE Xplore / DOAJ"
                                    required
                                />
                            </div>
                        )}

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="p-doi-url">Tautan DOI</Label>
                                <Input
                                    id="p-doi-url"
                                    type="url"
                                    value={pubForm.data.doi_url}
                                    onChange={(e) =>
                                        pubForm.setData(
                                            'doi_url',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="https://doi.org/..."
                                />
                                <InputError message={pubForm.errors.doi_url} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="p-pdf-url">
                                    Tautan PDF (opsional)
                                </Label>
                                <Input
                                    id="p-pdf-url"
                                    type="url"
                                    value={pubForm.data.pdf_url}
                                    onChange={(e) =>
                                        pubForm.setData(
                                            'pdf_url',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="https://..."
                                />
                                <InputError message={pubForm.errors.pdf_url} />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="p-abstract">
                                Abstrak (opsional)
                            </Label>
                            <textarea
                                id="p-abstract"
                                value={pubForm.data.abstract}
                                onChange={(e) =>
                                    pubForm.setData('abstract', e.target.value)
                                }
                                className={textareaClass}
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setPubModal(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={pubForm.processing}>
                                {editingPub ? 'Simpan Perubahan' : 'Simpan'}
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
                        <DialogTitle>
                            Hapus{' '}
                            {deleteTarget?.type === 'jurnal'
                                ? 'Jurnal'
                                : 'Artikel'}
                        </DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus{' '}
                            <strong>{deleteTarget?.title}</strong>?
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

ResearchCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Jurnal & Artikel', href: '/cms/penelitian' },
    ],
};
