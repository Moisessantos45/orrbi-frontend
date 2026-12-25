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

interface MatchExplainSkills {
  matchedMandatory: string[];
  missingMandatory: string[];
  matchedNiceToHave: string[];
  missingNiceToHave: string[];
}

interface MatchExplainLanguage {
  languageName: string;
  requiredLevel: string;
  candidateLevel: string;
  meetsRequirement: boolean;
}

interface MatchExplainPreferences {
  modalityMatch: boolean;
  jobTypeMatch: boolean;
  salaryMatch: boolean;
  expectedSalary: number | null;
  offerSalaryMin: number | null;
  offerSalaryMax: number | null;
}

interface MatchExplanation {
  vectorScore: number;
  skillsScore: number;
  languageScore: number;
  preferenceScore: number;
  matchScore: number;
  audienceEligible: boolean;
  skills: MatchExplainSkills;
  languages: MatchExplainLanguage[];
  preferences: MatchExplainPreferences;
  highlights: string[];
  gaps: string[];
}

interface SkillRecommendationItem {
  skillId: number;
  skillName: string;
  category: string;
  offersUnlocked: number;
  mandatoryInOffers: number;
  niceToHaveInOffers: number;
  impactScore: number;
}

interface SkillRecommendationsResult {
  analyzedOffers: number;
  recommendations: SkillRecommendationItem[];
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

const initialMatchExplanationState: MatchExplanation = {
  vectorScore: 0,
  skillsScore: 0,
  languageScore: 0,
  preferenceScore: 0,
  matchScore: 0,
  audienceEligible: true,
  skills: {
    matchedMandatory: [],
    missingMandatory: [],
    matchedNiceToHave: [],
    missingNiceToHave: [],
  },
  languages: [],
  preferences: {
    modalityMatch: false,
    jobTypeMatch: false,
    salaryMatch: false,
    expectedSalary: null,
    offerSalaryMin: null,
    offerSalaryMax: null,
  },
  highlights: [],
  gaps: [],
};

const initialSkillRecommendationsState: SkillRecommendationsResult = {
  analyzedOffers: 0,
  recommendations: [],
};

export {
  initialMatchExplanationState,
  initialMatchFeedPagination,
  initialSkillRecommendationsState,
};
export type {
  MatchExplainLanguage,
  MatchExplainPreferences,
  MatchExplainSkills,
  MatchExplanation,
  MatchFeedItem,
  MatchFeedPagination,
  MatchInteractionAction,
  SavedJobOfferItem,
  SkillRecommendationItem,
  SkillRecommendationsResult,
  SuggestedCandidateItem,
};
