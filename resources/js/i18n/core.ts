import type { Language } from '@/hooks/use-language';
import {
    isSubGroup,
    type NavChildren,
    type NavItem,
    type NavLink,
    type NavSubGroup,
} from '@/data/navigation';
import { site } from '@/data/site';

export function getFacultyName(lang: Language): string {
    return lang === 'en'
        ? 'Faculty of Science and Technology'
        : site.facultyName;
}

const navLabelEn: Record<string, string> = {
    'Profil & Sivitas': 'Profile & Community',
    Profil: 'Profile',
    'Sambutan Dekan': "Dean's Welcome",
    'Sekilas FST': 'About FST',
    'Struktur Organisasi': 'Organizational Structure',
    Akreditasi: 'Accreditation',
    Sivitas: 'Academic Community',
    'Sumber Daya Manusia': 'Human Resources',
    Dosen: 'Lecturers',
    Alumni: 'Alumni',
    'Tata Kelola': 'Governance',
    Fasilitas: 'Facilities',
    'Zona Integritas': 'Integrity Zone',
    Akademik: 'Academics',
    'Program Studi': 'Study Programs',
    'Kalender Akademik': 'Academic Calendar',
    'Panduan Akademik': 'Academic Guide',
    Beasiswa: 'Scholarships',
    'Etika Mahasiswa': 'Student Ethics',
    'Portal Akademik': 'Academic Portal',
    'Portal Akademik & Kemahasiswaan': 'Academic & Student Portals',
    'Penerimaan Mahasiswa Baru (PMB)': 'Admissions (PMB)',
    Penelitian: 'Research',
    Matematika: 'Mathematics',
    Fisika: 'Physics',
    Kimia: 'Chemistry',
    Biologi: 'Biology',
    Informatika: 'Informatics',
    'Informasi & Layanan': 'Information & Services',
    'Layanan Pendidikan & Administrasi': 'Academic & Administrative Services',
    Dokumen: 'Documents',
    'Layanan Administrasi': 'Administrative Services',
    'Informasi & Pengaduan': 'Information & Complaints',
    Berita: 'News',
    Pengumuman: 'Announcements',
    Agenda: 'Events',
    'Kritik & Saran': 'Feedback & Suggestions',
};

export function translateNavLabel(label: string, lang: Language): string {
    if (lang !== 'en') return label;
    return navLabelEn[label] ?? label;
}

export function translateNavItems(items: NavItem[], lang: Language): NavItem[] {
    if (lang !== 'en') return items;

    return items.map((item): NavItem => {
        if (!item.children) {
            return {
                ...item,
                label: translateNavLabel(item.label, lang),
            };
        }

        return {
            label: translateNavLabel(item.label, lang),
            children: item.children.map((child): NavLink | NavSubGroup =>
                isSubGroup(child)
                    ? {
                          group: translateNavLabel(child.group, lang),
                          links: child.links.map((link) => ({
                              ...link,
                              label: translateNavLabel(link.label, lang),
                          })),
                      }
                    : {
                          ...child,
                          label: translateNavLabel(child.label, lang),
                          children: child.children?.map((sub) => ({
                              ...sub,
                              label: translateNavLabel(sub.label, lang),
                          })),
                      },
            ) as NavChildren,
        };
    });
}

export function translateNavLinks(links: NavLink[], lang: Language): NavLink[] {
    if (lang !== 'en') return links;
    return links.map((link) => ({
        ...link,
        label: translateNavLabel(link.label, lang),
    }));
}

const statLabelEn: Record<string, string> = {
    Dosen: 'Lecturers',
    Mahasiswa: 'Students',
    'Program Studi': 'Study Programs',
    'Perjanjian Kerja Sama': 'Cooperation Agreements',
};

export function translateStatLabel(label: string, lang: Language): string {
    if (lang !== 'en') return label;
    return statLabelEn[label] ?? label;
}

const studyProgramEn: Record<string, string> = {
    Semua: 'All',
    Matematika: 'Mathematics',
    Kimia: 'Chemistry',
    Biologi: 'Biology',
    Fisika: 'Physics',
    Informatika: 'Informatics',
    'Tenaga Pengajar': 'Teaching Staff',
};

export function translateStudyProgram(name: string, lang: Language): string {
    if (lang !== 'en') return name;
    return studyProgramEn[name] ?? name;
}

const accreditationEn: Record<string, string> = {
    Unggul: 'Excellent',
    'Baik Sekali': 'Very Good',
    Baik: 'Good',
};

export function translateAccreditation(rank: string, lang: Language): string {
    if (lang !== 'en') return rank;
    return accreditationEn[rank] ?? rank;
}

const idMonthToEn: Record<string, string> = {
    Januari: 'January',
    Februari: 'February',
    Maret: 'March',
    April: 'April',
    Mei: 'May',
    Juni: 'June',
    Juli: 'July',
    Agustus: 'August',
    September: 'September',
    Oktober: 'October',
    November: 'November',
    Desember: 'December',
};

/** Mengubah tanggal teks seperti "14 Agustus 2030" menjadi "August 14, 2030" saat EN aktif. */
export function translateIndonesianDateLabel(
    dateLabel: string,
    lang: Language,
): string {
    if (lang !== 'en') return dateLabel;
    const match = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(dateLabel.trim());
    if (!match) return dateLabel;
    const [, day, monthId, year] = match;
    const monthEn = idMonthToEn[monthId];
    if (!monthEn) return dateLabel;
    return `${monthEn} ${day}, ${year}`;
}

const functionalPositionEn: Record<string, string> = {
    'Guru Besar': 'Professor',
    'Lektor Kepala': 'Associate Professor',
    Lektor: 'Assistant Professor',
    'Asisten Ahli': 'Lecturer',
};

export function translateFunctionalPosition(
    position: string,
    lang: Language,
): string {
    if (lang !== 'en') return position;
    return functionalPositionEn[position] ?? position;
}

export function translateProdiRole(role: string, lang: Language): string {
    if (lang !== 'en') return role;
    if (role === 'Ketua') return 'Chair';
    if (role === 'Sekretaris') return 'Secretary';
    return role;
}

const categoryEn: Record<string, string> = {
    Semua: 'All',
    Inovasi: 'Innovation',
    Prestasi: 'Achievement',
    Kegiatan: 'Activities',
    'Kerja Sama': 'Partnerships',
    Pengabdian: 'Community Service',
    Akademik: 'Academics',
    Fasilitas: 'Facilities',
    Kemahasiswaan: 'Student Affairs',
    Beasiswa: 'Scholarships',
    Keuangan: 'Finance',
    Umum: 'General',
    Seminar: 'Seminar',
    Workshop: 'Workshop',
    'Kuliah Umum': 'Public Lecture',
    Pelatihan: 'Training',
    Pameran: 'Exhibition',
    Formulir: 'Forms',
    'Panduan & Pedoman': 'Guides & Manuals',
    'SK & Peraturan': 'Decrees & Regulations',
    Akreditasi: 'Accreditation',
};

export function translateCategory(category: string, lang: Language): string {
    if (lang !== 'en') return category;
    return categoryEn[category] ?? category;
}

const placeholderTitleEn: Record<string, string> = {
    'Detail Program Studi': 'Study Program Details',
    'Profil Fakultas': 'Faculty Profile',
    'Kalender Akademik': 'Academic Calendar',
    'Etika Mahasiswa': 'Student Ethics',
};

export function translatePlaceholderTitle(
    title: string,
    lang: Language,
): string {
    if (lang !== 'en') return title;
    return placeholderTitleEn[title] ?? title;
}
