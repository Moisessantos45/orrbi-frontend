interface CompanyProfile {
  id?: number;
  createdById: number;
  memberRole: string;
  status: BaseEntity;
  reviewedAt: string;
  reviewNotes: string;
  commercialName: string;
  legalName: string;
  taxId: string;
  description: string;
  phone: string;
  email: string;
  website: string;
  countryId: number;
  countryName: string;
  stateId: number;
  stateName: string;
  cityId: number;
  cityName: string;
  street: string;
  externalNumber: string;
  sector: string;
  typeOrganization: string;
  mission: string;
  vision: string;
  linkedinUrl: string;
  logoUrl: string;
  responsibleFirstName: string;
  responsibleLastName: string;
  responsiblePhone: string;
  responsibleEmail: string;
  responsiblePosition: string;
  responsibleLinkedin: string;
  createdAt: string;
  updatedAt: string;
}

interface CompanyApprovalLog {
  id: number;
  companyId: number;
  fromStatusName: string;
  toStatusName: string;
  reviewedByEmail: string;
  reviewedByName: string;
  comment: string;
  createdAt: string;
}

interface CompanyMember {
  id: number;
  companyId: number;
  authId: number;
  email: string;
  role: string;
  active: boolean;
  createdAt: string;
}

const initialCompanyProfileState: CompanyProfile = {
  id: undefined,
  createdById: 0,
  memberRole: "",
  status: { id: 0, name: "" },
  reviewedAt: "",
  reviewNotes: "",
  commercialName: "",
  legalName: "",
  taxId: "",
  description: "",
  phone: "",
  email: "",
  website: "",
  countryId: 0,
  countryName: "",
  stateId: 0,
  stateName: "",
  cityId: 0,
  cityName: "",
  street: "",
  externalNumber: "",
  sector: "",
  typeOrganization: "",
  mission: "",
  vision: "",
  linkedinUrl: "",
  logoUrl: "",
  responsibleFirstName: "",
  responsibleLastName: "",
  responsiblePhone: "",
  responsibleEmail: "",
  responsiblePosition: "",
  responsibleLinkedin: "",
  createdAt: "",
  updatedAt: "",
};

export { initialCompanyProfileState };
export type { CompanyApprovalLog, CompanyMember, CompanyProfile };
