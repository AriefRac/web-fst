import { Head, router } from '@inertiajs/react';
import { ExternalLink, FileCheck2, Pencil } from 'lucide-react';
import { useState } from 'react';
import {
    AssetSourceSwitch,
    CurrentFileInfo,
    initialAssetSourceMode,
    type AssetSourceMode,
} from '@/components/cms/current-asset-preview';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type CmsAccreditation = {
    id: number;
    studyProgram: string;
    degree: string;
    accreditation: string;
    validUntil: string;
    decreeNumber: string;
    issuer: string;
    certificateUrl: string;
};

export default function AccreditationsCmsPage({
    accreditations,
}: {
    accreditations: CmsAccreditation[];
}) {
    const [editing, setEditing] = useState<CmsAccreditation | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [sourceMode, setSourceMode] = useState<AssetSourceMode>('upload');

    const [formState, setFormState] = useState({
        degree: '',
        accreditation: '',
        valid_until: '',
        decree_number: '',
        issuer: '',
        certificate_url: '',
        certificate_file: null as File | null,
    });

    const openEdit = (item: CmsAccreditation) => {
        setEditing(item);
        setErrors({});
        const initialMode = initialAssetSourceMode(item.certificateUrl);
        setSourceMode(initialMode);
        setFormState({
            degree: item.degree,
            accreditation: item.accreditation,
            valid_until: item.validUntil,
            decree_number: item.decreeNumber,
            issuer: item.issuer,
            certificate_url:
                initialMode === 'url' ? item.certificateUrl : '',
            certificate_file: null,
        });
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();
        if (!editing) return;
        setSubmitting(true);
        setErrors({});

        const data = new FormData();
        data.append('_method', 'put');
        data.append('degree', formState.degree);
        data.append('accreditation', formState.accreditation);
        data.append('valid_until', formState.valid_until);
        data.append('decree_number', formState.decree_number);
        data.append('issuer', formState.issuer);
        if (sourceMode === 'upload') {
            if (formState.certificate_file) {
                data.append('certificate_file', formState.certificate_file);
            }
        } else {
            data.append('certificate_url', formState.certificate_url.trim());
        }

        router.post(`/akreditasi/${editing.id}`, data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => setErrors(err),
            onSuccess: () => setEditing(null),
            onFinish: () => setSubmitting(false),
        });
    };

    return (
        <>
            <Head title="Akreditasi" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                        Akreditasi
                    </h1>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        Kelola peringkat akreditasi, nomor SK, masa berlaku, dan
                        berkas sertifikat program studi
                    </p>
                </div>

                <div className="cms-surface overflow-x-auto rounded-xl">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="text-xs font-bold tracking-wider uppercase">
                            <tr>
                                <th className="px-4 py-3">Program Studi</th>
                                <th className="px-4 py-3">Peringkat</th>
                                <th className="px-4 py-3">Lembaga &amp; SK</th>
                                <th className="px-4 py-3">Berlaku Hingga</th>
                                <th className="px-4 py-3">Sertifikat</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {accreditations.map((item) => (
                                <tr
                                    key={item.id}
                                    className="transition-colors"
                                >
                                    <td className="px-4 py-3 text-[15px] font-semibold text-foreground">
                                        {item.degree
                                            ? `${item.degree} ${item.studyProgram}`
                                            : item.studyProgram}
                                    </td>
                                    <td className="px-4 py-3">
                                        {item.accreditation ? (
                                            <Badge
                                                variant="secondary"
                                                className="bg-primary-soft font-semibold text-primary"
                                            >
                                                {item.accreditation}
                                            </Badge>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">
                                                Belum diisi
                                            </span>
                                        )}
                                    </td>
                                    <td className="max-w-xs px-4 py-3">
                                        <p className="text-[15px] font-semibold leading-snug text-foreground">
                                            {item.issuer || '—'}
                                        </p>
                                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                            {item.decreeNumber || '—'}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                        {item.validUntil || '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        {item.certificateUrl ? (
                                            <a
                                                href={item.certificateUrl}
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
                                    <td className="px-4 py-3 text-right">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="gap-1.5"
                                            onClick={() => openEdit(item)}
                                        >
                                            <Pencil className="size-3.5" />
                                            Ubah
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Dialog
                open={editing !== null}
                onOpenChange={(open) => !open && setEditing(null)}
            >
                <DialogContent className="cms-surface sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            Ubah Akreditasi {editing?.degree}{' '}
                            {editing?.studyProgram}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-1.5">
                                <Label htmlFor="acc-degree">Jenjang</Label>
                                <Input
                                    id="acc-degree"
                                    value={formState.degree}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            degree: e.target.value,
                                        }))
                                    }
                                    placeholder="S1 / S2"
                                />
                                <InputError message={errors.degree} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="acc-rank">Peringkat</Label>
                                <Input
                                    id="acc-rank"
                                    value={formState.accreditation}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            accreditation: e.target.value,
                                        }))
                                    }
                                    required
                                    placeholder="Unggul / Baik Sekali / Baik"
                                />
                                <InputError message={errors.accreditation} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="acc-issuer">
                                    Lembaga Akreditasi
                                </Label>
                                <Input
                                    id="acc-issuer"
                                    value={formState.issuer}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            issuer: e.target.value,
                                        }))
                                    }
                                    placeholder="LAMSAMA / LAM INFOKOM"
                                />
                                <InputError message={errors.issuer} />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="acc-decree">Nomor SK</Label>
                                <Input
                                    id="acc-decree"
                                    value={formState.decree_number}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            decree_number: e.target.value,
                                        }))
                                    }
                                />
                                <InputError message={errors.decree_number} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="acc-valid">
                                    Berlaku Hingga
                                </Label>
                                <Input
                                    id="acc-valid"
                                    value={formState.valid_until}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            valid_until: e.target.value,
                                        }))
                                    }
                                    required
                                    placeholder="29 April 2031"
                                />
                                <InputError message={errors.valid_until} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label>Berkas Sertifikat</Label>
                            <AssetSourceSwitch
                                mode={sourceMode}
                                onChange={(nextMode) => {
                                    setSourceMode(nextMode);
                                    if (nextMode === 'url') {
                                        setFormState((prev) => ({
                                            ...prev,
                                            certificate_file: null,
                                        }));
                                    }
                                }}
                                uploadLabel="Unggah Sertifikat"
                                urlLabel="Tautan Drive / URL"
                            />
                            {sourceMode === 'upload' ? (
                                <div className="grid gap-1.5">
                                    <Input
                                        id="acc-file"
                                        type="file"
                                        accept=".pdf,image/jpeg,image/png,image/webp"
                                        onChange={(e) =>
                                            setFormState((prev) => ({
                                                ...prev,
                                                certificate_file:
                                                    e.target.files?.[0] ?? null,
                                            }))
                                        }
                                    />
                                    <InputError
                                        message={errors.certificate_file}
                                    />
                                    <CurrentFileInfo
                                        fileUrl={
                                            initialAssetSourceMode(
                                                editing?.certificateUrl,
                                            ) === 'upload'
                                                ? editing?.certificateUrl
                                                : null
                                        }
                                        pendingFile={formState.certificate_file}
                                        label="Sertifikat tersimpan"
                                    />
                                </div>
                            ) : (
                                <div className="grid gap-1.5">
                                    <Input
                                        id="acc-url"
                                        type="url"
                                        value={formState.certificate_url}
                                        onChange={(e) =>
                                            setFormState((prev) => ({
                                                ...prev,
                                                certificate_url: e.target.value,
                                            }))
                                        }
                                        placeholder="https://drive.google.com/..."
                                    />
                                    <InputError
                                        message={errors.certificate_url}
                                    />
                                </div>
                            )}
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setEditing(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                Simpan Perubahan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

AccreditationsCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Akreditasi', href: '/cms/akreditasi' },
    ],
};
