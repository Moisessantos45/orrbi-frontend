interface CandidatePostulationItem {
  id: number;
  jobOfferId: number;
  jobOfferTitle: string;
  companyId: number;
  companyName: string;
  companyLogoUrl: string;
  statusId: number;
  statusName: string;
  reviewNotes: string;
  rejectReason: string;
  rating: number | null;
  acceptedAt: string;
  rejectedAt: string;
  offerStatusName: string;
  offerExpirationDate: string;
  hasReviewed: boolean;
  canReview: boolean;
  createdAt: string;
}

interface JobOfferPostulationItem {
  id: number;
  authId: number;
  email: string;
  firstName: string;
  lastName: string;
  candidateType: string;
  avatarUrl: string;
  curriculumVitaeUrl: string;
  statusId: number;
  statusName: string;
  coverLetter: string;
  reviewNotes: string;
  rejectReason: string;
  rating: number | null;
  acceptedAt: string;
  rejectedAt: string;
  createdAt: string;
  vectorScore: number;
  skillsScore: number;
  languageScore: number;
  matchScore: number;
  mandatorySkillsMatched: number;
  mandatorySkillsTotal: number;
}

interface PostulationStatusLog {
  id: number;
  postulationId: number;
  fromStatusName: string;
  toStatusName: string;
  reviewedByEmail: string;
  comment: string;
  createdAt: string;
}

interface PostulationReviewPayload {
  clarityRating: number;
  transparencyRating: number;
  responseTimeRating: number;
  feedbackRating: number;
  comment: string;
}

interface PostulationReviewResult {
  id: number;
  postulationId: number;
  clarityRating: number;
  transparencyRating: number;
  responseTimeRating: number;
  feedbackRating: number;
  overallScore: number;
  comment: string;
  createdAt: string;
}

interface CompanyTransparency {
  companyId: number;
  totalReviews: number;
  hasEnoughReviews: boolean;
  avgClarity: number;
  avgTransparency: number;
  avgResponseTime: number;
  avgFeedback: number;
  overallRating: number;
  totalPostulationsEvaluated: number;
  responseRate: number;
  avgResponseHours: number;
}

interface CandidatePostulationPagination extends Pagination {
  statusId: number;
}

type PostulationSort = "recent" | "match";

interface JobOfferPostulationPagination extends Pagination {
  statusId: number;
  search: string;
  sort: PostulationSort;
}

const initialCandidatePostulationPagination: CandidatePostulationPagination = {
  ...initialPaginationState,
  statusId: 0,
};

const initialJobOfferPostulationPagination: JobOfferPostulationPagination = {
  ...initialPaginationState,
  statusId: 0,
  search: "",
  sort: "recent",
};

const initialPostulationReviewPayload: PostulationReviewPayload = {
  clarityRating: 5,
  transparencyRating: 5,
  responseTimeRating: 5,
  feedbackRating: 5,
  comment: "",
};

const initialCompanyTransparencyState: CompanyTransparency = {
  companyId: 0,
  totalReviews: 0,
  hasEnoughReviews: false,
  avgClarity: 0,
  avgTransparency: 0,
  avgResponseTime: 0,
  avgFeedback: 0,
  overallRating: 0,
  totalPostulationsEvaluated: 0,
  responseRate: 0,
  avgResponseHours: 0,
};

export {
  initialCandidatePostulationPagination,
  initialCompanyTransparencyState,
  initialJobOfferPostulationPagination,
  initialPostulationReviewPayload,
};
export type {
  CandidatePostulationItem,
  CandidatePostulationPagination,
  CompanyTransparency,
  JobOfferPostulationItem,
  JobOfferPostulationPagination,
  PostulationReviewPayload,
  PostulationReviewResult,
  PostulationSort,
  PostulationStatusLog,
};
