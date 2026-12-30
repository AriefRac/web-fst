import {
    allAnnouncements as dummyAnnouncements,
    type AnnouncementItem,
} from '@/data/announcements';
import {
    allDocuments as dummyDocuments,
    type DocumentItem,
} from '@/data/documents';
import { allEvents as dummyEvents, type EventItem } from '@/data/events';
import type {
    alurLayanan,
    LayananItem,
    pilarZonaIntegritas,
    portalTautan,
    standarMutu,
} from '@/data/layanan';
import { allPosts as dummyPosts, type PostDetail } from '@/data/news';
import type { Language } from '@/hooks/use-language';

function matchesDummyTitle(
    list: readonly { id: number; title: string }[],
    id: number,
    title: string,
): boolean {
    return list.some((item) => item.id === id && item.title === title);
}

type PostEn = {
    title: string;
    excerpt: string;
    author: string;
    tags: string[];
    content: string;
};

const postsEn: Record<number, PostEn> = {
    9: {
        title: 'Faculty of Science and Technology Inaugurates Smart Integrated Research Center for Digital Innovation',
        excerpt:
            'A state-of-the-art integrated research center officially operates to accelerate multidisciplinary collaboration, high-performance computing, and applied science research.',
        author: 'Faculty Public Relations',
        tags: [
            'Research Center',
            'Innovation',
            'Facilities',
            'AI',
            'Collaboration',
        ],
        content: `
<p>The Faculty of Science and Technology at UIN Sultan Maulana Hasanuddin Banten officially launched a new facility called the <strong>Smart Integrated Research Center (SIRC)</strong> on Thursday, November 26, 2026. The integrated facility was inaugurated directly by university leaders alongside FST leadership and strategic technology industry partners.</p>

<p>This integrated research building is designed as a cross-program collaborative ecosystem supporting cutting-edge research in artificial intelligence, applied science, cloud computing, the Internet of Things (IoT), and modern halal science.</p>

<h2>Cross-Disciplinary Research Integration</h2>
<p>SIRC is equipped with 4 main focus laboratories:</p>
<ul>
<li><strong>Artificial Intelligence &amp; Data Analytics Hub</strong>: High-speed computing facilities for scientific data modeling and local AI model development.</li>
<li><strong>IoT &amp; Smart Sensors Workshop</strong>: Testing and prototyping area for smart hardware in precision agriculture, environmental monitoring, and automation.</li>
<li><strong>Advanced Halal Science &amp; Biotechnology Lab</strong>: Accredited biochemical testing laboratory for halal product research and applied biotechnology.</li>
<li><strong>Collaborative Innovation Space</strong>: Interactive space for lecturer-student collaboration and student technology startup incubation.</li>
</ul>

<blockquote><p>"The inauguration of SIRC marks an important milestone in research transformation at FST. We want to ensure that every piece of research born on this campus does not merely stop at publication, but also delivers concrete solutions for the progress of society and the nation," emphasized the Dean of FST in his remarks.</p></blockquote>

<h2>Industry Partnership Support</h2>
<p>The construction of SIRC is supported by strategic partnerships with national technology industry consortia and higher education research infrastructure grants. Through this facility, undergraduate and postgraduate students gain full access to work on final research projects directly connected to real industry case studies.</p>

<p>With SIRC in place, FST is optimistic about multiplying reputable international publications and downstreaming environmentally friendly, high-impact science and technology innovations.</p>
        `,
    },
    1: {
        title: 'Faculty Students Win 1st Place in National Innovation Competition 2026',
        excerpt:
            'A four-student team outperformed 120 teams nationwide with an IoT-based water quality monitoring system prototype.',
        author: 'Faculty Public Relations',
        tags: ['Achievement', 'IoT', 'Innovation', 'Students'],
        content: `
<p>A student team from the Faculty of Science and Technology won 1st Place in the 2026 National Innovation Competition organized by the Ministry of Education, Culture, Research, and Technology in Jakarta on November 10–13, 2026.</p>

<p>The team, consisting of four Informatics Study Program students, presented an <em>Internet of Things</em> (IoT) water quality monitoring system prototype capable of detecting pH levels, turbidity, and heavy metal content in real time using solar-powered wireless sensors.</p>

<h2>Prototype Advantages</h2>
<p>The system, named <strong>AquaGuard</strong>, is specifically engineered to monitor river conditions in industrial zones. Sensor data is transmitted to the cloud and can be accessed via mobile apps or web dashboards, enabling relevant agencies to take preventive action before pollution spreads.</p>

<blockquote><p>"We wanted to create a real solution for environmental challenges around us. Alhamdulillah, this work gained recognition at the national level," said Team Leader Farid Alamsyah.</p></blockquote>

<h2>A Rigorous Journey</h2>
<p>The team began their research in their 5th semester under the supervision of Dr. Ahmad Fauzi, M.Kom. They passed three strict selection stages before reaching the finals alongside the top 20 teams from universities across Indonesia.</p>

<p>The Rector of UIN Banten expressed appreciation for this outstanding achievement and pledged full support so the innovation can be practically implemented in collaboration with the Regional Government.</p>
        `,
    },
    2: {
        title: 'Public Lecture with Digital Industry Practitioners',
        excerpt:
            'Hundreds of students attended a public lecture on career trends in the artificial intelligence era.',
        author: 'Academic Team',
        tags: ['Public Lecture', 'Artificial Intelligence', 'Career'],
        content: `
<p>The Faculty of Science and Technology held a public lecture themed <strong>"Career Opportunities and Challenges in the Era of Artificial Intelligence"</strong> on Wednesday, November 12, 2026. Held in the Main Auditorium, the event was attended by over 400 students across all study programs.</p>

<p>The keynote speaker was Ir. Reza Mahendra, Head of AI Engineering at a leading technology company in Indonesia. He shared over 15 years of experience in the digital industry and provided concrete insights into the most in-demand skills today.</p>

<h2>Key Takeaways</h2>
<p>Several important points highlighted during the session included:</p>
<ul>
<li>Proficiency in <em>prompt engineering</em> and understanding Large Language Models (LLMs) are highly sought-after skills.</li>
<li>Soft skills such as communication and collaboration remain irreplaceable by AI.</li>
<li>Students are encouraged to actively build portfolios of real projects early on.</li>
</ul>

<p>In his opening remarks, the Dean of FST stated that public lectures like this are part of strengthening the bridge between academia and industry, which will continue to be intensified going forward.</p>
        `,
    },
    3: {
        title: 'Faculty Establishes Partnerships with Three Partner Universities',
        excerpt:
            'Memorandum of Understanding signing covers student exchange programs and joint research initiatives.',
        author: 'Faculty Public Relations',
        tags: ['MoU', 'Partnerships', 'International'],
        content: `
<p>The Faculty of Science and Technology officially signed a Memorandum of Understanding (MoU) with three partner universities: Universitas Gadjah Mada (UGM), Universiti Teknologi Malaysia (UTM), and Chiang Mai University (CMU) Thailand, on Monday, November 10, 2026.</p>

<p>The signing ceremony took place in the Dean's Meeting Room, attended by university executives, deans, and representatives from each partner institution.</p>

<h2>Scope of Cooperation</h2>
<p>The partnership covers several strategic areas:</p>
<ul>
<li><strong>Student exchange</strong>: One-semester student exchange program starting in 2027.</li>
<li><strong>Joint research</strong>: Research collaboration in computing, materials science, and biotechnology.</li>
<li><strong>Scientific publications</strong>: Co-authored publications in reputable international journals.</li>
<li><strong>Visiting lecturers</strong>: Guest lecturing programs to enrich academic perspectives.</li>
</ul>

<p>The Dean of FST expressed optimism that this partnership will broaden global horizons for the academic community and enhance graduate competitiveness on the international stage.</p>
        `,
    },
    4: {
        title: 'Community Service Program in Partner Village Continues',
        excerpt:
            'Lecturers and students provided digital literacy training for rural MSME entrepreneurs.',
        author: 'Community Service Team',
        tags: ['Community Service', 'MSME', 'Digital Literacy', 'Village'],
        content: `
<p>The Faculty of Science and Technology's community service (PkM) program returned to Sukamaju Village, Serang Regency, on November 5–6, 2026. This activity continues the annual flagship program running since 2023.</p>

<p>This year's theme was <strong>"Digital Literacy for Rural MSME Economic Resilience"</strong>. A team of 8 lecturers and 20 student volunteers delivered intensive training to more than 60 micro-enterprise owners in the village.</p>

<h2>Training Modules</h2>
<p>Participants received hands-on training covering:</p>
<ul>
<li>Creating and managing online stores on marketplaces (Tokopedia, Shopee)</li>
<li>Social media marketing strategies (Instagram, TikTok) for local products</li>
<li>Digital bookkeeping using simple accounting applications</li>
<li>Smartphone product photography for promotional content</li>
</ul>

<p>Program lead Dr. Nurul Izzati noted that residents' enthusiasm was remarkably high. "Many participants practiced immediately and successfully launched marketplace accounts within a single day of training," she shared.</p>

<p>This PkM program is funded by the university's Institute for Research and Community Service (LPPM) DIPA grant and was warmly welcomed by the Head of Sukamaju Village.</p>
        `,
    },
    5: {
        title: 'National Seminar on Renewable Energy: Toward Green Campus 2030',
        excerpt:
            'Energy experts from home and abroad gathered to discuss energy transition strategies in higher education.',
        author: 'Seminar Committee',
        tags: ['Seminar', 'Renewable Energy', 'Green Campus'],
        content: `
<p>The Faculty of Science and Technology successfully hosted the National Seminar themed <strong>"Renewable Energy: Strategies Toward Green Campus 2030"</strong> on October 28, 2026. Held in hybrid format, the seminar attracted over 500 participants from 45 universities.</p>

<p>Keynote speakers included Prof. Dr. Bambang Priyono from the Physics Department at FST, Dr. Lena Kühn from Karlsruhe Institute of Technology Germany, and Ir. Dimas Prasetyo, Director of New and Renewable Energy at the Ministry of Energy and Mineral Resources.</p>

<h2>Seminar Recommendations</h2>
<p>The seminar produced several key recommendations submitted to university leadership, including:</p>
<ul>
<li>Installing rooftop solar panels across all faculty buildings with a target capacity of 200 kWp.</li>
<li>Implementing an IoT-based Building Energy Management System.</li>
<li>Forming a Green Campus Task Force involving students, lecturers, and staff.</li>
<li>Integrating environmental sustainability modules into mandatory courses across all study programs.</li>
</ul>
        `,
    },
    6: {
        title: 'Next-Generation Computing Laboratory Officially Opened',
        excerpt:
            'A 60-workstation laboratory facility powered by the latest GPUs is ready to support AI and machine learning research.',
        author: 'Faculty Public Relations',
        tags: ['Laboratory', 'Facilities', 'AI', 'Infrastructure'],
        content: `
<p>The Faculty of Science and Technology officially opened its Next-Generation Computing Laboratory on Monday, October 20, 2026. The inauguration was marked by a ribbon-cutting ceremony led by the Rector of UIN Banten alongside the Dean of FST and industry partners supporting the lab's development.</p>

<p>Spanning 250 m², the laboratory is outfitted with 60 high-powered workstations, each equipped with an NVIDIA RTX 4080 GPU, 64GB RAM, and 2TB NVMe storage. The facility is purposefully built to advance research and learning in artificial intelligence, machine learning, and big data processing.</p>

<h2>Key Facilities</h2>
<ul>
<li>GPU cluster server featuring 8x NVIDIA A100 units for large-scale parallel computing.</li>
<li>10Gbps inter-workstation networking backed by 1Gbps high-speed internet access.</li>
<li>Precision cooling systems to maintain optimal thermal performance.</li>
<li>Integrated discussion and presentation zone with an 85-inch interactive display.</li>
</ul>

<p>The laboratory will be accessible to undergraduate students, graduate students, and faculty researchers starting in the 2026/2027 even semester. Usage schedules and booking procedures can be accessed via the academic portal.</p>
        `,
    },
    7: {
        title: 'FST Lecturer Wins National Best Researcher Award',
        excerpt:
            'Dr. Ahmad Fauzi was named Best Young National Researcher by the National Research and Innovation Agency (BRIN).',
        author: 'Faculty Public Relations',
        tags: ['Achievement', 'Research', 'Lecturers', 'BRIN'],
        content: `
<p>Dr. Ahmad Fauzi, M.Kom., a lecturer in the Informatics Study Program, received the prestigious <strong>Best Young National Researcher</strong> award in Artificial Intelligence and Computing from the National Research and Innovation Agency (BRIN) during the 2026 National Research Awards Night on Thursday, October 14, 2026.</p>

<p>The award recognizes Dr. Ahmad's research contributions over the past 3 years, including 12 publications in Q1–Q2 Scopus-indexed international journals, 3 registered patents, and the real-world impact of his AI-powered crop disease detection technology now used by over 5,000 farmers across Java and Bali.</p>

<blockquote><p>"I dedicate this award to all my supervised students who worked tirelessly, and to FST for consistently nurturing a conducive research climate," said Dr. Ahmad upon accepting the award.</p></blockquote>

<p>The Dean of FST expressed great pride in Dr. Ahmad's accomplishment and hoped it would inspire fellow lecturers to continuously elevate research productivity.</p>
        `,
    },
    8: {
        title: 'FST Students Join MBKM Internship Program at Global Technology Companies',
        excerpt:
            'A total of 35 FST students passed the Merdeka Belajar Kampus Merdeka internship selection at leading tech companies.',
        author: 'Vice Dean for Student Affairs',
        tags: ['MBKM', 'Internship', 'Students', 'Industry'],
        content: `
<p>A total of 35 students from the Faculty of Science and Technology passed selection and officially joined the Merdeka Belajar Kampus Merdeka (MBKM) Internship Program for October 2026 – February 2027 across leading technology enterprises.</p>

<p>Partner companies hosting FST students include Google Indonesia, Gojek, Tokopedia, Telkom Indonesia Digital, and several tech unicorns—marking the largest MBKM internship cohort placed by FST in its history.</p>

<h2>Message from the Dean</h2>
<p>The Dean of FST urged departing interns to make the most of this golden opportunity. "Be the finest ambassadors of FST. Show that FST graduates are not only academically sharp, but also carry strong professional character," he emphasized at the send-off ceremony.</p>

<p>The MBKM internship program is recognized for 20 academic credits (SKS) under current curriculum regulations, with regular bi-weekly mentoring from academic advisors and company mentors.</p>
        `,
    },
    10: {
        title: 'Send-Off of FST Student Contingent for POMDA Banten 2026',
        excerpt:
            'FST leadership officially sent off 28 student-athletes representing the university at the Regional Student Sports Week.',
        author: 'BEM FST',
        tags: ['Sports', 'POMDA', 'Achievement', 'Students'],
        content: `
<p>The Faculty of Science and Technology held a send-off ceremony for student-athletes competing in the 2026 Banten Provincial Student Sports Week (POMDA) on Monday, September 28, 2026 in front of the FST Dean's Building.</p>

<p>This year's FST contingent sends 28 athletes competing across 5 flagship sports: badminton, table tennis, chess, futsal, and pencak silat.</p>

<p>The Vice Dean for Student Affairs expressed deep appreciation for the athletes' dedication and spirit. "We are proud that FST students excel not only in laboratories and academic competitions, but also uphold sportsmanship and win in athletics," he remarked while leading the send-off assembly.</p>
        `,
    },
    11: {
        title: 'Faculty Hosts Outcome-Based Education (OBE) Curriculum Workshop',
        excerpt:
            'Aligning curricula across all study programs with international accreditation standards and future industry demands.',
        author: 'Quality Assurance Unit',
        tags: ['Curriculum', 'OBE', 'Academics', 'Quality'],
        content: `
<p>To accelerate international accreditation attainment and strengthen graduate competitiveness, the Faculty of Science and Technology held a two-day <strong>Outcome-Based Education (OBE) Curriculum Workshop</strong> on September 17–18, 2026 in the Main Auditorium.</p>

<p>The event brought together national higher education curriculum experts and professional association representatives. All department chairs, course coordinators, and alumni representatives participated in mapping Program Learning Outcomes (CPL) adaptive to digital transformation dynamics.</p>

<p>With full OBE curriculum adoption, student assessment will increasingly emphasize real competency mastery, problem-solving portfolios, and global career readiness.</p>
        `,
    },
    12: {
        title: 'Student Field Excursion Visit to the National Data Center',
        excerpt:
            'Students observed Tier-4 cloud computing infrastructure and national cybersecurity operations firsthand.',
        author: 'Informatics Student Association',
        tags: ['Industry Visit', 'Data Center', 'Informatics', 'Cloud'],
        content: `
<p>Sixty Informatics Study Program students from FST accompanied by faculty advisors conducted an industrial excursion to the National Data Center (PDN) facility on Tuesday, September 8, 2026.</p>

<p>The visit allowed students to directly observe Tier-4 global data center operations, electrical redundancy management, precision cooling architectures, and 24/7 cybersecurity defense protocols.</p>

<p>The visit concluded with an interactive discussion session alongside senior cloud engineers and industry internship networking opportunities for final-year students.</p>
        `,
    },
    13: {
        title: 'FST Wins Award for Best Website & Public Information Management',
        excerpt:
            'Recognition for public information transparency, timely academic news updates, and student-friendly digital UX.',
        author: 'Faculty Public Relations',
        tags: ['Achievement', 'Website', 'Public Transparency', 'Digital'],
        content: `
<p>The Faculty of Science and Technology won 1st Place in the Best Website and Public Information Management category at the 2026 University Digital Information Services Awards announced on Tuesday, August 25, 2026.</p>

<p>Evaluation criteria covered academic information transparency, mobile user experience (UX), site performance speed, and completeness of integrated administrative service features.</p>

<p>This recognition motivates FST's IT and public relations teams to continue delivering a leading, informative, modern, and inclusive digital portal for the entire academic community.</p>
        `,
    },
};

