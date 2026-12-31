import type { Language } from '@/hooks/use-language';
import {
    translateAccreditation,
    translateFunctionalPosition,
    translateIndonesianDateLabel,
    translateProdiRole,
    translateStudyProgram,
} from '@/i18n/core';
import type {
    AlumniTestimonial,
    AnnouncementSummary,
    Banner,
    EventSummary,
    LecturerSummary,
    OrgDivision,
    OrgPositionSlot,
    PostSummary,
    ProgramAccreditation,
    ScholarshipStatus,
    ScholarshipSummary,
    SekilasFstContent,
    StudyProgramSummary,
} from '@/types/content';

const bannerEn: Record<number, Partial<Banner>> = {
    1: {
        title: 'Excellent Science, Innovative Technology, Islamic Character',
        subtitle:
            'Shaping globally minded graduates through innovative research, Islamic community service, strategic partnerships, and good governance.',
        ctaLabel: 'Explore Study Programs',
    },
    2: {
        title: 'All Study Programs Nationally Accredited',
        subtitle:
            'Five undergraduate programs are officially nationally accredited with an ongoing commitment to quality improvement.',
        ctaLabel: 'View Accreditation',
    },
    3: {
        title: 'National Seminar on Technology & Society',
        subtitle: 'December 5, 2026 · Main Hall 3rd Floor · Open to the public',
        ctaLabel: 'View Events',
    },
};

export function localizeBanner(banner: Banner, lang: Language): Banner {
    if (lang !== 'en') return banner;
    const override = bannerEn[banner.id];
    return {
        ...banner,
        title: banner.titleEn || override?.title || banner.title,
        subtitle: banner.subtitleEn ?? override?.subtitle ?? banner.subtitle,
        ctaLabel: banner.ctaLabelEn ?? override?.ctaLabel ?? banner.ctaLabel,
    };
}

export function hasStaticPostSummaryTranslation(post: PostSummary): boolean {
    return Boolean(post.titleEn && post.excerptEn);
}

export function localizePostSummary(
    post: PostSummary,
    lang: Language,
): PostSummary {
    if (lang !== 'en') return post;
    return {
        ...post,
        title: post.titleEn || post.title,
        excerpt: post.excerptEn || post.excerpt,
    };
}

export function hasStaticAnnouncementSummaryTranslation(
    item: AnnouncementSummary,
): boolean {
    return Boolean(item.titleEn);
}

export function localizeAnnouncementSummary(
    item: AnnouncementSummary,
    lang: Language,
): AnnouncementSummary {
    if (lang !== 'en') return item;
    return {
        ...item,
        title: item.titleEn || item.title,
    };
}

export function hasStaticEventSummaryTranslation(event: EventSummary): boolean {
    return Boolean(event.titleEn);
}

export function localizeEventSummary(
    event: EventSummary,
    lang: Language,
): EventSummary {
    if (lang !== 'en') return event;
    return {
        ...event,
        title: event.titleEn || event.title,
        venue: event.venueEn ?? event.venue,
    };
}

const programDescEn: Record<string, string> = {
    matematika:
        'Developing foundations in pure mathematics, computing, statistics, and analytical modeling to solve scientific and industrial problems.',
    kimia: 'Studying the structure of matter, compound synthesis, analytical chemistry, and applied laboratory research with environmental and halal insights.',
    biologi:
        'Exploring biodiversity, biotechnology, ecology, and natural resource conservation through field and laboratory research.',
    fisika: 'Advancing theoretical physics, materials science, instrumentation, and renewable energy for physics-based technological innovation.',
    informatika:
        'Educating professionals in software engineering, artificial intelligence, information systems, and cybersecurity for modern technology solutions.',
};

export function localizeStudyProgram(
    program: StudyProgramSummary,
    lang: Language,
): StudyProgramSummary {
    if (lang !== 'en') return program;
    return {
        ...program,
        name: translateStudyProgram(program.name, lang),
        accreditation: translateAccreditation(program.accreditation, lang),
        description: programDescEn[program.slug] ?? program.description,
    };
}

