const DEFAULT_3D_ILLUSTRATIONS: Record<string, string> = {
    matematika: '/images/prodi/defaults/matematika-3d.webp',
    kimia: '/images/prodi/defaults/kimia-3d.webp',
    biologi: '/images/prodi/defaults/biologi-3d.webp',
    fisika: '/images/prodi/defaults/fisika-3d.webp',
    informatika: '/images/prodi/defaults/informatika-3d.webp',
};

/**
 * Mengembalikan URL gambar cover program studi, atau ilustrasi 3D default jika belum memiliki foto.
 */
export function getStudyProgramCoverImage(
    coverImage?: string | null,
    slug?: string | null,
): string {
    if (coverImage && coverImage.trim() !== '') {
        return coverImage;
    }

    const normalizedSlug = (slug ?? '').trim().toLowerCase();

    return (
        DEFAULT_3D_ILLUSTRATIONS[normalizedSlug] ??
        '/images/prodi/defaults/default-3d.webp'
    );
}
