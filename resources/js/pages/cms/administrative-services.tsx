import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, FileCheck2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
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

type CmsPortal = {
    id: number;
    name: string;
    description: string;
    url: string;
    sortOrder: number;
    isActive: boolean;
};

type CmsFlow = {
    id: number;
    step: number;
    title: string;
    description: string;
    sortOrder: number;
    isActive: boolean;
};

type CmsService = {
    id: number;
    slug: string;
    title: string;
    description: string;
    requirements: string[];
    targetUrl: string;
    isExternal: boolean;
    sortOrder: number;
    isActive: boolean;
};

type CmsSpmiProfile = {
    title: string;
    description: string;
    cycleLabel: string;
    auditLabel: string;
    achievementValue: string;
    achievementLabel: string;
    achievementPeriod: string;
};

type CmsQualityStandard = {
    id: number;
    title: string;
    description: string;
    documentPath: string;
    documentUrl: string | null;
    sortOrder: number;
    isActive: boolean;
};

type Props = {
    portals: CmsPortal[];
    flows: CmsFlow[];
    services: CmsService[];
    spmiProfile: CmsSpmiProfile | null;
    qualityStandards: CmsQualityStandard[];
};

type TabKey = 'layanan' | 'alur' | 'portal' | 'spmi' | 'standar';

