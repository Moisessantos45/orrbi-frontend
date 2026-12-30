interface StaffProfile {
  id?: number;
  authId: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  avatarUrl: string;
  role: BaseEntity;
  status: BaseEntity;
  position: BaseEntity;
  campus: BaseEntity;
  createdAt: string;
  updatedAt: string;
}

interface StaffCompanyListItem {
  id: number;
  commercialName: string;
  legalName: string;
  taxId: string;
  email: string;
  sector: string;
  statusId: number;
  statusName: string;
  logoUrl: string;
  reviewedAt: string;
  createdAt: string;
}

interface StaffCompanyDetail extends CompanyProfile {
  createdByEmail: string;
  reviewedById: number | null;
  reviewedByName: string;
}

interface StaffCompanyPagination extends Pagination {
  statusId: number;
  search: string;
}

interface RegisterStaffPayload {
  email: string;
  password: string;
  role: string;
  firstName: string;
  lastName: string;
  positionId: number;
  campusId: number | null;
  phone: string;
}

interface RegisterStaffCompanyPayload {
  email: string;
  password: string;
  commercialName: string;
  legalName: string;
  taxId: string;
  description: string;
  phone: string;
  companyEmail: string;
  website: string;
  countryId: number;
  stateId: number;
  cityId: number;
  street: string;
  externalNumber: string;
  sector: string;
  typeOrganization: string;
  mission: string;
  vision: string;
  linkedinUrl: string;
  responsibleFirstName: string;
  responsibleLastName: string;
  responsiblePhone: string;
  responsibleEmail: string;
  responsiblePosition: string;
  responsibleLinkedin: string;
  approvalComment: string;
}

interface UpdateStaffCompanyPayload {
  commercialName: string;
  legalName: string;
  taxId: string;
  description: string;
  phone: string;
  companyEmail: string;
  website: string;
  countryId: number;
  stateId: number;
  cityId: number;
  street: string;
  externalNumber: string;
  sector: string;
  typeOrganization: string;
  mission: string;
  vision: string;
  linkedinUrl: string;
  responsibleFirstName: string;
  responsibleLastName: string;
  responsiblePhone: string;
  responsibleEmail: string;
  responsiblePosition: string;
  responsibleLinkedin: string;
}

const initialStaffProfileState: StaffProfile = {
  id: undefined,
  authId: 0,
  email: "",
  firstName: "",
  lastName: "",
  phone: "",
  avatarUrl: "",
  role: { id: 0, name: "" },
  status: { id: 0, name: "" },
  position: { id: 0, name: "" },
  campus: { id: 0, name: "" },
  createdAt: "",
  updatedAt: "",
};

const initialRegisterStaffState: RegisterStaffPayload = {
  email: "",
  password: "",
  role: "coordinator",
  firstName: "",
  lastName: "",
  positionId: 0,
  campusId: null,
  phone: "",
};

const initialRegisterStaffCompanyState: RegisterStaffCompanyPayload = {
  email: "",
  password: "",
  commercialName: "",
  legalName: "",
  taxId: "",
  description: "",
  phone: "",
  companyEmail: "",
  website: "",
  countryId: 0,
  stateId: 0,
  cityId: 0,
  street: "",
  externalNumber: "",
  sector: "",
  typeOrganization: "",
  mission: "",
  vision: "",
  linkedinUrl: "",
  responsibleFirstName: "",
  responsibleLastName: "",
  responsiblePhone: "",
  responsibleEmail: "",
  responsiblePosition: "",
  responsibleLinkedin: "",
  approvalComment: "",
};

const initialUpdateStaffCompanyState: UpdateStaffCompanyPayload = {
  commercialName: "",
  legalName: "",
  taxId: "",
  description: "",
  phone: "",
  companyEmail: "",
  website: "",
  countryId: 0,
  stateId: 0,
  cityId: 0,
  street: "",
  externalNumber: "",
  sector: "",
  typeOrganization: "",
  mission: "",
  vision: "",
  linkedinUrl: "",
  responsibleFirstName: "",
  responsibleLastName: "",
  responsiblePhone: "",
  responsibleEmail: "",
  responsiblePosition: "",
  responsibleLinkedin: "",
};

const initialStaffCompanyDetailState: StaffCompanyDetail = {
  ...initialCompanyProfileState,
  createdByEmail: "",
  reviewedById: null,
  reviewedByName: "",
};