export function localizeAccreditation(
    item: ProgramAccreditation,
    lang: Language,
): ProgramAccreditation {
    if (lang !== 'en') return item;
    return {
        ...item,
        studyProgram: translateStudyProgram(item.studyProgram, lang),
        accreditation: translateAccreditation(item.accreditation, lang),
        validUntil: translateIndonesianDateLabel(item.validUntil, lang),
    };
}

export function hasStaticScholarshipTranslation(
    item: ScholarshipSummary,
): boolean {
    return Boolean(item.titleEn && item.shortDescriptionEn);
}

export function localizeScholarship(
    item: ScholarshipSummary,
    lang: Language,
): ScholarshipSummary {
    if (lang !== 'en') return item;
    return {
        ...item,
        title: item.titleEn || item.title,
        provider: item.providerEn ?? item.provider,
        shortDescription: item.shortDescriptionEn || item.shortDescription,
    };
}

export function translateScholarshipStatus(
    status: ScholarshipStatus,
    lang: Language,
): string {
    if (lang !== 'en') return status;
    if (status === 'Dibuka') return 'Open';
    if (status === 'Segera Dibuka') return 'Opening Soon';
    return 'Closed';
}

export function localizeSekilasFst(
    content: SekilasFstContent,
    _lang: Language,
): SekilasFstContent {
    return content;
}

export function localizeAlumniTestimonial(
    item: AlumniTestimonial,
    _lang: Language,
): AlumniTestimonial {
    return item;
}

const orgDivisionEn: Record<string, { name: string; taskDescription: string }> =
    {
        dekanat: {
            name: 'Faculty Leadership',
            taskDescription:
                'Leads the implementation of education, research, community service, institutional governance, and faculty administration and finance.',
        },
        'program-studi': {
            name: 'Study Program Management',
            taskDescription:
                'Plans, executes, and evaluates learning processes and academic development in each study program.',
        },
        laboratorium: {
            name: 'Laboratories & Supporting Units',
            taskDescription:
                'Manages practicum and research laboratory facilities, academic quality assurance, and learning resource development.',
        },
        'tata-usaha': {
            name: 'Administration & Services Subdivision',
            taskDescription:
                'Delivers general administration, human resources, finance, planning, public relations, and faculty information systems.',
        },
        'jabatan-fungsional': {
            name: 'Functional Faculty Groups',
            taskDescription:
                'Executes the Three Pillars of Higher Education—teaching, research, and community service—across all five study programs at FST.',
        },
    };

export function localizeOrgDivision(
    division: OrgDivision,
    lang: Language,
): OrgDivision {
    if (lang !== 'en') return division;
    const tr = orgDivisionEn[division.code];
    return tr
        ? { ...division, name: tr.name, taskDescription: tr.taskDescription }
        : division;
}

const orgSlotTitleEn: Record<
    string,
    {
        title: string;
        shortTitle?: string;
        unitDetail?: string;
        holderName?: string;
    }
