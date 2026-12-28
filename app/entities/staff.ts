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

export {
  initialRegisterStaffCompanyState,
  initialRegisterStaffState,
  initialStaffCompanyDetailState,
  initialStaffCompanyPagination,
  initialStaffProfileState,
  initialUpdateStaffCompanyState,
};
export type {
  RegisterStaffCompanyPayload,
  RegisterStaffPayload,
  StaffCompanyDetail,
  StaffCompanyListItem,
  StaffCompanyPagination,
  StaffProfile,
  UpdateStaffCompanyPayload,
};