const initialStaffCompanyPagination: StaffCompanyPagination = {
  ...initialPaginationState,
  statusId: 0,
  search: "",
};

interface StaffCandidateAcademic {
  id: number;
  campusId: number;
  campusName: string;
  facultyId: number;
  facultyName: string;
  careerId: number;
  careerName: string;
  keyUnique: string;
  semester: number | null;
  graduationYear: number | null;
}

interface StaffCandidateListItem {
  authId: number;
  candidateProfileId: number;
  email: string;
  fullProfile: boolean;
  candidateType: string;
  firstName: string;
  lastName: string;
  keyUnique: string;
  careerName: string;
  semester: number | null;
  graduationYear: number | null;
  statusId: number;
  statusName: string;
  avatarUrl: string;
  createdAt: string;
}

interface StaffCandidateDetail {
  authId: number;
  candidateProfileId: number;
  email: string;
  fullProfile: boolean;
  emailConfirmed: boolean;
  candidateType: string;
  firstName: string;
  lastName: string;
  curp: string;
  immigrationNumber: string;
  phone: string;
  cellPhone: string;
  sex: string;
  birthDate: string;
  description: string;
  linkedinUrl: string;
  countryId: number | null;
  countryName: string;
  stateId: number | null;
  stateName: string;
  cityId: number | null;
  cityName: string;
  avatarUrl: string;
  curriculumVitaeUrl: string;
  status: BaseEntity;
  academicProfile: StaffCandidateAcademic | null;
  createdAt: string;
  updatedAt: string;
}

interface StaffCandidatePagination extends Pagination {
  q: string;
  candidateType: string;
  statusId: number;
}

interface StaffCandidateAcademicInput {
  campusId: number;
  facultyId: number;
  careerId: number;
  keyUnique: string;
}

interface ChangeCandidateTypePayload {
  targetType: string;
  graduationYear: number | null;
  semester: number | null;
  notes: string;
  academic: StaffCandidateAcademicInput | null;
}

interface StaffCandidateTypeLog {
  id: number;
  authId: number;
  fromType: string;
  toType: string;
  changedById: number;
  changedByEmail: string;
  changedByName: string;
  graduationYear: number | null;
  semester: number | null;
  notes: string;
  createdAt: string;
}

const initialStaffCandidatePagination: StaffCandidatePagination = {
  ...initialPaginationState,
  q: "",
  candidateType: "",
  statusId: 0,
};

const initialStaffCandidateAcademicInput: StaffCandidateAcademicInput = {
  campusId: 0,
  facultyId: 0,
  careerId: 0,
  keyUnique: "",
};

const initialChangeCandidateTypeState: ChangeCandidateTypePayload = {
  targetType: "",
  graduationYear: null,
  semester: null,
  notes: "",
  academic: null,
};

interface StaffLoginLogItem {
  id: number;
  authId: number | null;
  email: string;
  roleName: string;
  platform: string;
  ipAddress: string;
  userAgent: string;
  success: boolean;
  failureReason: string;
  createdAt: string;
}

interface StaffLoginLogPagination extends Pagination {
  q: string;
  role: string;
  success: string;
  platform: string;
  from: string;
  to: string;
  authId: number;
}

const initialStaffLoginLogPagination: StaffLoginLogPagination = {
  ...initialPaginationState,
  q: "",
  role: "",
  success: "",
  platform: "",
  from: "",
  to: "",
  authId: 0,
};

export {
  initialChangeCandidateTypeState,
  initialRegisterStaffCompanyState,
  initialRegisterStaffState,
  initialStaffCandidateAcademicInput,
  initialStaffCandidatePagination,
  initialStaffCompanyDetailState,
  initialStaffCompanyPagination,
  initialStaffLoginLogPagination,
  initialStaffProfileState,
  initialUpdateStaffCompanyState,
};
export type {
  ChangeCandidateTypePayload,
  RegisterStaffCompanyPayload,
  RegisterStaffPayload,
  StaffCandidateAcademic,
  StaffCandidateAcademicInput,
  StaffCandidateDetail,
  StaffCandidateListItem,
  StaffCandidatePagination,
  StaffCandidateTypeLog,
  StaffCompanyDetail,
  StaffCompanyListItem,
  StaffCompanyPagination,
  StaffLoginLogItem,
  StaffLoginLogPagination,
  StaffProfile,
  UpdateStaffCompanyPayload,
};
