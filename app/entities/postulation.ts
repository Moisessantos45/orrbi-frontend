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

export {
  initialCandidatePostulationPagination,
  initialJobOfferPostulationPagination,
};
export type {
  CandidatePostulationItem,
  CandidatePostulationPagination,
  JobOfferPostulationItem,
  JobOfferPostulationPagination,
  PostulationSort,
  PostulationStatusLog,
};
