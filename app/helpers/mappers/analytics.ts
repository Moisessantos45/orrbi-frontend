const mapperLabelCountList = (raw: unknown): AnalyticsLabelCount[] => {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const obj = (item ?? {}) as Record<string, unknown>;
    return {
      label: getString(obj.label),
      count: getNumber(obj.count),
    };
  });
};

const mapperPeriodCountList = (raw: unknown): AnalyticsPeriodCount[] => {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const obj = (item ?? {}) as Record<string, unknown>;
    return {
      period: getString(obj.period),
      count: getNumber(obj.count),
    };
  });
};

const mapperStaffAnalyticsOverview = (
  data: Record<string, unknown>,
): StaffAnalyticsOverview => {
  return {
    totalCompanies: getNumber(data.total_companies),
    approvedCompanies: getNumber(data.approved_companies),
    pendingCompanies: getNumber(data.pending_companies),
    totalJobOffers: getNumber(data.total_job_offers),
    publishedJobOffers: getNumber(data.published_job_offers),
    pendingJobOffers: getNumber(data.pending_job_offers),
    totalCandidates: getNumber(data.total_candidates),
    studentsCount: getNumber(data.students_count),
    graduatesCount: getNumber(data.graduates_count),
    externalsCount: getNumber(data.externals_count),
    totalPostulations: getNumber(data.total_postulations),
    acceptedPostulations: getNumber(data.accepted_postulations),
    acceptanceRate: getNumber(data.acceptance_rate),
    companiesByStatus: mapperLabelCountList(data.companies_by_status),
    offersByStatus: mapperLabelCountList(data.offers_by_status),
    postulationsByStatus: mapperLabelCountList(data.postulations_by_status),
    candidatesByType: mapperLabelCountList(data.candidates_by_type),
  };
};

const mapperStaffAnalyticsTrends = (
  data: Record<string, unknown>,
): StaffAnalyticsTrends => {
  const granularity =
    getString(data.granularity) === "week" ? "week" : "month";
  return {
    granularity,
    from: getString(data.from),
    to: getString(data.to),
    jobOffers: mapperPeriodCountList(data.job_offers),
    postulations: mapperPeriodCountList(data.postulations),
    candidates: mapperPeriodCountList(data.candidates),
    companies: mapperPeriodCountList(data.companies),
  };
};

const mapperSkillGapItem = (data: Record<string, unknown>): SkillGapItem => {
  return {
    skillId: getNumber(data.skill_id),
    skillName: getString(data.skill_name),
    category: getString(data.category),
    demandCount: getNumber(data.demand_count),
    supplyCount: getNumber(data.supply_count),
    gap: getNumber(data.gap),
  };
};

const mapperSalaryStatItem = (
  data: Record<string, unknown>,
): SalaryStatItem => {
  return {
    label: getString(data.label),
    offerCount: getNumber(data.offer_count),
    avgMin: getNumber(data.avg_min),
    avgMax: getNumber(data.avg_max),
    minSalary: getNumber(data.min_salary),
    maxSalary: getNumber(data.max_salary),
  };
};

const mapperStaffGeoStats = (
  data: Record<string, unknown>,
): StaffGeoStats => {
  const rawRegions = Array.isArray(data.by_region) ? data.by_region : [];
  const rawPoints = Array.isArray(data.points) ? data.points : [];

  return {
    byRegion: rawRegions.map((item) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      return {
        stateName: getString(obj.state_name),
        cityName: getString(obj.city_name),
        offerCount: getNumber(obj.offer_count),
      };
    }),
    points: rawPoints.map((item) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      return {
        jobOfferId: getNumber(obj.job_offer_id),
        title: getString(obj.title),
        companyName: getString(obj.company_name),
        latitude: getNumber(obj.latitude),
        longitude: getNumber(obj.longitude),
      };
    }),
  };
};

const mapperCompanyAnalyticsOverview = (
  data: Record<string, unknown>,
): CompanyAnalyticsOverview => {
  return {
    companyId: getNumber(data.company_id),
    totalOffers: getNumber(data.total_offers),
    publishedOffers: getNumber(data.published_offers),
    pendingOffers: getNumber(data.pending_offers),
    closedOffers: getNumber(data.closed_offers),
    totalPostulations: getNumber(data.total_postulations),
    acceptedPostulations: getNumber(data.accepted_postulations),
    conversionRate: getNumber(data.conversion_rate),
    totalViews: getNumber(data.total_views),
    totalSaves: getNumber(data.total_saves),
    totalDismisses: getNumber(data.total_dismisses),
    offersByStatus: mapperLabelCountList(data.offers_by_status),
  };
};

const mapperCompanyAnalyticsFunnel = (
  data: Record<string, unknown>,
): CompanyAnalyticsFunnel => {
  return {
    companyId: getNumber(data.company_id),
    jobOfferId: getNullableNumber(data.job_offer_id),
    total: getNumber(data.total),
    stages: mapperLabelCountList(data.stages),
  };
};

const mapperCompanyAnalyticsTrends = (
  data: Record<string, unknown>,
): CompanyAnalyticsTrends => {
  const granularity =
    getString(data.granularity) === "week" ? "week" : "month";
  return {
    companyId: getNumber(data.company_id),
    granularity,
    from: getString(data.from),
    to: getString(data.to),
    postulations: mapperPeriodCountList(data.postulations),
    views: mapperPeriodCountList(data.views),
    saves: mapperPeriodCountList(data.saves),
  };
};

export {
  mapperCompanyAnalyticsFunnel,
  mapperCompanyAnalyticsOverview,
  mapperCompanyAnalyticsTrends,
  mapperSalaryStatItem,
  mapperSkillGapItem,
  mapperStaffAnalyticsOverview,
  mapperStaffAnalyticsTrends,
  mapperStaffGeoStats,
};