> = {
    dekan: {
        title: 'Dean',
        unitDetail: 'Faculty of Science and Technology',
    },
    'wd-1': {
        title: 'Vice Dean for Academic, Institutional & Student Affairs',
        shortTitle: 'Vice Dean I',
        unitDetail: 'Academic, Institutional & Student Affairs',
    },
    'wd-2': {
        title: 'Vice Dean for General Administration, Planning & Finance',
        shortTitle: 'Vice Dean II',
        unitDetail: 'General Administration, Planning & Finance',
    },
    'kaprodi-fisika': { title: 'Head of Physics Study Program' },
    'sekprodi-fisika': { title: 'Secretary of Physics Study Program' },
    'kaprodi-biologi': { title: 'Head of Biology Study Program' },
    'sekprodi-biologi': { title: 'Secretary of Biology Study Program' },
    'kaprodi-informatika': { title: 'Head of Informatics Study Program' },
    'sekprodi-informatika': { title: 'Secretary of Informatics Study Program' },
    'kaprodi-matematika': { title: 'Head of Mathematics Study Program' },
    'sekprodi-matematika': { title: 'Secretary of Mathematics Study Program' },
    'kaprodi-kimia': { title: 'Head of Chemistry Study Program' },
    'sekprodi-kimia': { title: 'Secretary of Chemistry Study Program' },
    'kalab-kendali-mutu': {
        title: 'Head of Academic Support & Quality Assurance Lab',
        unitDetail: 'Academic Support & Quality Assurance',
    },
    'kalab-fisika-komputasi': {
        title: 'Head of Computational Physics Lab',
        unitDetail: 'Computational Physics Laboratory',
    },
    'kalab-biokimia': {
        title: 'Head of Biochemistry Lab',
        unitDetail: 'Biochemistry & Integrated Chemistry Laboratory',
    },
    'kalab-psb-keagamaan': {
        title: 'Head of Learning Resource Center & Religious Guidance Lab',
        unitDetail: 'Learning Resource Center & Religious Guidance',
    },
    'pranata-lab-pendidikan': {
        title: 'Educational Laboratory Officer',
        unitDetail:
            'Functional Technical Officer for Educational Laboratory Management',
    },
    'kasubbag-umum': {
        title: 'Head of General Administration Subdivision',
        unitDetail: 'General & Administrative Affairs Subdivision',
    },
    'tu-layanan-kebijakan': {
        title: 'Policy Technical Analyst',
        unitDetail: 'Planning & Policy Administration',
    },
    'tu-penata-operasional': {
        title: 'Operational Service Coordinator',
        unitDetail: 'Academic Operational Services',
    },
    'tu-pengolah-data': {
        title: 'Data & Information Processor',
        unitDetail: 'Academic & Personnel Data',
    },
    'tu-pranata-humas': {
        title: 'Public Relations Officer',
        unitDetail: 'Public Relations & Publications',
    },
    'tu-pranata-komputer': {
        title: 'Computer Systems Officer',
        unitDetail: 'Information Systems & IT Infrastructure',
    },
    'tu-operator-operasional': {
        title: 'Operational Service Operator',
        unitDetail: 'General Services & Logistics',
    },
    'kjf-fisika': {
        title: 'Functional Faculty Group',
        holderName: 'Physics Lecturer Group',
        unitDetail: 'Functional Educators & Researchers',
    },
    'kjf-biologi': {
        title: 'Functional Faculty Group',
        holderName: 'Biology Lecturer Group',
        unitDetail: 'Functional Educators & Researchers',
    },
    'kjf-informatika': {
        title: 'Functional Faculty Group',
        holderName: 'Informatics Lecturer Group',
        unitDetail: 'Functional Educators & Researchers',
    },
    'kjf-matematika': {
        title: 'Functional Faculty Group',
        holderName: 'Mathematics Lecturer Group',
        unitDetail: 'Functional Educators & Researchers',
    },
    'kjf-kimia': {
        title: 'Functional Faculty Group',
        holderName: 'Chemistry Lecturer Group',
        unitDetail: 'Functional Educators & Researchers',
    },
};

export function localizeOrgPositionSlot(
    slot: OrgPositionSlot,
    lang: Language,
): OrgPositionSlot {
    if (lang !== 'en') return slot;
    const tr = orgSlotTitleEn[slot.slotCode];
    if (!tr) return slot;

    return {
        ...slot,
        title: tr.title,
        shortTitle: tr.shortTitle ?? slot.shortTitle,
        prodiRole: slot.prodiRole
            ? (translateProdiRole(
                  slot.prodiRole,
                  lang,
              ) as OrgPositionSlot['prodiRole'])
            : slot.prodiRole,
        holder: slot.holder
            ? {
                  ...slot.holder,
                  name: tr.holderName ?? slot.holder.name,
                  unitDetail: tr.unitDetail ?? slot.holder.unitDetail,
              }
            : null,
    };
}

