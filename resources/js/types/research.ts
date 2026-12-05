export type ProgramStudiKey =
    | 'matematika'
    | 'fisika'
    | 'kimia'
    | 'biologi'
    | 'informatika';

export type JournalInfo = {
    name: string;
    shortName?: string;
    description: string;
    issnOnline: string;
    issnPrint: string;
    sintaRank: string;
    frequency?: string;
    publisher: string;
    ojsUrl: string;
    cover?: string;
    indexing: string[];
    chiefEditor: string;
};

export type ResearchCluster = {
    id: string;
    title: string;
    description: string;
    topics: string[];
    iconName?: string;
};

export type PublicationItem = {
    id: number;
    title: string;
    authors: string[];
    journalName: string;
    year: number;
    volume?: string;
    issue?: string;
    indexing: string; // 'Scopus Q1' | 'Scopus Q2' | 'SINTA 2' | 'SINTA 3' | dll.
    doi: string;
    doiUrl: string;
    abstract?: string;
    pdfUrl?: string;
};

export type ResearchLab = {
    name: string;
    code: string;
    head: string;
    description: string;
    focusAreas: string[];
};

export type ProgramStudiResearch = {
    key: ProgramStudiKey;
    name: string;
    fullName: string;
    title: string;
    subtitle: string;
    description: string;
    stats: {
        publicationsCount: number;
        sintaCount: number;
        scopusCount: number;
        labCount: number;
    };
    journal: JournalInfo;
    clusters: ResearchCluster[];
    publications: PublicationItem[];
    labs: ResearchLab[];
};
