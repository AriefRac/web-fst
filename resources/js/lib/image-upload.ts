/**
 * Mengonversi berkas gambar (PNG, JPG, JPEG, GIF, BMP, dll.) menjadi WebP
 * di sisi browser dengan resize proporsional sebelum diunggah ke CMS.
 * Server tetap melakukan validasi MIME, dimensi, dan re-encode ulang (defense-in-depth).
 */
export async function convertImageToWebp(
    file: File | null,
    maxWidth = 1600,
    quality = 0.82,
): Promise<File | null> {
    if (!file) {
        return null;
    }

    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
        return file;
    }

    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';

    try {
        const { width, height, draw } = await loadDrawableImage(file);
        if (width <= 0 || height <= 0) {
            return file;
        }

        // Jika sudah WebP dan ukurannya sudah kecil & dimensi <= maxWidth, langsung pakai
        if (
            file.type === 'image/webp' &&
            width <= maxWidth &&
            file.size <= 350 * 1024
        ) {
            return file;
        }

        const scale = width > maxWidth ? maxWidth / width : 1;
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return file;
        }

        draw(ctx, targetW, targetH);

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob((result) => resolve(result), 'image/webp', quality),
        );

        if (!blob || blob.type !== 'image/webp' || blob.size === 0) {
            return file;
        }

        return new File([blob], `${baseName}.webp`, {
            type: 'image/webp',
            lastModified: Date.now(),
        });
    } catch {
        return file;
    }
}

async function loadDrawableImage(file: File): Promise<{
    width: number;
    height: number;
    draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}> {
    if (typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(file);
        return {
            width: bitmap.width,
            height: bitmap.height,
            draw: (ctx, w, h) => {
                ctx.drawImage(bitmap, 0, 0, w, h);
                bitmap.close();
            },
        };
    }

    const url = URL.createObjectURL(file);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error('Failed to decode image'));
            el.src = url;
        });

        return {
            width: img.naturalWidth,
            height: img.naturalHeight,
            draw: (ctx, w, h) => {
                ctx.drawImage(img, 0, 0, w, h);
            },
        };
    } finally {
        URL.revokeObjectURL(url);
    }
}
