interface AcademicProfile {
  id?: number;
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

interface CandidateProfile {
  id?: number;
  authId: number;
  email: string;
  candidateType: string;
  firstName: string;
  lastName: string;
  countryId: number;
  countryName: string;
  stateId: number;
  stateName: string;
  cityId: number;
  cityName: string;
  curp: string;
  immigrationNumber: string;
  phone: string;
  cellPhone: string;
  sex: string;
  birthDate: string;
  street: string;
  externalNumber: string;
  internalNumber: string;
  description: string;
  linkedinUrl: string;
  avatarUrl: string;
  curriculumVitaeUrl: string;
  preferredModalityId: number | null;
  preferredJobTypeId: number | null;
  expectedSalary: number | null;
  receiveRecommendations: boolean;
  academicProfile: AcademicProfile | null;
}

interface CandidateSkill {
  id: number;
  skillId: number;
  skillName: string;
  category: string;
  level: number;
}

interface CandidateLanguage {
  id: number;
  languageId: number;
  languageName: string;
  level: string;
  levelRank: number;
}

interface CandidateTrajectory {
  id: number;
  title: string;
  companyName: string;
  position: string;
  description: string;
  startDate: string;
  endDate: string;
}

const initialAcademicProfileState: AcademicProfile = {
  id: undefined,
  campusId: 0,
  campusName: "",
  facultyId: 0,
  facultyName: "",
  careerId: 0,
  careerName: "",
  keyUnique: "",
  semester: null,
  graduationYear: null,
};

const initialCandidateProfileState: CandidateProfile = {
  id: undefined,
  authId: 0,
  email: "",
  candidateType: "",
  firstName: "",
  lastName: "",
  countryId: 0,
  countryName: "",
  stateId: 0,
  stateName: "",
  cityId: 0,
  cityName: "",
  curp: "",
  immigrationNumber: "",
  phone: "",
  cellPhone: "",
  sex: "",
  birthDate: "",
  street: "",
  externalNumber: "",
  internalNumber: "",
  description: "",
  linkedinUrl: "",
  avatarUrl: "",
  curriculumVitaeUrl: "",
  preferredModalityId: null,
  preferredJobTypeId: null,
  expectedSalary: null,
  receiveRecommendations: false,
  academicProfile: null,
};

const initialCandidateTrajectoryState: CandidateTrajectory = {
  id: 0,
  title: "",
  companyName: "",
  position: "",
  description: "",
  startDate: "",
  endDate: "",
};

export {
  initialAcademicProfileState,
  initialCandidateProfileState,
  initialCandidateTrajectoryState,
};
export type {
  AcademicProfile,
  CandidateLanguage,
  CandidateProfile,
  CandidateSkill,
  CandidateTrajectory,
};