export function hasStaticPostTranslation(post: PostDetail): boolean {
    return Boolean(
        (post.titleEn && post.contentEn) ||
            (postsEn[post.id] &&
                matchesDummyTitle(dummyPosts, post.id, post.title)),
    );
}

export function localizePostDetail(
    post: PostDetail,
    lang: Language,
): PostDetail {
    if (lang !== 'en') return post;
    const tr = matchesDummyTitle(dummyPosts, post.id, post.title)
        ? postsEn[post.id]
        : undefined;
    return {
        ...post,
        title: post.titleEn || tr?.title || post.title,
        excerpt: post.excerptEn || tr?.excerpt || post.excerpt,
        author: tr?.author ?? post.author,
        tags: post.tagsEn ?? tr?.tags ?? post.tags,
        content: post.contentEn || tr?.content || post.content,
    };
}

type AnnouncementEn = {
    title: string;
    summary: string;
    content: string;
    issuer: string;
};

const announcementsEn: Record<number, AnnouncementEn> = {
    1: {
        title: 'Extension of Tuition Payment (UKT) & Even Semester KRS Deadline 2026/2027',
        summary:
            'The deadline for Single Tuition Fee (UKT) payment and online Course Registration (KRS) in Neo-SIAKAD is extended to December 15, 2026 at 23:59 WIB.',
        content: `
<p>All students of the Faculty of Science and Technology, UIN Sultan Maulana Hasanuddin Banten, are hereby informed that due to banking technical issues and requests from student representatives, the Dean's Office has decided to grant an extension for academic administration as follows:</p>
<ul>
<li><strong>UKT Payment Deadline</strong>: December 15, 2026.</li>
<li><strong>Online KRS Registration Deadline in Neo-SIAKAD</strong>: December 18, 2026.</li>
<li><strong>Academic Advisor Consultation &amp; Approval Deadline</strong>: December 20, 2026.</li>
</ul>
<p>Students who fail to complete payment and KRS submission by the specified deadlines will automatically be placed on non-active status (academic leave) in the upcoming even semester.</p>
        `,
        issuer: 'Vice Dean for Academic Affairs',
    },
    2: {
        title: 'Opening of Research Assistance & Academic Achievement Scholarship 2027',
        summary:
            'Thesis research funding grants and national achievement incentives are available for 5th and 7th semester FST students.',
        content: `
<p>The Faculty of Science and Technology invites high-achieving students and senior students completing final research to apply for the Faculty Academic Achievement and Research Grant Scholarship Program for Fiscal Year 2027.</p>
<p><strong>Eligibility Requirements:</strong></p>
<ol>
<li>Minimum Cumulative GPA (IPK) of 3.40.</li>
<li>Currently preparing a thesis proposal or holding at least a provincial-level science/technology competition winner certificate.</li>
<li>Not currently receiving another full government scholarship (such as KIP Kuliah).</li>
</ol>
<p>Application documents must be submitted to the FST Student Affairs Office or uploaded via the digital form before January 10, 2027.</p>
        `,
        issuer: 'Vice Dean for Student Affairs',
    },
    3: {
        title: 'Schedule & Guidelines for Odd Semester Final Examinations (UAS) 2026/2027',
        summary:
            'Odd Semester Final Examinations (UAS) will be held in person from December 14–24, 2026. Ensure you print your Exam Card on SIAKAD.',
        content: `
<p>The Odd Semester Final Examinations (UAS) for the 2026/2027 Academic Year will be conducted from December 14 to 24, 2026 at the FST lecture buildings.</p>
<p><strong>Important Examination Rules:</strong></p>
<ul>
<li>Students must bring an official Exam Card printed from Neo-SIAKAD and wear neat collared attire.</li>
<li>Minimum 75% course attendance is mandatory to sit for the respective course exam.</li>
<li>Arrivals delayed more than 15 minutes are not permitted without special permission from the Department Chair.</li>
</ul>
        `,
        issuer: 'Academic Affairs Subdivision, FST',
    },
    4: {
        title: 'Open Recruitment for Laboratory & Practicum Assistants (Even Semester 2026/2027)',
        summary:
            'Computer Lab, Halal Chemistry Lab, Materials Physics Lab, and Biology Lab invite students in semester 5 and above to apply as practicum assistants.',
        content: `
<p>The Head of the Integrated Laboratory of the Faculty of Science and Technology invites dedicated students to join as Laboratory and Practicum Assistants for the Even Semester 2026/2027.</p>
<p>Open positions cover practicums in: Object-Oriented Programming, Computer Networks, Analytical Chemistry, General Physics, Molecular Biotechnology, and Advanced Calculus.</p>
<p>Applications close on December 5, 2026 through each study program's head of laboratory office.</p>
        `,
        issuer: 'Head of Integrated Laboratory, FST',
    },
    5: {
        title: 'Info Session for Merdeka Student Exchange Program (PMM) Cohort 6',
        summary:
            'Opportunity to study for one semester at leading universities outside Java with full 20-credit recognition and monthly living allowance.',
        content: `
<p>The Faculty of Science and Technology invites all 4th and 6th semester students to attend the socialization session for the Merdeka Student Exchange (PMM) Cohort 6 program held online via Zoom.</p>
<p>This program offers cross-campus learning experiences, national diversity insights, and guaranteed transfer of 20 relevant academic credits.</p>
        `,
        issuer: 'MBKM Coordinator, FST',
    },
};

