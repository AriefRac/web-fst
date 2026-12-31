export type DocumentItem = {
    id: number;
    title: string;
    titleEn?: string | null;
    category: string;
    fileType: 'PDF' | 'DOCX' | 'XLSX' | 'LINK';
    fileSize: string;
    downloadCount: number;
    updatedAt: string;
    description: string;
    descriptionEn?: string | null;
    downloadUrl: string;
    hasFile?: boolean;
    isExternal?: boolean;
};

export const allDocuments: DocumentItem[] = [];

export const documentCategoriesList = [
    'Semua',
    'Formulir',
    'Panduan & Pedoman',
    'SK & Peraturan',
    'Akreditasi',
] as const;
