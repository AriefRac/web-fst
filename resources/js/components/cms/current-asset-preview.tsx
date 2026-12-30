import { ExternalLink, FileText, Link2, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export type AssetSourceMode = 'upload' | 'url';

export function initialAssetSourceMode(value?: string | null): AssetSourceMode {
    if (!value) return 'upload';
    const trimmed = value.trim();
    if (
        trimmed.startsWith('http://') ||
        trimmed.startsWith('https://') ||
        (trimmed.startsWith('/') && !trimmed.startsWith('/storage/'))
    ) {
        return 'url';
    }
    return 'upload';
}

export function AssetSourceSwitch({
    mode,
    onChange,
    uploadLabel = 'Unggah Berkas',
    urlLabel = 'Tautan / URL',
}: {
    mode: AssetSourceMode;
    onChange: (mode: AssetSourceMode) => void;
    uploadLabel?: string;
    urlLabel?: string;
}) {
    return (
        <div className="inline-flex w-fit rounded-lg border border-primary/20 bg-primary-soft/50 p-1">
            <button
                type="button"
                onClick={() => onChange('upload')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    mode === 'upload'
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'text-primary/80 hover:bg-primary-soft hover:text-primary'
                }`}
            >
                <Upload className="size-3.5" />
                {uploadLabel}
            </button>
            <button
                type="button"
                onClick={() => onChange('url')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    mode === 'url'
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'text-primary/80 hover:bg-primary-soft hover:text-primary'
                }`}
            >
                <Link2 className="size-3.5" />
                {urlLabel}
            </button>
        </div>
    );
}

export function CurrentFileInfo({
    fileUrl,
    fileName,
    fileSize,
    pendingFile,
    label = 'Berkas tersimpan',
    removeId,
    removeChecked,
    removeLabel = 'Hapus berkas saat ini',
    onRemoveChange,
}: {
    fileUrl?: string | null;
    fileName?: string | null;
    fileSize?: string | null;
    pendingFile?: File | null;
    label?: string;
    removeId?: string;
    removeChecked?: boolean;
    removeLabel?: string;
    onRemoveChange?: (checked: boolean) => void;
}) {
    if (!fileUrl && !pendingFile) {
        return null;
    }

    const displayName =
        pendingFile?.name ??
        fileName ??
        (fileUrl ? fileUrl.split('/').pop() || 'Berkas' : 'Berkas');

    const sizeText = pendingFile
        ? pendingFile.size >= 1048576
            ? `${(pendingFile.size / 1048576).toFixed(1)} MB`
            : `${Math.max(1, Math.round(pendingFile.size / 1024))} KB`
        : fileSize && fileSize !== '—'
          ? fileSize
          : null;

    return (
        <div className="cms-subpanel mt-1 w-full max-w-full min-w-0 space-y-2 overflow-hidden rounded-lg border border-border px-3 py-2.5 text-xs">
            <div className="flex min-w-0 items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
                    <FileText className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                        <p className="font-semibold text-foreground">
                            {pendingFile ? 'Berkas baru dipilih' : label}
                            {sizeText ? ` · ${sizeText}` : ''}
                        </p>
                        <p className="truncate text-muted-foreground">
                            {displayName}
                        </p>
                    </div>
                </div>
                {!pendingFile && fileUrl && (
                    <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary hover:underline"
                    >
                        Buka
                        <ExternalLink className="size-3" />
                    </a>
                )}
            </div>

            {!pendingFile && fileUrl && removeId && onRemoveChange && (
                <div className="flex items-center gap-2 border-t border-border/70 pt-2">
                    <Checkbox
                        id={removeId}
                        checked={Boolean(removeChecked)}
                        onCheckedChange={(checked) =>
                            onRemoveChange(checked === true)
                        }
                    />
                    <Label
                        htmlFor={removeId}
                        className="text-xs font-normal text-muted-foreground"
                    >
                        {removeLabel}
                    </Label>
                </div>
            )}
        </div>
    );
}

export function CurrentImagePreview({
    imageUrl,
    pendingFile,
    alt = 'Pratinjau gambar',
    label = 'Gambar tersimpan',
    removeId,
    removeChecked,
    removeLabel = 'Hapus gambar saat ini',
    onRemoveChange,
}: {
    imageUrl?: string | null;
    pendingFile?: File | null;
    alt?: string;
    label?: string;
    removeId?: string;
    removeChecked?: boolean;
    removeLabel?: string;
    onRemoveChange?: (checked: boolean) => void;
}) {
    const [objectUrl, setObjectUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!pendingFile) {
            setObjectUrl(null);
            return;
        }
        const url = URL.createObjectURL(pendingFile);
        setObjectUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [pendingFile]);

    const previewSrc = objectUrl || imageUrl;
    if (!previewSrc) {
        return null;
    }

    const displayName =
        pendingFile?.name ?? imageUrl?.split('/').pop() ?? 'Gambar';

    return (
        <div className="cms-subpanel mt-1 w-full max-w-full min-w-0 space-y-2 overflow-hidden rounded-lg border border-border p-2.5 text-xs">
            <div className="flex min-w-0 items-center gap-3">
                <div className="size-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted/40">
                    <img
                        src={previewSrc}
                        alt={alt}
                        className="size-full object-cover object-top"
                    />
                </div>
                <div className="min-w-0 flex-1 overflow-hidden">
                    <p className="font-semibold text-foreground">
                        {pendingFile ? 'Gambar baru dipilih' : label}
                    </p>
                    <p className="truncate text-muted-foreground">
                        {displayName}
                    </p>
                </div>
                {!pendingFile && imageUrl && (
                    <a
                        href={imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary hover:underline"
                    >
                        Lihat
                        <ExternalLink className="size-3" />
                    </a>
                )}
            </div>

            {!pendingFile && imageUrl && removeId && onRemoveChange && (
                <div className="flex items-center gap-2 border-t border-border/70 pt-2">
                    <Checkbox
                        id={removeId}
                        checked={Boolean(removeChecked)}
                        onCheckedChange={(checked) =>
                            onRemoveChange(checked === true)
                        }
                    />
                    <Label
                        htmlFor={removeId}
                        className="text-xs font-normal text-muted-foreground"
                    >
                        {removeLabel}
                    </Label>
                </div>
            )}
        </div>
    );
}
