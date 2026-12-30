import {
    announcements as dummyAnnouncements,
    latestPosts as dummyLatestPosts,
    scholarships as dummyScholarships,
    upcomingEvents as dummyUpcomingEvents,
} from '@/data/dummy';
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

const postSummaryEn: Record<number, { title: string; excerpt: string }> = {
    9: {
        title: 'Faculty of Science and Technology Inaugurates Smart Integrated Research Center for Digital Innovation',
        excerpt:
            'A state-of-the-art integrated research center officially operates to accelerate multidisciplinary collaboration, high-performance computing, and applied science research.',
    },
    1: {
        title: 'Faculty Students Win 1st Place in National Innovation Competition 2026',
        excerpt:
            'A four-student team outperformed 120 teams nationwide with an IoT-based water quality monitoring system prototype.',
    },
    2: {
        title: 'Public Lecture with Digital Industry Practitioners',
        excerpt:
            'Hundreds of students attended a public lecture on career trends in the artificial intelligence era.',
    },
    3: {
        title: 'Faculty Establishes Partnerships with Three Partner Universities',
        excerpt:
            'Memorandum of Understanding signing covers student exchange programs and joint research initiatives.',
    },
    4: {
        title: 'Community Service in Partner Village Continues',
        excerpt:
            'Lecturers and students provide digital literacy training for village MSME entrepreneurs.',
    },
};

function matchesDummyTitle(
    list: readonly { id: number; title: string }[],
    id: number,
    title: string,
): boolean {
    return list.some((item) => item.id === id && item.title === title);
}

export function hasStaticPostSummaryTranslation(post: PostSummary): boolean {
    return Boolean(
        post.titleEn ||
            (postSummaryEn[post.id] &&
                matchesDummyTitle(dummyLatestPosts, post.id, post.title)),
    );
}

export function localizePostSummary(
    post: PostSummary,
    lang: Language,
): PostSummary {
    if (lang !== 'en') return post;
    const tr = matchesDummyTitle(dummyLatestPosts, post.id, post.title)
        ? postSummaryEn[post.id]
        : undefined;
    return {
        ...post,
        title: post.titleEn || tr?.title || post.title,
        excerpt: post.excerptEn || tr?.excerpt || post.excerpt,
    };
}

const announcementSummaryEn: Record<number, string> = {
    1: 'Extension of Even Semester Course Registration (KRS) Deadline',
    2: 'Opening of Merit Scholarship Registration for 2027',
    3: 'Odd Semester Final Examination Schedule 2026/2027',
    4: 'Laboratory Assistant Recruitment',
};

export function hasStaticAnnouncementSummaryTranslation(
    item: AnnouncementSummary,
): boolean {
    return Boolean(
        item.titleEn ||
            (announcementSummaryEn[item.id] &&
                matchesDummyTitle(dummyAnnouncements, item.id, item.title)),
    );
}

export function localizeAnnouncementSummary(
    item: AnnouncementSummary,
    lang: Language,
): AnnouncementSummary {
    if (lang !== 'en') return item;
    const tr = matchesDummyTitle(dummyAnnouncements, item.id, item.title)
        ? announcementSummaryEn[item.id]
        : undefined;
    return {
        ...item,
        title: item.titleEn || tr || item.title,
    };
}

const eventSummaryEn: Record<number, { title: string; venue?: string }> = {
    1: {
        title: 'National Seminar on Technology & Society',
        venue: 'Main Hall 3rd Floor',
    },
    2: {
        title: 'Scientific Article Writing Workshop',
        venue: 'Zoom Meeting',
    },
    3: {
        title: 'December 2026 Graduation Ceremony (Yudisium)',
        venue: 'Multipurpose Hall',
    },
};

export function hasStaticEventSummaryTranslation(event: EventSummary): boolean {
    return Boolean(
        event.titleEn ||
            (eventSummaryEn[event.id] &&
                matchesDummyTitle(dummyUpcomingEvents, event.id, event.title)),
    );
}

