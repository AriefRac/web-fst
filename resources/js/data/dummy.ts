import type {
    AlumniTestimonial,
    AnnouncementSummary,
    Banner,
    DocumentCategoryLink,
    EventSummary,
    LecturerSummary,
    OrgDivision,
    OrgPositionSlot,
    OrgTier,
    PostSummary,
    ProgramAccreditation,
    ScholarshipSummary,
    SekilasFstContent,
    StudyProgramSummary,
} from '@/types/content';

export const banners: Banner[] = [];
export const headlinePost: PostSummary | null = null;
export const latestPosts: PostSummary[] = [];
export const announcements: AnnouncementSummary[] = [];
export const upcomingEvents: EventSummary[] = [];
export const lecturers: LecturerSummary[] = [];
export const documentCategories: DocumentCategoryLink[] = [];
export const studyPrograms: StudyProgramSummary[] = [];
export const programAccreditations: ProgramAccreditation[] = [];
export const scholarships: ScholarshipSummary[] = [];
export const sekilasFst: SekilasFstContent = {
    historyTitle: '',
    historyParagraphs: [],
    timeline: [],
    vision: '',
    missions: [],
    objectives: [],
    strategicTargets: [],
};
export const alumniTestimonials: AlumniTestimonial[] = [];
export const orgTiers: OrgTier[] = [];
export const orgDivisions: OrgDivision[] = [];
export const orgPositionSlots: OrgPositionSlot[] = [];
