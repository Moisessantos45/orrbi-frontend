type MatchInteractionAction = "view" | "save" | "dismiss" | "apply";

interface MatchFeedItem {
  id: number;
  companyId: number;
  companyName: string;
  companyLogoUrl: string;
  modalityId: number;
  modalityName: string;
  jobTypeId: number;
  jobTypeName: string;
  title: string;
  description: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  salaryPeriod: string;
  showSalary: boolean;
  vacancies: number;
  latitude: number | null;
  longitude: number | null;
  publicationDate: string;
  expirationDate: string;
  isSaved: boolean;
  vectorScore: number;
  skillsScore: number;
  languageScore: number;
  preferenceScore: number;
  matchScore: number;
}

interface SavedJobOfferItem {
  id: number;
  companyId: number;
  companyName: string;
  companyLogoUrl: string;
  modalityName: string;
  jobTypeName: string;
  title: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  salaryPeriod: string;
  showSalary: boolean;
  expirationDate: string;
  savedAt: string;
  isSaved: boolean;
  hasApplied: boolean;
  postulationStatus: string;
}

interface SuggestedCandidateItem {
  authId: number;
  firstName: string;
  lastName: string;
  candidateType: string;
  description: string;
  linkedinUrl: string;
  avatarUrl: string;
  curriculumVitaeUrl: string;
  careerName: string;
  facultyName: string;
  semester: number | null;
  graduationYear: number | null;
  matchedSkills: string[];
  vectorScore: number;
  skillsScore: number;
  languageScore: number;
  matchScore: number;
  mandatorySkillsMatched: number;
  mandatorySkillsTotal: number;
}

interface MatchFeedPagination extends Pagination {
  lat: number | null;
  lng: number | null;
  radiusKm: number;
}

const initialMatchFeedPagination: MatchFeedPagination = {
  ...initialPaginationState,
  lat: null,
  lng: null,
  radiusKm: 25,
};

export { initialMatchFeedPagination };
export type {
  MatchFeedItem,
  MatchFeedPagination,
  MatchInteractionAction,
  SavedJobOfferItem,
  SuggestedCandidateItem,
};