export function hasStaticAnnouncementTranslation(
    item: AnnouncementItem,
): boolean {
    return Boolean(
        (item.titleEn && item.contentEn) ||
            (announcementsEn[item.id] &&
                matchesDummyTitle(dummyAnnouncements, item.id, item.title)),
    );
}

export function localizeAnnouncementItem(
    item: AnnouncementItem,
    lang: Language,
): AnnouncementItem {
    if (lang !== 'en') return item;
    const tr = matchesDummyTitle(dummyAnnouncements, item.id, item.title)
        ? announcementsEn[item.id]
        : undefined;
    return {
        ...item,
        title: item.titleEn || tr?.title || item.title,
        summary: item.summaryEn || tr?.summary || item.summary,
        content: item.contentEn || tr?.content || item.content,
        issuer: item.issuerEn || tr?.issuer || item.issuer,
    };
}

type EventEn = {
    title: string;
    venue: string;
    speaker?: string;
    organizer: string;
    description: string;
};

const eventsEn: Record<number, EventEn> = {
    1: {
        title: 'National Seminar on Technology & Society (SNTM 2026)',
        venue: 'Main Hall 3rd Floor FST & Zoom Webinar',
        speaker: 'Dr. Eng. Haryanto & Computational Research Team',
        organizer: 'Faculty of Science and Technology',
        description:
            'Annual national seminar discussing the convergence of artificial intelligence, technology ethics, and modern societal welfare. Open to academics, students, and industry practitioners.',
    },
    2: {
        title: 'Scientific Article Writing Workshop for Scopus-Indexed Journals',
        venue: 'Interactive Zoom Meeting',
        speaker: 'Prof. Dr. Bambang Priyono, M.Si.',
        organizer: 'FST Research & Publication Cluster',
        description:
            'Manuscript clinic and strategies for responding to Q1/Q2 Scopus journal editors, tailored for early-career lecturers and final-year students completing thesis research.',
    },
    3: {
        title: 'Bachelor of Science & Engineering Graduation Ceremony (Odd Semester 2026)',
        venue: 'Main Auditorium, UIN Sultan Maulana Hasanuddin Banten',
        organizer: 'Academic Affairs Subdivision, FST',
        description:
            'Official send-off and conferral ceremony for prospective graduates of Mathematics, Physics, Chemistry, Biology, and Informatics.',
    },
    4: {
        title: 'Guest Lecture: Cloud Computing & AI Transformation in Islamic Banking',
        venue: 'Theater Room 2nd Floor, FST',
        speaker: 'Ir. Hendra Wijaya (VP of Technology, Bank Syariah Indonesia)',
        organizer: 'Informatics Student Association',
        description:
            'Case study exploration on microservices architecture and machine learning for detecting financial fraud in national Islamic banking.',
    },
    5: {
        title: 'MikroTik MTCNA International Certification Training for FST Students',
        venue: 'Computer Networking Laboratory, FST',
        organizer: 'MikroTik Academy FST UIN Banten',
        description:
            '2-day intensive training and international MikroTik computer networking certification exam for 5th and 7th semester students.',
    },
    6: {
        title: 'Science Innovation Expo & Student Works Showcase 2026',
        venue: "FST Dean's Building Plaza",
        organizer: 'Student Executive Board (DEMA) FST',
        description:
            'Exhibition showcasing over 50 IoT prototypes, halal food product formulations, and undergraduate thesis research posters by FST students.',
    },
};

