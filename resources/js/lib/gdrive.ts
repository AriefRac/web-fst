export type ParsedGDriveLink = {
    fileId: string;
    previewUrl: string;
    viewUrl: string;
    downloadUrl: string;
};

/**
 * Mengekstrak ID file dari berbagai format tautan Google Drive / Docs / Sheets / Slides
 * dan menghasilkan URL preview embed, tautan lihat langsung, serta tautan unduh.
 */
export function parseGDriveUrl(rawUrl: string): ParsedGDriveLink | null {
    const url = rawUrl.trim();
    if (!url) {
        return null;
    }

    const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch?.[1]) {
        const fileId = fileMatch[1];
        return {
            fileId,
            previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
            viewUrl: `https://drive.google.com/file/d/${fileId}/view`,
            downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
        };
    }

    const queryMatch = url.match(
        /drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/,
    );
    if (queryMatch?.[1]) {
        const fileId = queryMatch[1];
        return {
            fileId,
            previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
            viewUrl: `https://drive.google.com/file/d/${fileId}/view`,
            downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
        };
    }

    const docsMatch = url.match(
        /docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]+)/,
    );
    if (docsMatch?.[1] && docsMatch[2]) {
        const type = docsMatch[1];
        const fileId = docsMatch[2];
        return {
            fileId,
            previewUrl: `https://docs.google.com/${type}/d/${fileId}/preview`,
            viewUrl: `https://docs.google.com/${type}/d/${fileId}/view`,
            downloadUrl: `https://docs.google.com/${type}/d/${fileId}/export?format=pdf`,
        };
    }

    return null;
}