export function localizeEventSummary(
    event: EventSummary,
    lang: Language,
): EventSummary {
    if (lang !== 'en') return event;
    const tr = matchesDummyTitle(dummyUpcomingEvents, event.id, event.title)
        ? eventSummaryEn[event.id]
        : undefined;
    return {
        ...event,
        title: event.titleEn || tr?.title || event.title,
        venue: event.venueEn ?? tr?.venue ?? event.venue,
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

const scholarshipEn: Record<
    number,
    { title: string; provider?: string; shortDescription: string }
> = {
    1: {
        title: 'KIP Kuliah Merdeka Scholarship 2026',
        shortDescription:
            'Full tuition fee (UKT) coverage and semester living allowances for high-achieving new students from underprivileged families.',
    },
    2: {
        title: 'Bank Indonesia Scholarship (GenBI) 2026',
        shortDescription:
            'Scholarship and leadership development program for high-achieving active undergraduate FST students to join the Generasi Baru Indonesia community.',
    },
    3: {
        title: 'Cendekia BAZNAS Scholarship (BCB)',
        shortDescription:
            'Tuition subsidy and personal development mentoring for 5th-semester active students across science and technology programs committed to research and community service.',
    },
    4: {
        title: 'Academic Achievement & Tahfidz Scholarship UIN SMH Banten',
        shortDescription:
            "Up to 100% tuition fee waiver for FST students who win national science/technology competitions or memorize at least 10 juz of the Qur'an.",
    },
    5: {
        title: 'Industry Partner Research & Science-Tech Innovation Scholarship',
        provider: 'Banten Industry Partner Consortium',
        shortDescription:
            'Final-year thesis funding and tuition assistance for senior students conducting research in renewable energy, biotechnology, materials, or AI.',
    },
};

export function hasStaticScholarshipTranslation(
    item: ScholarshipSummary,
): boolean {
    return Boolean(
        item.titleEn ||
            (scholarshipEn[item.id] &&
                matchesDummyTitle(dummyScholarships, item.id, item.title)),
    );
}

export function localizeScholarship(
    item: ScholarshipSummary,
    lang: Language,
): ScholarshipSummary {
    if (lang !== 'en') return item;
    const tr = matchesDummyTitle(dummyScholarships, item.id, item.title)
        ? scholarshipEn[item.id]
        : undefined;
    return {
        ...item,
        title: item.titleEn || tr?.title || item.title,
        provider: item.providerEn ?? tr?.provider ?? item.provider,
        shortDescription:
            item.shortDescriptionEn ||
            tr?.shortDescription ||
            item.shortDescription,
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

const sekilasFstEn: SekilasFstContent = {
    historyTitle:
        'History of the Faculty of Science and Technology, UIN Sultan Maulana Hasanuddin Banten',
    historyParagraphs: [
        'The establishment of the Faculty of Science began with Presidential Regulation Number 39 of 2017 concerning UIN Sultan Maulana Hasanuddin Banten, which mandated an expansion of academic disciplines—no longer limited to Islamic and social sciences, but also carrying the responsibility to develop general sciences. This mandate was later formalized through Minister of Religious Affairs Regulation Number 39 of 2019 on organizational structure and governance changes at UIN Sultan Maulana Hasanuddin Banten, marking the official founding of the Faculty of Science.',
        'Well before the faculty was formally established, its foundation began when the Physics and Biology Study Programs obtained operational permits on December 27, 2018 under Decree of the Minister of Research, Technology, and Higher Education No. 1177/KPT/I/2018, and immediately opened new student admissions for the 2019–2020 academic year under the Faculty of Tarbiyah and Teacher Training. The inaugural leadership of the Faculty of Science was officially appointed through Rector Decree No. 169/Un.17/B.III.2/KP.07.6/02/2020 dated February 5, 2020 with Dr. Hidayatullah, M.Pd. as Dean, accompanied by Dr. Asep Saefurrohman, M.Si. as Vice Dean for Academic and Student Affairs and Dr. Hj. Fitri Hilmiyati, M.Ed. as Vice Dean for General Administration, Planning, and Finance.',
        'Entering the 2021–2025 period, leadership transitioned under Rector Decree of UIN Sultan Maulana Hasanuddin Banten No. 874/Un.17/BA.III.2/KP.07.6/08/2021. During this term, the Faculty of Science was led by Dr. Asep Saefurohman, M.Si. as Dean together with Dr. Eko Wahyu Wibowo, M.M. as Vice Dean for Academic and Student Affairs and Dr. Shobri, S.Kom., M.M. as Vice Dean for General Administration, Planning, and Finance.',
        'A major expansion milestone occurred in 2023 when the Faculty of Science obtained operational permits for three new study programs simultaneously: Informatics, Mathematics, and Chemistry. Their addition brought the total number of study programs under the Faculty of Science to five programs continuously advancing toward excellent accreditation.',
        'Following the Rector transition in 2025, the leadership of the Faculty of Science was renewed through Rector Decree of UIN Sultan Maulana Hasanuddin Banten No. 383/Un.17/BA.III.2/KP.07.6/8/2025. The faculty is now led once again by Prof. Dr. Hidayatullah, M.Pd. as Dean, alongside Dr. Eko Wahyu Wibowo, M.M. as Vice Dean for Academic and Student Affairs and Dr. Aan Anshori, M.Kom. as Vice Dean for General Administration, Planning, and Finance.',
    ],
    timeline: [
        {
            year: '2017',
            title: 'Mandate to expand scientific disciplines at UIN SMH Banten (Presidential Reg. No. 39/2017)',
        },
        {
            year: '2018',
            title: 'Operational permits for Physics & Biology Study Programs (December 27, 2018)',
        },
        {
            year: '2019',
            title: 'Establishment of Faculty of Science (PMA No. 39/2019) & inaugural admissions',
        },
        {
            year: '2020',
            title: 'Inauguration of first Faculty of Science leadership (February 5, 2020)',
        },
        {
            year: '2021',
            title: 'Leadership term 2021–2025 (Rector Decree No. 874/2021)',
        },
        {
            year: '2023',
            title: 'Addition of 3 new programs: Informatics, Mathematics & Chemistry',
        },
        {
            year: '2025',
            title: 'Faculty leadership renewal (Rector Decree No. 383/2025)',
        },
    ],
    vision: 'To Become an Excellent and Character-Driven Faculty of Science and Technology in Advancing Science and Technology Disciplines.',
    missions: [
        'Conducting academic and non-academic education professionally.',
        'Conducting innovative and integrative research in science and technology.',
        'Delivering community service in science and technology aligned with Islamic values and civilization.',
        'Building productive and sustainable partnerships.',
        'Implementing good and accountable university governance.',
    ],
    objectives: [
        'Producing excellent graduates in science and technology integrated with Islamic values, quality, and global insight.',
        'Carrying out innovative and integrative research in science and technology integrated with Islamic values and quality.',
        'Executing community service through science and technology transformation integrated with Islamic values.',
        'Realizing productive and sustainable cooperation with domestic and international institutions in implementing the Three Pillars of Higher Education.',
        'Realizing good university governance.',
    ],
    strategicTargets: [
        'Graduates who are competitive and resilient in the fields of science and technology.',
        'National accreditation with excellent status, as well as preparation for international accreditation.',
        'Global/international quality education: strengthening the academic atmosphere to produce competitive, character-driven, dignified, pioneering graduates with integrity.',
        'Research and community service strengthening the Faculty of Science at UIN SMH Banten in supporting UIN SMH Banten to excel in globally oriented scientific integration.',
        'Industry collaboration: enhancing the pioneering role of the Faculty of Science at UIN SMH Banten in making its best contribution to the nation and state.',
        'Islamic and modern/innovative management in educational governance through Kampus Merdeka.',
        'Improving the effectiveness of organizational systems and operations and institutional service capacity.',
        'Productive resources: enhancing human resource productivity capable of contributing nationally and internationally, strengthening facilities and infrastructure, and expanding funding sources and capacity.',
    ],
};

export function localizeSekilasFst(
    content: SekilasFstContent,
    lang: Language,
): SekilasFstContent {
    return lang === 'en' ? sekilasFstEn : content;
}

const alumniMessageEn: Record<number, string> = {
    1: 'Studying in Informatics at FST UIN Banten gave me a strong foundation in software engineering as well as professional ethics. Collaborative project assignments and lecturer mentoring prepared me to jump straight into the tech industry.',
    2: 'Field practicums and conservation research in Biology at FST were truly memorable. Lecturers were always open to discussions and guided students all the way to publishing their thesis research.',
    3: 'The academic environment in Physics at FST encouraged us to think critically and experimentally. Instrumentation facilities and advisor support helped me complete my renewable energy research on time.',
    4: 'Studying Mathematics trained problem-solving logic that is invaluable in the workplace, especially in data analysis and actuarial science. The close-knit atmosphere at FST made my studies warm and supportive.',
    5: 'Analytical chemistry practicums and natural product research at FST sharpened both my precision and independence in the laboratory. The Islamic values integrated into coursework remain a personal character guide I always carry.',
    6: 'Through research communities and student innovation competitions at FST, I learned to work in multidisciplinary teams. This campus provides broad space for students to innovate and hone leadership skills.',
    7: 'During my Biology studies, I not only learned theory in class but also took part directly in food biotechnology community service. Those experiences shaped my social awareness.',
    8: 'Courses in geophysics and disaster mitigation in the Physics program broadened my perspective on how science serves the Banten community. Intensive mentoring from lecturers greatly helped prepare my career.',
    9: 'Statistics and computational modeling courses in Mathematics at FST are highly relevant to current industry needs. Thank you to all lecturers and staff who always supported our studies.',
    10: 'Biochemistry research and halal analysis studies were the most valuable experiences during my time in Chemistry at FST. May FST UIN SMH Banten continue producing excellent, professional, and principled graduates.',
    11: 'An Informatics curriculum adaptive to artificial intelligence and cybersecurity made me confident facing job recruitment. Campus support for product-oriented final projects was remarkable.',
    12: 'Four years at FST taught the balance between scientific rigor and noble character. Camaraderie with student association peers and lab assistants became unforgettable memories.',
    13: 'Becoming a lab assistant in Physics at FST trained my scientific communication and time management skills. The electronics and sensor knowledge I studied is directly applicable in my workplace today.',
    14: 'Classroom discussions in Mathematics felt lively and sparked curiosity. I am proud to be part of the Faculty of Science and Technology family at UIN Sultan Maulana Hasanuddin Banten.',
    15: 'Laboratory standards discipline and scientific writing culture instilled in Chemistry became my main foundation for pursuing graduate studies. May FST continue to thrive and excel globally.',
};

export function localizeAlumniTestimonial(
    item: AlumniTestimonial,
    lang: Language,
): AlumniTestimonial {
    if (lang !== 'en') return item;
    return {
        ...item,
        message: alumniMessageEn[item.id] ?? item.message,
    };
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