export function hasStaticEventTranslation(item: EventItem): boolean {
    return Boolean(
        (item.titleEn && item.descriptionEn) ||
            (eventsEn[item.id] &&
                matchesDummyTitle(dummyEvents, item.id, item.title)),
    );
}

export function localizeEventItem(item: EventItem, lang: Language): EventItem {
    if (lang !== 'en') return item;
    const tr = matchesDummyTitle(dummyEvents, item.id, item.title)
        ? eventsEn[item.id]
        : undefined;
    return {
        ...item,
        title: item.titleEn || tr?.title || item.title,
        venue: item.venueEn || tr?.venue || item.venue,
        speaker: tr?.speaker ?? item.speaker,
        organizer: item.organizerEn || tr?.organizer || item.organizer,
        description: item.descriptionEn || tr?.description || item.description,
    };
}

const documentsEn: Record<number, { title: string; description: string }> = {
    1: {
        title: 'Undergraduate Thesis & Scientific Writing Guidelines FST (2026 Edition)',
        description:
            'Standard formatting, chapter organization, IEEE and APA citation styles, and final project template attachments for FST students.',
    },
    2: {
        title: 'Thesis Title & Advisor Approval Request Form',
        description:
            'Registration form for final thesis research topics and approval from prospective first and second supervisors.',
    },
    3: {
        title: 'Industrial Internship & Field Work (KP) Handbook – OBE Curriculum',
        description:
            'Guidelines for industrial internship execution, weekly logbook formats, and field supervisor evaluation forms.',
    },
    4: {
        title: 'Rector Decree on Official Academic Calendar 2026/2027',
        description:
            'Schedule for odd and even semester lectures, midterm/final exams, national holidays, and university graduation dates.',
    },
    5: {
        title: 'Informatics Study Program Accreditation Certificate (Excellent)',
        description:
            'Official copy of the UNGGUL (Excellent) accreditation certificate from LAM-INFOKOM for the Informatics Study Program at FST.',
    },
    6: {
        title: 'Academic Leave & Temporary Study Suspension Form',
        description:
            'Official application form for academic leave requiring approval from parents/guardians and academic advisors.',
    },
    7: {
        title: 'Dean Regulation on Student Code of Ethics & Laboratory Conduct',
        description:
            'Regulations governing student rights, obligations, prohibitions, and disciplinary sanctions within the FST campus and laboratories.',
    },
    8: {
        title: 'Proposal Seminar & Thesis Defense (Munaqasyah) Registration Form',
        description:
            'Checklist of required documents for proposal seminar and thesis defense registration at the Academic Affairs Subdivision.',
    },
    9: {
        title: 'Accreditation Certificates for Chemistry, Physics, Biology & Mathematics',
        description:
            'Collection of official BAN-PT and LAMSAMA accreditation certificates for foundational science study programs at FST.',
    },
};

