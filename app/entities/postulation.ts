interface CandidatePostulationItem {
  id: number;
  jobOfferId: number;
  jobOfferTitle: string;
  companyId: number;
  companyName: string;
  companyLogoUrl: string;
  statusId: number;
  statusName: string;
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
  rejectReason: string;
  rating: number | null;
  acceptedAt: string;
  rejectedAt: string;
  createdAt: string;
}

interface CandidatePostulationPagination extends Pagination {
  statusId: number;
}

interface JobOfferPostulationPagination extends Pagination {
  statusId: number;
  search: string;
}

const initialCandidatePostulationPagination: CandidatePostulationPagination = {
  ...initialPaginationState,
  statusId: 0,
};

const initialJobOfferPostulationPagination: JobOfferPostulationPagination = {
  ...initialPaginationState,
  statusId: 0,
  search: "",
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
};
