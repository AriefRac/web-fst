export type LayananItem = {
    id: string;
    title: string;
    category: 'akademik' | 'alumni' | 'sarana' | 'dosen';
    description: string;
    requirements: string[];
    processTime: string;
    targetUrl?: string;
    ctaLabel: string;
    isExternal?: boolean;
    badge?: string;
};

export type PortalTautanItem = {
    name: string;
    description: string;
    url: string;
    badge: string;
    icon: string;
};

export type AlurLayananItem = {
    step: number;
    title: string;
    desc: string;
};

export type StandarMutuItem = {
    id: string;
    title: string;
    desc: string;
    documentUrl: string | null;
};

export type PilarZonaIntegritasItem = {
    number: string;
    title: string;
    desc: string;
};

export const portalTautan: PortalTautanItem[] = [];
export const daftarLayanan: LayananItem[] = [];
export const alurLayanan: AlurLayananItem[] = [];
export const standarMutu: StandarMutuItem[] = [];
export const pilarZonaIntegritas: PilarZonaIntegritasItem[] = [];