export function hasStaticDocumentTranslation(item: DocumentItem): boolean {
    return Boolean(
        (item.titleEn && item.descriptionEn) ||
            (documentsEn[item.id] &&
                matchesDummyTitle(dummyDocuments, item.id, item.title)),
    );
}

export function localizeDocumentItem(
    item: DocumentItem,
    lang: Language,
): DocumentItem {
    if (lang !== 'en') return item;
    const tr = matchesDummyTitle(dummyDocuments, item.id, item.title)
        ? documentsEn[item.id]
        : undefined;
    return {
        ...item,
        title: item.titleEn || tr?.title || item.title,
        description: item.descriptionEn || tr?.description || item.description,
    };
}

export function localizePortalTautan(
    items: typeof portalTautan,
    lang: Language,
) {
    if (lang !== 'en') return items;
    const en: Record<
        string,
        { name: string; description: string; badge: string }
    > = {
        'Neo-SIAKAD UIN Banten': {
            name: 'Neo-SIAKAD UIN Banten',
            description:
                'Academic Information System for course registration (KRS), grade reports (KHS), schedules, and academic transcripts.',
            badge: 'Main Academic',
        },
        'PMB Mandiri UIN Banten': {
            name: 'PMB Mandiri UIN Banten',
            description:
                'New student admissions portal for independent track registration and FST study program information.',
            badge: 'Admissions',
        },
        'Perpustakaan Digital UIN': {
            name: 'UIN Digital Library',
            description:
                'Access to thesis repositories, scientific journals, and university central e-books.',
            badge: 'References',
        },
    };

    return items.map((item) => ({
        ...item,
        ...en[item.name],
    }));
}

