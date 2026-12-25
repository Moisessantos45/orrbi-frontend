type AnalyticsGranularity = "month" | "week";
type AnalyticsSalaryGroupBy = "modality" | "job_type" | "sector";

interface AnalyticsLabelCount {
  label: string;
  count: number;
}

interface AnalyticsPeriodCount {
  period: string;
  count: number;
}

interface StaffAnalyticsOverview {
  totalCompanies: number;
  approvedCompanies: number;
  pendingCompanies: number;
  totalJobOffers: number;
  publishedJobOffers: number;
  pendingJobOffers: number;
  totalCandidates: number;
  studentsCount: number;
  graduatesCount: number;
  externalsCount: number;
  totalPostulations: number;
  acceptedPostulations: number;
  acceptanceRate: number;
  companiesByStatus: AnalyticsLabelCount[];
  offersByStatus: AnalyticsLabelCount[];
  postulationsByStatus: AnalyticsLabelCount[];
  candidatesByType: AnalyticsLabelCount[];
}

interface StaffAnalyticsTrends {
  granularity: AnalyticsGranularity;
  from: string;
  to: string;
  jobOffers: AnalyticsPeriodCount[];
  postulations: AnalyticsPeriodCount[];
  candidates: AnalyticsPeriodCount[];
  companies: AnalyticsPeriodCount[];
}

interface SkillGapItem {
  skillId: number;
  skillName: string;
  category: string;
  demandCount: number;
  supplyCount: number;
  gap: number;
}

interface SalaryStatItem {
  label: string;
  offerCount: number;
  avgMin: number;
  avgMax: number;
  minSalary: number;
  maxSalary: number;
}

interface StaffGeoRegionItem {
  stateName: string;
  cityName: string;
  offerCount: number;
}

interface StaffGeoPointItem {
  jobOfferId: number;
  title: string;
  companyName: string;
  latitude: number;
  longitude: number;
}

interface StaffGeoStats {
  byRegion: StaffGeoRegionItem[];
  points: StaffGeoPointItem[];
}

interface CompanyAnalyticsOverview {
  companyId: number;
  totalOffers: number;
  publishedOffers: number;
  pendingOffers: number;
  closedOffers: number;
  totalPostulations: number;
  acceptedPostulations: number;
  conversionRate: number;
  totalViews: number;
  totalSaves: number;
  totalDismisses: number;
  offersByStatus: AnalyticsLabelCount[];
}

interface CompanyAnalyticsFunnel {
  companyId: number;
  jobOfferId: number | null;
  total: number;
  stages: AnalyticsLabelCount[];
}

interface CompanyAnalyticsTrends {
  companyId: number;
  granularity: AnalyticsGranularity;
  from: string;
  to: string;
  postulations: AnalyticsPeriodCount[];
  views: AnalyticsPeriodCount[];
  saves: AnalyticsPeriodCount[];
}

const initialStaffAnalyticsOverviewState: StaffAnalyticsOverview = {
  totalCompanies: 0,
  approvedCompanies: 0,
  pendingCompanies: 0,
  totalJobOffers: 0,
  publishedJobOffers: 0,
  pendingJobOffers: 0,
  totalCandidates: 0,
  studentsCount: 0,
  graduatesCount: 0,
  externalsCount: 0,
  totalPostulations: 0,
  acceptedPostulations: 0,
  acceptanceRate: 0,
  companiesByStatus: [],
  offersByStatus: [],
  postulationsByStatus: [],
  candidatesByType: [],
};

const initialStaffAnalyticsTrendsState: StaffAnalyticsTrends = {
  granularity: "month",
  from: "",
  to: "",
  jobOffers: [],
  postulations: [],
  candidates: [],
  companies: [],
};

const initialStaffGeoStatsState: StaffGeoStats = {
  byRegion: [],
  points: [],
};

const initialCompanyAnalyticsOverviewState: CompanyAnalyticsOverview = {
  companyId: 0,
  totalOffers: 0,
  publishedOffers: 0,
  pendingOffers: 0,
  closedOffers: 0,
  totalPostulations: 0,
  acceptedPostulations: 0,
  conversionRate: 0,
  totalViews: 0,
  totalSaves: 0,
  totalDismisses: 0,
  offersByStatus: [],
};

const initialCompanyAnalyticsFunnelState: CompanyAnalyticsFunnel = {
  companyId: 0,
  jobOfferId: null,
  total: 0,
  stages: [],
};

const initialCompanyAnalyticsTrendsState: CompanyAnalyticsTrends = {
  companyId: 0,
  granularity: "month",
  from: "",
  to: "",
  postulations: [],
  views: [],
  saves: [],
};

export {
  initialCompanyAnalyticsFunnelState,
  initialCompanyAnalyticsOverviewState,
  initialCompanyAnalyticsTrendsState,
  initialStaffAnalyticsOverviewState,
  initialStaffAnalyticsTrendsState,
  initialStaffGeoStatsState,
};
export type {
  AnalyticsGranularity,
  AnalyticsLabelCount,
  AnalyticsPeriodCount,
  AnalyticsSalaryGroupBy,
  CompanyAnalyticsFunnel,
  CompanyAnalyticsOverview,
  CompanyAnalyticsTrends,
  SalaryStatItem,
  SkillGapItem,
  StaffAnalyticsOverview,
  StaffAnalyticsTrends,
  StaffGeoPointItem,
  StaffGeoRegionItem,
  StaffGeoStats,
};
