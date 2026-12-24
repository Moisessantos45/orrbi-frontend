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
};