const layananEn: Record<
    string,
    {
        title: string;
        description: string;
        requirements: string[];
        processTime: string;
        ctaLabel: string;
        badge?: string;
    }
> = {
    'surat-aktif-kuliah': {
        title: 'Certificate of Active Enrollment',
        description:
            'Issuance of an official statement certifying active student status in the current semester for scholarships, parental allowances, or health insurance (BPJS).',
        requirements: [
            'Proof of current semester tuition (UKT) payment',
            'Course Registration Form (KRS) validated by Academic Advisor',
            'Active Student ID Card (KTM)',
        ],
        processTime: '1 Business Day',
        ctaLabel: 'Apply Online',
        badge: 'Most Requested',
    },
    'surat-izin-penelitian': {
        title: 'Research & Field Observation Permission Letter',
        description:
            'Official request letter for thesis research data collection or course observation at partner institutions or organizations.',
        requirements: [
            'Research proposal approved by Thesis Advisor',
            'Destination institution name, complete address, and contact person',
            'KRS listing Thesis / Research Methodology course',
        ],
        processTime: '1–2 Business Days',
        ctaLabel: 'Request Research Letter',
    },
    'surat-pengantar-magang': {
        title: 'Internship (KP) & MBKM Recommendation Letter',
        description:
            'Faculty endorsement letter for students applying for industrial internships or practical fieldwork at companies and government agencies.',
        requirements: [
            'Completed at least 80 academic credits (SKS)',
            'Internship registration form approved by Study Program Chair',
            'Profile of target company/institution',
        ],
        processTime: '2 Business Days',
        ctaLabel: 'Request Internship Letter',
    },
    'legalisir-ijazah-digital': {
        title: 'Diploma & Transcript Legalization (Online / In-Person)',
        description:
            "Authentication of alumni diploma and academic transcript copies by authorized officials at the FST Dean's Office for job applications or further study.",
        requirements: [
            'High-resolution color scans of original diploma and academic transcript',
            'Library and faculty clearance proof',
            'Mailing address (if choosing postal delivery)',
        ],
        processTime: '2–3 Business Days',
        ctaLabel: 'Request Legalization',
    },
    'pengajuan-cuti-akademik': {
        title: 'Academic Leave Application',
        description:
            'Application for temporary suspension of studies for valid reasons (health, employment, etc.) without losing student enrollment status.',
        requirements: [
            'Completed at least 2 consecutive semesters',
            'Written request signed by parent / guardian',
            'Approval letter from Academic Advisor and Study Program Chair',
        ],
        processTime: '3 Business Days',
        ctaLabel: 'Academic Leave Form',
    },
    'peminjaman-lab-sarana': {
        title: 'Laboratory & FST Facility Usage Permit',
        description:
            'Permit request to use laboratory rooms, precision research equipment, or the FST auditorium outside regular class hours.',
        requirements: [
            'Activity proposal / research schedule approved by advisor',
            'Recommendation letter from relevant Laboratory Head',
            'Commitment to comply with laboratory K3 safety SOPs',
        ],
        processTime: '1 Business Day',
        ctaLabel: 'Book Lab Facility',
    },
};