const phraseEnMap: Record<string, string> = {
    // Bidang keahlian & pendidikan
    Matematika: 'Mathematics',
    'Matematika Terapan': 'Applied Mathematics',
    'Pemodelan Sistem Dinamis': 'Dynamic System Modeling',
    Optimasi: 'Optimization',
    Statistika: 'Statistics',
    'Statistika Terapan': 'Applied Statistics',
    'Analisis Deret Waktu': 'Time Series Analysis',
    Ekonometrika: 'Econometrics',
    'Aljabar Abstrak': 'Abstract Algebra',
    Kriptografi: 'Cryptography',
    'Teori Graf': 'Graph Theory',
    Aktuaria: 'Actuarial Science',
    'Ilmu Aktuaria & Statistika': 'Actuarial Science & Statistics',
    'Matematika Keuangan': 'Financial Mathematics',
    'Data Mining': 'Data Mining',
    'Manajemen Laboratorium Kimia': 'Chemistry Laboratory Management',
    'Kimia Industri': 'Industrial Chemistry',
    'Kewirausahaan Sains': 'Science Entrepreneurship',
    'Ilmu Manajemen': 'Management Science',
    'Magister Manajemen': 'Master of Management',
    Kimia: 'Chemistry',
    'Kimia Organik': 'Organic Chemistry',
    'Kimia Organik Bahan Alam': 'Natural Product Organic Chemistry',
    Fitokimia: 'Phytochemistry',
    'Sintesis Senyawa Bioaktif': 'Bioactive Compound Synthesis',
    'Kimia Analitik': 'Analytical Chemistry',
    'Kromatografi & Spektroskopi': 'Chromatography & Spectroscopy',
    'Kimia Lingkungan': 'Environmental Chemistry',
    Biokimia: 'Biochemistry',
    Enzimologi: 'Enzymology',
    'Analisis Halal': 'Halal Analysis',
    'Ekologi & Konservasi': 'Ecology & Conservation',
    'Pendidikan Biologi': 'Biology Education',
    'Integrasi Sains & Islam': 'Science & Islam Integration',
    'Ilmu Lingkungan & Biologi': 'Environmental Science & Biology',
    Biologi: 'Biology',
    'Mikrobiologi Terapan': 'Applied Microbiology',
    Mikrobiologi: 'Microbiology',
    'Bioteknologi Pangan': 'Food Biotechnology',
    Fermentasi: 'Fermentation',
    'Zoologi & Biodiversitas': 'Zoology & Biodiversity',
    'Ekologi Pesisir': 'Coastal Ecology',
    'Taksonomi Hewan': 'Animal Taxonomy',
    'Biologi Konservasi': 'Conservation Biology',
    'Botani & Fisiologi Tumbuhan': 'Botany & Plant Physiology',
    'Kultur Jaringan': 'Tissue Culture',
    'Etnobotani Banten': 'Banten Ethnobotany',
    'Biologi Tumbuhan': 'Plant Biology',
    'Fisika Material': 'Materials Physics',
    'Nanomaterial & Semikonduktor': 'Nanomaterials & Semiconductors',
    'Sel Surya': 'Solar Cells',
    'Ilmu Material': 'Materials Science',
    Fisika: 'Physics',
    Geofisika: 'Geophysics',
    'Geofisika Terapan': 'Applied Geophysics',
    'Mitigasi Bencana Geologi': 'Geological Disaster Mitigation',
    'Penginderaan Jauh': 'Remote Sensing',
    'Instrumentasi Fisika': 'Physics Instrumentation',
    'Elektronika & Sensor': 'Electronics & Sensors',
    'Energi Terbarukan': 'Renewable Energy',
    'Teknik Fisika': 'Engineering Physics',
    'Fisika Medis': 'Medical Physics',
    'Optika & Fotonika': 'Optics & Photonics',
    Biofisika: 'Biophysics',
    'Sistem Informasi Manajemen': 'Management Information Systems',
    'Tata Kelola TI': 'IT Governance',
    'Rekayasa Perangkat Lunak': 'Software Engineering',
    'Ilmu Komputer': 'Computer Science',
    'Teknik Informatika': 'Informatics Engineering',
    Informatika: 'Informatics',
    'Arsitektur Enterprise': 'Enterprise Architecture',
    'Transformasi Digital': 'Digital Transformation',
    'Manajemen Proyek TI': 'IT Project Management',
    'Manajemen Pendidikan & Teknologi': 'Educational & Technology Management',
    'Sistem Informasi': 'Information Systems',
    'Kecerdasan Buatan': 'Artificial Intelligence',
    'Jaringan Komputer': 'Computer Networks',
    'Keamanan Siber': 'Cybersecurity',

    // Jabatan & Unit
    'Dekan Fakultas Sains': 'Dean of Faculty of Science',
    'Dekan Fakultas Sains dan Teknologi':
        'Dean of Faculty of Science and Technology',
    'Dekan Fakultas Sains (Periode Perdana)':
        'Dean of Faculty of Science (Inaugural Term)',
    'Wakil Dekan Bidang Akademik dan Kemahasiswaan':
        'Vice Dean for Academic & Student Affairs',
    'Wakil Dekan Bidang Administrasi Umum, Perencanaan & Keuangan':
        'Vice Dean for General Administration, Planning & Finance',
    'Ketua Program Studi Matematika': 'Head of Mathematics Study Program',
    'Sekretaris Program Studi Matematika':
        'Secretary of Mathematics Study Program',
    'Ketua Program Studi Kimia': 'Head of Chemistry Study Program',
    'Ketua Program Studi Biologi': 'Head of Biology Study Program',
    'Sekretaris Program Studi Biologi': 'Secretary of Biology Study Program',
    'Ketua Program Studi Fisika': 'Head of Physics Study Program',
    'Sekretaris Program Studi Fisika': 'Secretary of Physics Study Program',
    'Ketua Program Studi Informatika': 'Head of Informatics Study Program',
    'Sekretaris Program Studi Informatika':
        'Secretary of Informatics Study Program',
    'Koordinator Lab Komputasi & Statistika':
        'Coordinator of Computing & Statistics Lab',
    'Pembina Himpunan Mahasiswa Matematika':
        'Advisor of Mathematics Student Association',
    'Anggota Gugus Kendali Mutu Prodi':
        'Member of Program Quality Control Unit',
    'Ketua Pusat Pengabdian Masyarakat': 'Head of Community Service Center',
    'Tim Penyusun Borang Akreditasi Prodi Kimia':
        'Chemistry Accreditation Task Force',
    'Kepala Laboratorium Kimia Terpadu':
        'Head of Integrated Chemistry Laboratory',
    'Auditor & Peneliti Pendamping Pusat Halal':
        'Halal Center Auditor & Associate Researcher',
    'Koordinator Riset Bioteknologi': 'Coordinator of Biotechnology Research',
    'Kepala Laboratorium Biologi': 'Head of Biology Laboratory',
    'Ketua Senat Akademik Fakultas': 'Chair of Faculty Academic Senate',
    'Koordinator KKN Tematik Kebencanaan':
        'Coordinator of Thematic Disaster KKN Program',
    'Kepala Laboratorium Fisika & Instrumentasi':
        'Head of Physics & Instrumentation Laboratory',
    'Koordinator Pengabdian Masyarakat Prodi Fisika':
        'Coordinator of Physics Community Service',
    'Kepala Pusat Teknologi Informasi dan Pangkalan Data':
        'Head of Information Technology & Database Center',
    'Kepala Laboratorium Komputasi & AI': 'Head of Computing & AI Laboratory',
    'Pembina Komunitas Riset AI Mahasiswa':
        'Advisor of Student AI Research Community',

    // Unit names preserving institutional names
    'Fakultas Sains UIN SMH Banten': 'Faculty of Science, UIN SMH Banten',
    'FST UIN SMH Banten': 'FST, UIN SMH Banten',
    'Prodi Matematika': 'Mathematics Study Program',
    'Prodi Matematika FST': 'Mathematics Study Program, FST',
    'Prodi Biologi': 'Biology Study Program',
    'Prodi Informatika FST': 'Informatics Study Program, FST',
};

function translatePhrase(text: string, lang: Language): string {
    if (lang !== 'en') return text;
    return phraseEnMap[text] ?? text;
}

function translatePeriod(period: string, lang: Language): string {
    if (lang !== 'en') return period;
    return period.replace(/sekarang/gi, 'present');
}

export function localizeLecturer(
    lecturer: LecturerSummary,
    lang: Language,
): LecturerSummary {
    if (lang !== 'en') return lecturer;
    return {
        ...lecturer,
        functionalPosition: translateFunctionalPosition(
            lecturer.functionalPosition,
            lang,
        ),
        expertise: lecturer.expertise.map((skill) =>
            translatePhrase(skill, lang),
        ),
        educationHistory: lecturer.educationHistory.map((edu) => ({
            ...edu,
            field: translatePhrase(edu.field, lang),
        })),
        positionsHeld: lecturer.positionsHeld.map((pos) => ({
            ...pos,
            role: translatePhrase(pos.role, lang),
            unit: translatePhrase(pos.unit, lang),
            period: translatePeriod(pos.period, lang),
        })),
    };
}