const textareaClass =
    'flex min-h-[90px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function AdministrativeServicesCmsPage({
    portals,
    flows,
    services,
    spmiProfile,
    qualityStandards,
}: Props) {
    const [tab, setTab] = useState<TabKey>('layanan');

    // Delete target
    const [deleteTarget, setDeleteTarget] = useState<{
        url: string;
        label: string;
        title: string;
    } | null>(null);
    const [deleting, setDeleting] = useState(false);

    // Layanan modal
    const [serviceModal, setServiceModal] = useState(false);
    const [editingService, setEditingService] = useState<CmsService | null>(
        null,
    );
    const serviceForm = useForm({
        title: '',
        description: '',
        requirements_text: '',
        target_url: '',
        is_external: true,
        sort_order: 0,
        is_active: true,
    });

    // Alur modal
    const [flowModal, setFlowModal] = useState(false);
    const [editingFlow, setEditingFlow] = useState<CmsFlow | null>(null);
    const flowForm = useForm({
        step: 1,
        title: '',
        description: '',
        sort_order: 0,
        is_active: true,
    });

    // Portal modal
    const [portalModal, setPortalModal] = useState(false);
    const [editingPortal, setEditingPortal] = useState<CmsPortal | null>(null);
    const portalForm = useForm({
        name: '',
        description: '',
        url: '',
        sort_order: 0,
        is_active: true,
    });

    // SPMI profile form
    const spmiForm = useForm({
        title: spmiProfile?.title ?? 'Sistem Penjaminan Mutu Internal (SPMI)',
        description: spmiProfile?.description ?? '',
        cycle_label: spmiProfile?.cycleLabel ?? 'Siklus PPEPP',
        audit_label: spmiProfile?.auditLabel ?? 'Audit Mutu Internal',
        achievement_value: spmiProfile?.achievementValue ?? '100%',
        achievement_label: spmiProfile?.achievementLabel ?? 'Kepatuhan Standar',
        achievement_period: spmiProfile?.achievementPeriod ?? '2026',
    });

    // Quality standard modal (supports file upload)
    const [stdModal, setStdModal] = useState(false);
    const [editingStd, setEditingStd] = useState<CmsQualityStandard | null>(
        null,
    );
    const [stdSubmitting, setStdSubmitting] = useState(false);
    const [stdErrors, setStdErrors] = useState<Record<string, string>>({});
    const [stdState, setStdState] = useState({
        title: '',
        description: '',
        document_url: '',
        document_file: null as File | null,
        remove_document: false,
        sort_order: 0,
        is_active: true,
    });

    const openCreateService = () => {
        setEditingService(null);
        serviceForm.clearErrors();
        serviceForm.setData({
            title: '',
            description: '',
            requirements_text: '',
            target_url: '',
            is_external: true,
            sort_order: services.length + 1,
            is_active: true,
        });
        setServiceModal(true);
    };

    const openEditService = (s: CmsService) => {
        setEditingService(s);
        serviceForm.clearErrors();
        serviceForm.setData({
            title: s.title,
            description: s.description,
            requirements_text: s.requirements.join('\n'),
            target_url: s.targetUrl,
            is_external: s.isExternal,
            sort_order: s.sortOrder,
            is_active: s.isActive,
        });
        setServiceModal(true);
    };

    const submitService = (e: FormEvent) => {
        e.preventDefault();
        serviceForm.transform((data) => ({
            title: data.title,
            description: data.description,
            requirements: data.requirements_text
                .split('\n')
                .map((r) => r.trim())
                .filter(Boolean),
            target_url: data.target_url.trim() || null,
            is_external: data.is_external,
            sort_order: Number(data.sort_order),
            is_active: data.is_active,
        }));

        if (editingService) {
            serviceForm.put(
                `/layanan-administrasi/layanan/${editingService.id}`,
                {
                    preserveScroll: true,
                    onSuccess: () => setServiceModal(false),
                },
            );
        } else {
            serviceForm.post('/layanan-administrasi/layanan', {
                preserveScroll: true,
                onSuccess: () => setServiceModal(false),
            });
        }
    };

    const openCreateFlow = () => {
        setEditingFlow(null);
        flowForm.clearErrors();
        flowForm.setData({
            step: flows.length + 1,
            title: '',
            description: '',
            sort_order: flows.length + 1,
            is_active: true,
        });
        setFlowModal(true);
    };

    const openEditFlow = (f: CmsFlow) => {
        setEditingFlow(f);
        flowForm.clearErrors();
        flowForm.setData({
            step: f.step,
            title: f.title,
            description: f.description,
            sort_order: f.sortOrder,
            is_active: f.isActive,
        });
        setFlowModal(true);
    };

    const submitFlow = (e: FormEvent) => {
        e.preventDefault();
        if (editingFlow) {
            flowForm.put(`/layanan-administrasi/alur/${editingFlow.id}`, {
                preserveScroll: true,
                onSuccess: () => setFlowModal(false),
            });
        } else {
            flowForm.post('/layanan-administrasi/alur', {
                preserveScroll: true,
                onSuccess: () => setFlowModal(false),
            });
        }
    };

    const openCreatePortal = () => {
        setEditingPortal(null);
        portalForm.clearErrors();
        portalForm.setData({
            name: '',
            description: '',
            url: '',
            sort_order: portals.length + 1,
            is_active: true,
        });
        setPortalModal(true);
    };

    const openEditPortal = (p: CmsPortal) => {
        setEditingPortal(p);
        portalForm.clearErrors();
        portalForm.setData({
            name: p.name,
            description: p.description,
            url: p.url,
            sort_order: p.sortOrder,
            is_active: p.isActive,
        });
        setPortalModal(true);
    };

    const submitPortal = (e: FormEvent) => {
        e.preventDefault();
        if (editingPortal) {
            portalForm.put(`/layanan-administrasi/portal/${editingPortal.id}`, {
                preserveScroll: true,
                onSuccess: () => setPortalModal(false),
            });
        } else {
            portalForm.post('/layanan-administrasi/portal', {
                preserveScroll: true,
                onSuccess: () => setPortalModal(false),
            });
        }
    };

    const submitSpmi = (e: FormEvent) => {
        e.preventDefault();
        spmiForm.put('/layanan-administrasi/spmi', { preserveScroll: true });
    };

    const openCreateStd = () => {
        setEditingStd(null);
        setStdErrors({});
        setStdState({
            title: '',
            description: '',
            document_url: '',
            document_file: null,
            remove_document: false,
            sort_order: qualityStandards.length + 1,
            is_active: true,
        });
        setStdModal(true);
    };

    const openEditStd = (st: CmsQualityStandard) => {
        setEditingStd(st);
        setStdErrors({});
        setStdState({
            title: st.title,
            description: st.description,
            document_url: st.documentPath,
            document_file: null,
            remove_document: false,
            sort_order: st.sortOrder,
            is_active: st.isActive,
        });
        setStdModal(true);
    };

    const submitStd = (e: FormEvent) => {
        e.preventDefault();
        setStdSubmitting(true);
        setStdErrors({});

        const data = new FormData();
        data.append('title', stdState.title);
        data.append('description', stdState.description);
        data.append('sort_order', String(stdState.sort_order));
        data.append('is_active', stdState.is_active ? '1' : '0');

        if (stdState.remove_document) {
            data.append('remove_document', '1');
        } else if (stdState.document_file) {
            data.append('document_file', stdState.document_file);
        } else {
            data.append('document_url', stdState.document_url.trim());
        }

        if (editingStd) {
            data.append('_method', 'put');
            router.post(
                `/layanan-administrasi/standar-mutu/${editingStd.id}`,
                data,
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onError: (err) => setStdErrors(err),
                    onSuccess: () => setStdModal(false),
                    onFinish: () => setStdSubmitting(false),
                },
            );
        } else {
            router.post('/layanan-administrasi/standar-mutu', data, {
                forceFormData: true,
                preserveScroll: true,
                onError: (err) => setStdErrors(err),
                onSuccess: () => setStdModal(false),
                onFinish: () => setStdSubmitting(false),
            });
        }
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(deleteTarget.url, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const tabs: { key: TabKey; label: string }[] = [
        { key: 'layanan', label: `Layanan Surat (${services.length})` },
        { key: 'alur', label: `Alur Pelayanan (${flows.length})` },
        { key: 'portal', label: `Portal Akademik (${portals.length})` },
        { key: 'spmi', label: 'Profil SPMI' },
        { key: 'standar', label: `Dokumen Mutu (${qualityStandards.length})` },
    ];

    return (
        <>
            <Head title="Layanan Administrasi & SPMI" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                            Layanan Administrasi &amp; SPMI
                        </h1>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            Kelola katalog layanan surat, alur pelayanan, portal
                            akademik, profil SPMI, dan dokumen standar mutu
                        </p>
                    </div>
                    {tab !== 'spmi' && (
                        <Button
                            onClick={() => {
                                if (tab === 'layanan') openCreateService();
                                else if (tab === 'alur') openCreateFlow();
                                else if (tab === 'portal') openCreatePortal();
                                else openCreateStd();
                            }}
                            className="w-fit gap-1.5"
                        >
                            <Plus className="size-4" />
                            Tambah Data
                        </Button>
                    )}
                </div>

                {/* Tab switcher berwarna ungu FST */}
                <div className="flex flex-wrap gap-1 rounded-lg border border-primary/20 bg-primary-soft/50 p-1">
                    {tabs.map((t) => (
                        <button
                            key={t.key}
                            type="button"
                            onClick={() => setTab(t.key)}
                            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                                tab === t.key
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'text-primary/80 hover:bg-primary-soft hover:text-primary'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* TAB 1: Layanan Surat */}
                {tab === 'layanan' && (
                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Layanan</th>
                                    <th className="px-4 py-3">Persyaratan</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {services.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada katalog layanan surat.
                                        </td>
                                    </tr>
                                ) : (
                                    services.map((s) => (
                                        <tr
                                            key={s.id}
                                            className="transition-colors"
                                        >
                                            <td className="max-w-md px-4 py-3">
                                                <p className="text-[15px] font-semibold leading-snug text-foreground">
                                                    {s.title}
                                                </p>
                                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                                    {s.description}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {s.requirements.length} berkas
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        s.isActive
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {s.isActive
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            openEditService(s)
                                                        }
                                                        aria-label={`Ubah ${s.title}`}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                url: `/layanan-administrasi/layanan/${s.id}`,
                                                                label: 'Layanan Surat',
                                                                title: s.title,
                                                            })
                                                        }
                                                        aria-label={`Hapus ${s.title}`}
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

                {/* TAB 2: Alur Pelayanan */}
                {tab === 'alur' && (
                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[680px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Tahap</th>
                                    <th className="px-4 py-3">Judul &amp; Uraian</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {flows.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada langkah alur pelayanan.
                                        </td>
                                    </tr>
                                ) : (
                                    flows.map((f) => (
                                        <tr
                                            key={f.id}
                                            className="transition-colors"
                                        >
                                            <td className="px-4 py-3 font-bold text-primary">
                                                Langkah {f.step}
                                            </td>
                                            <td className="max-w-lg px-4 py-3">
                                                <p className="text-[15px] font-semibold leading-snug text-foreground">
                                                    {f.title}
                                                </p>
                                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                                    {f.description}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        f.isActive
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {f.isActive
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            openEditFlow(f)
                                                        }
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                url: `/layanan-administrasi/alur/${f.id}`,
                                                                label: 'Alur Pelayanan',
                                                                title: f.title,
                                                            })
                                                        }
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

                {/* TAB 3: Portal Akademik */}
                {tab === 'portal' && (
                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[680px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Portal</th>
                                    <th className="px-4 py-3">Tautan</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {portals.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada data portal akademik.
                                        </td>
                                    </tr>
                                ) : (
                                    portals.map((p) => (
                                        <tr
                                            key={p.id}
                                            className="transition-colors"
                                        >
                                            <td className="max-w-md px-4 py-3">
                                                <p className="text-[15px] font-semibold leading-snug text-foreground">
                                                    {p.name}
                                                </p>
                                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                                    {p.description}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <a
                                                    href={p.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                                >
                                                    Buka tautan
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        p.isActive
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {p.isActive
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            openEditPortal(p)
                                                        }
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                url: `/layanan-administrasi/portal/${p.id}`,
                                                                label: 'Portal Akademik',
                                                                title: p.name,
                                                            })
                                                        }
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

                {/* TAB 4: Profil SPMI */}
                {tab === 'spmi' && (
                    <section className="cms-surface overflow-hidden rounded-xl">
                        <div className="cms-surface-header px-5 py-3.5">
                            <h2 className="text-base font-bold tracking-tight text-foreground md:text-lg">
                                Profil Sistem Penjaminan Mutu Internal
                            </h2>
                        </div>
                        <form onSubmit={submitSpmi} className="space-y-4 p-5">
                            <div className="grid gap-1.5">
                                <Label htmlFor="spmi-title">Judul Bagian</Label>
                                <Input
                                    id="spmi-title"
                                    value={spmiForm.data.title}
                                    onChange={(e) =>
                                        spmiForm.setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={spmiForm.errors.title} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="spmi-desc">
                                    Deskripsi Sistem Penjaminan Mutu
                                </Label>
                                <textarea
                                    id="spmi-desc"
                                    value={spmiForm.data.description}
                                    onChange={(e) =>
                                        spmiForm.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className={textareaClass}
                                />
                                <InputError
                                    message={spmiForm.errors.description}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="spmi-cycle">
                                        Label Siklus Mutu
                                    </Label>
                                    <Input
                                        id="spmi-cycle"
                                        value={spmiForm.data.cycle_label}
                                        onChange={(e) =>
                                            spmiForm.setData(
                                                'cycle_label',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="spmi-audit">
                                        Label Audit Mutu
                                    </Label>
                                    <Input
                                        id="spmi-audit"
                                        value={spmiForm.data.audit_label}
                                        onChange={(e) =>
                                            spmiForm.setData(
                                                'audit_label',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="spmi-val">
                                        Angka Capaian
                                    </Label>
                                    <Input
                                        id="spmi-val"
                                        value={spmiForm.data.achievement_value}
                                        onChange={(e) =>
                                            spmiForm.setData(
                                                'achievement_value',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="spmi-lbl">
                                        Keterangan Capaian
                                    </Label>
                                    <Input
                                        id="spmi-lbl"
                                        value={spmiForm.data.achievement_label}
                                        onChange={(e) =>
                                            spmiForm.setData(
                                                'achievement_label',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="spmi-period">Periode</Label>
                                    <Input
                                        id="spmi-period"
                                        value={spmiForm.data.achievement_period}
                                        onChange={(e) =>
                                            spmiForm.setData(
                                                'achievement_period',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    disabled={spmiForm.processing}
                                >
                                    Simpan Profil SPMI
                                </Button>
                            </div>
                        </form>
                    </section>
                )}

                {/* TAB 5: Dokumen Standar & Laporan Mutu */}
                {tab === 'standar' && (
                    <div className="cms-surface overflow-x-auto rounded-xl">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead className="text-xs font-bold tracking-wider uppercase">
                                <tr>
                                    <th className="px-4 py-3">Dokumen Mutu</th>
                                    <th className="px-4 py-3">Berkas</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {qualityStandards.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada dokumen standar mutu.
                                        </td>
                                    </tr>
                                ) : (
                                    qualityStandards.map((st) => (
                                        <tr
                                            key={st.id}
                                            className="transition-colors"
                                        >
                                            <td className="max-w-md px-4 py-3">
                                                <p className="text-[15px] font-semibold leading-snug text-foreground">
                                                    {st.title}
                                                </p>
                                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                                    {st.description}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                {st.documentUrl ? (
                                                    <a
                                                        href={st.documentUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                                    >
                                                        <FileCheck2 className="size-3.5" />
                                                        Lihat berkas
                                                        <ExternalLink className="size-3" />
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        Belum ada
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        st.isActive
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {st.isActive
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            openEditStd(st)
                                                        }
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                url: `/layanan-administrasi/standar-mutu/${st.id}`,
                                                                label: 'Dokumen Mutu',
                                                                title: st.title,
                                                            })
                                                        }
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

            {/* Modal Layanan Surat */}
            <Dialog open={serviceModal} onOpenChange={setServiceModal}>
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingService
                                ? 'Ubah Layanan Surat'
                                : 'Tambah Layanan Surat'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitService} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="svc-title">Nama Layanan</Label>
                            <Input
                                id="svc-title"
                                value={serviceForm.data.title}
                                onChange={(e) =>
                                    serviceForm.setData('title', e.target.value)
                                }
                                required
                            />
                            <InputError message={serviceForm.errors.title} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="svc-desc">Keterangan Singkat</Label>
                            <textarea
                                id="svc-desc"
                                value={serviceForm.data.description}
                                onChange={(e) =>
                                    serviceForm.setData(
                                        'description',
                                        e.target.value,
                                    )
                                }
                                required
                                className={textareaClass}
                            />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="svc-req">
                                Persyaratan Berkas (satu item per baris)
                            </Label>
                            <textarea
                                id="svc-req"
                                value={serviceForm.data.requirements_text}
                                onChange={(e) =>
                                    serviceForm.setData(
                                        'requirements_text',
                                        e.target.value,
                                    )
                                }
                                required
                                className={textareaClass}
                                placeholder={
                                    'Fotokopi KTM\nTranskrip nilai terakhir'
                                }
                            />
                            <InputError
                                message={
                                    (
                                        serviceForm.errors as Record<
                                            string,
                                            string | undefined
                                        >
                                    ).requirements
                                }
                            />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="svc-url">
                                Tautan Pengajuan (opsional)
                            </Label>
                            <Input
                                id="svc-url"
                                value={serviceForm.data.target_url}
                                onChange={(e) =>
                                    serviceForm.setData(
                                        'target_url',
                                        e.target.value,
                                    )
                                }
                                placeholder="https://..."
                            />
                        </div>
                        <div className="flex flex-wrap items-center gap-5">
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="svc-ext"
                                    checked={serviceForm.data.is_external}
                                    onCheckedChange={(c) =>
                                        serviceForm.setData(
                                            'is_external',
                                            c === true,
                                        )
                                    }
                                />
                                <Label
                                    htmlFor="svc-ext"
                                    className="font-normal"
                                >
                                    Buka di tab baru
                                </Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="svc-act"
                                    checked={serviceForm.data.is_active}
                                    onCheckedChange={(c) =>
                                        serviceForm.setData(
                                            'is_active',
                                            c === true,
                                        )
                                    }
                                />
                                <Label
                                    htmlFor="svc-act"
                                    className="font-normal"
                                >
                                    Aktif
                                </Label>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setServiceModal(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={serviceForm.processing}
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Alur Pelayanan */}
            <Dialog open={flowModal} onOpenChange={setFlowModal}>
                <DialogContent className="cms-surface sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingFlow
                                ? 'Ubah Langkah Alur'
                                : 'Tambah Langkah Alur'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitFlow} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-1.5">
                                <Label htmlFor="fl-step">Langkah Ke-</Label>
                                <Input
                                    id="fl-step"
                                    type="number"
                                    min={1}
                                    value={flowForm.data.step}
                                    onChange={(e) =>
                                        flowForm.setData(
                                            'step',
                                            Number(e.target.value),
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label htmlFor="fl-title">Judul Langkah</Label>
                                <Input
                                    id="fl-title"
                                    value={flowForm.data.title}
                                    onChange={(e) =>
                                        flowForm.setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="fl-desc">Uraian</Label>
                            <textarea
                                id="fl-desc"
                                value={flowForm.data.description}
                                onChange={(e) =>
                                    flowForm.setData(
                                        'description',
                                        e.target.value,
                                    )
                                }
                                required
                                className={textareaClass}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="fl-act"
                                checked={flowForm.data.is_active}
                                onCheckedChange={(c) =>
                                    flowForm.setData('is_active', c === true)
                                }
                            />
                            <Label htmlFor="fl-act" className="font-normal">
                                Aktif
                            </Label>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setFlowModal(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={flowForm.processing}
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Portal Akademik */}
            <Dialog open={portalModal} onOpenChange={setPortalModal}>
                <DialogContent className="cms-surface sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingPortal
                                ? 'Ubah Portal Akademik'
                                : 'Tambah Portal Akademik'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitPortal} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="pt-name">Nama Portal</Label>
                            <Input
                                id="pt-name"
                                value={portalForm.data.name}
                                onChange={(e) =>
                                    portalForm.setData('name', e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="pt-desc">Keterangan Singkat</Label>
                            <textarea
                                id="pt-desc"
                                value={portalForm.data.description}
                                onChange={(e) =>
                                    portalForm.setData(
                                        'description',
                                        e.target.value,
                                    )
                                }
                                required
                                className={textareaClass}
                            />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="pt-url">Tautan Portal</Label>
                            <Input
                                id="pt-url"
                                value={portalForm.data.url}
                                onChange={(e) =>
                                    portalForm.setData('url', e.target.value)
                                }
                                required
                                placeholder="https://..."
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="pt-act"
                                checked={portalForm.data.is_active}
                                onCheckedChange={(c) =>
                                    portalForm.setData('is_active', c === true)
                                }
                            />
                            <Label htmlFor="pt-act" className="font-normal">
                                Aktif
                            </Label>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setPortalModal(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={portalForm.processing}
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Dokumen Standar Mutu */}
            <Dialog open={stdModal} onOpenChange={setStdModal}>
                <DialogContent className="cms-surface sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingStd
                                ? 'Ubah Dokumen Mutu'
                                : 'Tambah Dokumen Mutu'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitStd} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="st-title">Judul Dokumen</Label>
                            <Input
                                id="st-title"
                                value={stdState.title}
                                onChange={(e) =>
                                    setStdState((prev) => ({
                                        ...prev,
                                        title: e.target.value,
                                    }))
                                }
                                required
                            />
                            <InputError message={stdErrors.title} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="st-desc">Keterangan Singkat</Label>
                            <textarea
                                id="st-desc"
                                value={stdState.description}
                                onChange={(e) =>
                                    setStdState((prev) => ({
                                        ...prev,
                                        description: e.target.value,
                                    }))
                                }
                                required
                                className={textareaClass}
                            />
                            <InputError message={stdErrors.description} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="st-file">
                                Unggah Berkas (PDF / Dokumen / Gambar)
                            </Label>
                            <Input
                                id="st-file"
                                type="file"
                                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,image/jpeg,image/png,image/webp"
                                onChange={(e) =>
                                    setStdState((prev) => ({
                                        ...prev,
                                        document_file:
                                            e.target.files?.[0] ?? null,
                                        remove_document: false,
                                    }))
                                }
                            />
                            <InputError message={stdErrors.document_file} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="st-url">
                                Atau Tautan Dokumen (opsional)
                            </Label>
                            <Input
                                id="st-url"
                                value={stdState.document_url}
                                onChange={(e) =>
                                    setStdState((prev) => ({
                                        ...prev,
                                        document_url: e.target.value,
                                    }))
                                }
                                placeholder="https://drive.google.com/..."
                            />
                        </div>
                        <div className="flex flex-wrap items-center gap-5">
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="st-act"
                                    checked={stdState.is_active}
                                    onCheckedChange={(c) =>
                                        setStdState((prev) => ({
                                            ...prev,
                                            is_active: c === true,
                                        }))
                                    }
                                />
                                <Label htmlFor="st-act" className="font-normal">
                                    Aktif
                                </Label>
                            </div>
                            {editingStd?.documentUrl && (
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="st-rem"
                                        checked={stdState.remove_document}
                                        onCheckedChange={(c) =>
                                            setStdState((prev) => ({
                                                ...prev,
                                                remove_document: c === true,
                                            }))
                                        }
                                    />
                                    <Label
                                        htmlFor="st-rem"
                                        className="font-normal text-muted-foreground"
                                    >
                                        Hapus berkas terunggah
                                    </Label>
                                </div>
                            )}
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setStdModal(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={stdSubmitting}>
                                Simpan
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
                        <DialogTitle>Hapus {deleteTarget?.label}</DialogTitle>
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

AdministrativeServicesCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Layanan Administrasi', href: '/cms/layanan-administrasi' },
    ],
};