export function localizeDaftarLayanan(
    items: LayananItem[],
    lang: Language,
): LayananItem[] {
    if (lang !== 'en') return items;
    return items.map((item) => {
        const tr = layananEn[item.id];
        return tr ? { ...item, ...tr } : item;
    });
}

export function localizeAlurLayanan(items: typeof alurLayanan, lang: Language) {
    if (lang !== 'en') return items;
    const en = [
        {
            title: 'Application & Document Upload',
            desc: 'Applicants complete the online form and upload clear PDF/JPG copies of required documents.',
        },
        {
            title: 'Administrative Verification',
            desc: 'Academic Service Subdivision officers verify data validity and document completeness.',
        },
        {
            title: 'Leadership Approval',
            desc: 'Official letter issuance with electronic signature (TTE) or wet stamp from the Dean / Vice Dean.',
        },
        {
            title: 'Document Issued & Delivered',
            desc: 'Digital documents are emailed directly to the applicant, or physical copies can be picked up at the FST Front Desk.',
        },
    ];
    return items.map((item, i) => ({
        ...item,
        ...en[i],
    }));
}

export function localizeStandarMutu(items: typeof standarMutu, lang: Language) {
    if (lang !== 'en') return items;
    const en: Record<string, { title: string; desc: string }> = {
        'spmi-pendidikan-kurikulum': {
            title: 'Education & Curriculum Quality Standard',
            desc: 'Guidelines for Outcome-Based Education (OBE) curriculum implementation, standardized syllabi (RPS), and learning assessment.',
        },
        'spmi-penelitian-publikasi': {
            title: 'Research & Publication Quality Standard',
            desc: 'Governance guidelines for faculty research grants, research ethics, and reputable international publication incentives.',
        },
        'spmi-pelayanan-minimum': {
            title: 'Administrative Minimum Service Standard (SPM)',
            desc: 'Student administrative service turnaround SLAs, procedural certainty, and licensing transparency.',
        },
        'spmi-survei-kepuasan': {
            title: 'Service Satisfaction Index Survey Report 2026',
            desc: 'Summary of student and lecturer satisfaction evaluations regarding facilities, teaching, and administrative services.',
        },
    };
    return items.map((item) => ({
        ...item,
        ...en[item.id],
    }));
}

