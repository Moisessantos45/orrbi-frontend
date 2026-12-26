interface JobOfferCompanySummary {
  id: number;
  commercialName: string;
  logoUrl: string;
}

interface JobOfferSkill {
  id: number;
  skillId: number;
  skillName: string;
  category: string;
  isMandatory: boolean;
}

interface SuggestedJobSkill {
  skillId: number;
  skillName: string;
  category: string;
  isMandatory: boolean;
  matchedIn: string;
}

interface SuggestSkillsPayload {
  title: string;
  skillsRequired: string;
  description: string;
}

interface SimilarJobOfferItem {
  id: number;
  title: string;
  statusName: string;
  similarity: number;
  publicationDate: string;
  expirationDate: string;
  createdAt: string;
}

interface JobOfferViabilityCheck {
  key: string;
  label: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  message: string;
}

interface JobOfferVectorBenchmark {
  benchmarkActive: boolean;
  goodSampleCount: number;
  badSampleCount: number;
  similarityToBest: number;
  similarityToWorst: number;
  vectorScore: number;
}

interface JobOfferViabilityReport {
  objectiveScore: number;
  finalScore: number;
  status: string;
  checks: JobOfferViabilityCheck[];
  feedback: string[];
  vectorBenchmark: JobOfferVectorBenchmark | null;
}

interface JobOfferLanguage {
  id: number;
  languageId: number;
  languageName: string;
  minLevel: string;
  minLevelRank: number;
}

interface JobOfferApprovalLog {
  id: number;
  jobOfferId: number;
  fromStatusName: string;
  toStatusName: string;
  reviewedByEmail: string;
  reviewedByName: string;
  comment: string;
  createdAt: string;
}

interface JobOfferListItem {
  id: number;
  companyId: number;
  companyName: string;
  companyLogoUrl: string;
  statusId: number;
  statusName: string;
  modalityId: number;
  modalityName: string;
  jobTypeId: number;
  jobTypeName: string;
  title: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  salaryPeriod: string;
  showSalary: boolean;
  vacancies: number;
  forStudents: boolean;
  forGraduates: boolean;
  forExternals: boolean;
  latitude: number | null;
  longitude: number | null;
  publicationDate: string;
  expirationDate: string;
  isSaved: boolean;
  hasApplied: boolean;
  postulationStatus: string;
  createdAt: string;
}

interface JobOfferDetail {
  id?: number;
  company: JobOfferCompanySummary;
  status: BaseEntity;
  modality: BaseEntity;
  jobType: BaseEntity;
  title: string;
  description: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  salaryPeriod: string;
  showSalary: boolean;
  startTime: string;
  endTime: string;
  vacancies: number;
  forStudents: boolean;
  forGraduates: boolean;
  forExternals: boolean;
  latitude: number | null;
  longitude: number | null;
  responsibilities: string;
  skillsRequired: string;
  benefits: string;
  publicationDate: string;
  expirationDate: string;
  isSaved: boolean;
  hasApplied: boolean;
  postulationStatus: string;
  createdAt: string;
  updatedAt: string;
}

interface JobOfferFormPayload {
  jobModalityId: number;
  jobTypeId: number;
  title: string;
  description: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  salaryPeriod: string;
  showSalary: boolean;
  startTime: string;
  endTime: string;
  vacancies: number;
  forStudents: boolean;
  forGraduates: boolean;
  forExternals: boolean;
  latitude: number | null;
  longitude: number | null;
  responsibilities: string;
  skillsRequired: string;
  benefits: string;
  publicationDate: string;
  expirationDate: string;
  skills?: { skillId: number; isMandatory: boolean }[];
  languages?: { languageId: number; minLevel: string }[];
}

const initialJobOfferDetailState: JobOfferDetail = {
  id: undefined,
  company: { id: 0, commercialName: "", logoUrl: "" },
  status: { id: 0, name: "" },
  modality: { id: 0, name: "" },
  jobType: { id: 0, name: "" },
  title: "",
  description: "",
  salaryMin: null,
  salaryMax: null,
  salaryCurrency: "MXN",
  salaryPeriod: "monthly",
  showSalary: true,
  startTime: "",
  endTime: "",
  vacancies: 1,
  forStudents: true,
  forGraduates: true,
  forExternals: false,
  latitude: null,
  longitude: null,
  responsibilities: "",
  skillsRequired: "",
  benefits: "",
  publicationDate: "",
  expirationDate: "",
  isSaved: false,
  hasApplied: false,
  postulationStatus: "",
  createdAt: "",
  updatedAt: "",
};

const initialJobOfferFormState: JobOfferFormPayload = {
  jobModalityId: 0,
  jobTypeId: 0,
  title: "",
  description: "",
  salaryMin: null,
  salaryMax: null,
  salaryCurrency: "MXN",
  salaryPeriod: "monthly",
  showSalary: true,
  startTime: "09:00",
  endTime: "18:00",
  vacancies: 1,
  forStudents: true,
  forGraduates: true,
  forExternals: false,
  latitude: null,
  longitude: null,
  responsibilities: "",
  skillsRequired: "",
  benefits: "",
  publicationDate: "",
  expirationDate: "",
};

interface JobOfferPagination extends Pagination {
  search: string;
  statusId: number;
  companyId: number;
  audience: string;
  modalityId: number;
  typeId: number;
  minSalary: number;
  lat: number | null;
  lng: number | null;
  radiusKm: number;
}

const initialJobOfferPagination: JobOfferPagination = {
  ...initialPaginationState,
  search: "",
  statusId: 0,
  companyId: 0,
  audience: "",
  modalityId: 0,
  typeId: 0,
  minSalary: 0,
  lat: null,
  lng: null,
  radiusKm: 25,
};

export {
  initialJobOfferDetailState,
  initialJobOfferFormState,
  initialJobOfferPagination,
};
export type {
  JobOfferApprovalLog,
  JobOfferCompanySummary,
  JobOfferDetail,
  JobOfferFormPayload,
  JobOfferLanguage,
  JobOfferListItem,
  JobOfferPagination,
  JobOfferSkill,
  JobOfferVectorBenchmark,
  JobOfferViabilityCheck,
  JobOfferViabilityReport,
  SimilarJobOfferItem,
  SuggestedJobSkill,
  SuggestSkillsPayload,
};
