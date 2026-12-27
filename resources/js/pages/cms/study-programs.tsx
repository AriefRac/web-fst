import { Head, router } from '@inertiajs/react';
import { ExternalLink, Pencil } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getStudyProgramCoverImage } from '@/data/prodi-illustrations';
import { dashboard } from '@/routes';
import type { FormEvent } from 'react';

type CmsStudyProgram = {
    id: number;
    name: string;
    slug: string;
    degree: string;
    accreditation: string;
    description: string;
    coverImage: string;
    logo: string;
    href: string;
    sortOrder: number;
    isActive: boolean;
};

const textareaClass =
    'flex min-h-[96px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

export default function StudyProgramsCmsPage({
    programs,
    isSuperAdmin,
}: {
    programs: CmsStudyProgram[];
    isSuperAdmin: boolean;
}) {
    const [editing, setEditing] = useState<CmsStudyProgram | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [formState, setFormState] = useState({
        name: '',
        degree: 'S1',
        accreditation: '',
        description: '',
        href: '',
        cover_image: '',
        cover_file: null as File | null,
        is_active: true,
    });

    const openEdit = (program: CmsStudyProgram) => {
        setEditing(program);
        setErrors({});
        setFormState({
            name: program.name,
            degree: program.degree,
            accreditation: program.accreditation,
            description: program.description,
            href: program.href,
            cover_image: program.coverImage,
            cover_file: null,
            is_active: program.isActive,
        });
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();
        if (!editing) return;
        setSubmitting(true);
        setErrors({});

        const data = new FormData();
        data.append('_method', 'put');
        data.append('description', formState.description);
        data.append('href', formState.href);

        if (formState.cover_file) {
            data.append('cover_file', formState.cover_file);
        } else {
            data.append('cover_image', formState.cover_image.trim());
        }

        if (isSuperAdmin) {
            data.append('name', formState.name);
            data.append('degree', formState.degree);
            data.append('accreditation', formState.accreditation);
            data.append('is_active', formState.is_active ? '1' : '0');
        }

        router.post(`/program-studi/${editing.id}`, data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => setErrors(err),
            onSuccess: () => setEditing(null),
            onFinish: () => setSubmitting(false),
        });
    };

    return (
        <>
            <Head title="Program Studi" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[26px]">
                        {isSuperAdmin ? 'Program Studi' : 'Kartu Program Studi'}
                    </h1>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {isSuperAdmin
                            ? 'Kelola kartu program studi, gambar sampul, dan tautan website prodi'
                            : 'Perbarui keterangan singkat, gambar sampul, dan tautan website program studi Anda'}
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {programs.map((program) => (
                        <article
                            key={program.id}
                            className="cms-surface flex flex-col overflow-hidden rounded-xl"
                        >
                            <div className="relative aspect-[16/9] bg-muted">
                                <img
                                    src={getStudyProgramCoverImage(
                                        program.coverImage || undefined,
                                        program.slug,
                                    )}
                                    alt={program.name}
                                    className="size-full object-cover"
                                />
                                <div className="absolute top-3 left-3 flex gap-1.5">
                                    <Badge className="bg-surface-purple text-white">
                                        {program.degree}
                                    </Badge>
                                    {program.accreditation && (
                                        <Badge
                                            variant="secondary"
                                            className="bg-white/95 text-neutral-900"
                                        >
                                            {program.accreditation}
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-1 flex-col gap-3 p-4">
                                <div>
                                    <h2 className="text-lg font-bold leading-snug text-foreground">
                                        {program.name}
                                    </h2>
                                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                        {program.description ||
                                            'Belum ada keterangan singkat.'}
                                    </p>
                                </div>

                                <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
                                    <a
                                        href={program.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-w-0 items-center gap-1 truncate text-xs font-medium text-primary hover:underline"
                                    >
                                        <span className="truncate">
                                            Website Prodi
                                        </span>
                                        <ExternalLink className="size-3 shrink-0" />
                                    </a>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="shrink-0 gap-1.5"
                                        onClick={() => openEdit(program)}
                                    >
                                        <Pencil className="size-3.5" />
                                        Ubah
                                    </Button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>

            <Dialog
                open={editing !== null}
                onOpenChange={(open) => !open && setEditing(null)}
            >
                <DialogContent className="cms-surface max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Ubah {editing?.name}</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4">
                        {isSuperAdmin && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="sp-name">
                                        Nama Program Studi
                                    </Label>
                                    <Input
                                        id="sp-name"
                                        value={formState.name}
                                        onChange={(e) =>
                                            setFormState((prev) => ({
                                                ...prev,
                                                name: e.target.value,
                                            }))
                                        }
                                        required
                                    />
                                    <InputError message={errors.name} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="sp-acc">Akreditasi</Label>
                                    <Input
                                        id="sp-acc"
                                        value={formState.accreditation}
                                        onChange={(e) =>
                                            setFormState((prev) => ({
                                                ...prev,
                                                accreditation: e.target.value,
                                            }))
                                        }
                                    />
                                    <InputError
                                        message={errors.accreditation}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="grid gap-1.5">
                            <Label htmlFor="sp-desc">Keterangan Singkat</Label>
                            <textarea
                                id="sp-desc"
                                value={formState.description}
                                onChange={(e) =>
                                    setFormState((prev) => ({
                                        ...prev,
                                        description: e.target.value,
                                    }))
                                }
                                className={textareaClass}
                            />
                            <InputError message={errors.description} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="sp-href">
                                Tautan Website Prodi
                            </Label>
                            <Input
                                id="sp-href"
                                type="url"
                                value={formState.href}
                                onChange={(e) =>
                                    setFormState((prev) => ({
                                        ...prev,
                                        href: e.target.value,
                                    }))
                                }
                                required
                                placeholder="https://..."
                            />
                            <InputError message={errors.href} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="sp-cover-file">
                                    Unggah Gambar Sampul
                                </Label>
                                <Input
                                    id="sp-cover-file"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            cover_file:
                                                e.target.files?.[0] ?? null,
                                        }))
                                    }
                                />
                                <InputError message={errors.cover_file} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="sp-cover-url">
                                    Atau Tautan Gambar
                                </Label>
                                <Input
                                    id="sp-cover-url"
                                    value={formState.cover_image}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            cover_image: e.target.value,
                                        }))
                                    }
                                    placeholder="Kosongkan untuk ilustrasi bawaan"
                                />
                                <InputError message={errors.cover_image} />
                            </div>
                        </div>

                        {isSuperAdmin && (
                            <div className="flex items-center gap-2.5">
                                <Checkbox
                                    id="sp-active"
                                    checked={formState.is_active}
                                    onCheckedChange={(checked) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            is_active: checked === true,
                                        }))
                                    }
                                />
                                <Label
                                    htmlFor="sp-active"
                                    className="font-normal"
                                >
                                    Tampilkan di halaman publik
                                </Label>
                            </div>
                        )}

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

StudyProgramsCmsPage.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Program Studi', href: '/cms/program-studi' },
    ],
};