export function localizePilarZonaIntegritas(
    items: typeof pilarZonaIntegritas,
    lang: Language,
) {
    if (lang !== 'en') return items;
    const en: Record<string, { title: string; desc: string }> = {
        '01': {
            title: 'Change Management',
            desc: 'Building a professional, disciplined, high-integrity, and responsive work culture for the academic community.',
        },
        '02': {
            title: 'Governance & Process Alignment',
            desc: 'Digitizing bureaucratic workflows, implementing e-office correspondence, and streamlining Standard Operating Procedures (SOP).',
        },
        '03': {
            title: 'HR Management System Reform',
            desc: 'Performance-based competency development for staff and lecturers with transparent reward & accountability systems.',
        },
        '04': {
            title: 'Strengthening Accountability',
            desc: 'Preparing measurable performance reports, periodic target reviews, and DIPA-based budget transparency.',
        },
        '05': {
            title: 'Oversight Strengthening (Anti-Extortion)',
            desc: 'Operating a Whistleblowing System (WBS), gratification control, and strict monitoring against illegal fees.',
        },
        '06': {
            title: 'Public Service Quality Improvement',
            desc: 'Providing one-stop integrated service (PTSP), nursing room, disability accessibility, and real-time satisfaction surveys.',
        },
    };
    return items.map((item) => ({
        ...item,
        ...en[item.number],
    }));
}
