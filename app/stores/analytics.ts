export const useAnalyticsStore = defineStore("analytics", () => {
  const { exec: execOverview, loading: overviewLoading } = useApiResult();
  const { exec: execTrends, loading: trendsLoading } = useApiResult();
  const { exec: execSkillsGap, loading: skillsGapLoading } = useApiResult();
  const { exec: execSalaries, loading: salariesLoading } = useApiResult();
  const { exec: execGeo, loading: geoLoading } = useApiResult();
  const { exec: execFunnel, loading: funnelLoading } = useApiResult();

  const staffOverview = ref<StaffAnalyticsOverview>(
    structuredClone(initialStaffAnalyticsOverviewState),
  );
  const staffTrends = ref<StaffAnalyticsTrends>(
    structuredClone(initialStaffAnalyticsTrendsState),
  );
  const staffSkillsGap = ref<SkillGapItem[]>([]);
  const staffSalaries = ref<SalaryStatItem[]>([]);
  const staffGeo = ref<StaffGeoStats>(
    structuredClone(initialStaffGeoStatsState),
  );

  const companyOverview = ref<CompanyAnalyticsOverview>(
    structuredClone(initialCompanyAnalyticsOverviewState),
  );
  const companyFunnel = ref<CompanyAnalyticsFunnel>(
    structuredClone(initialCompanyAnalyticsFunnelState),
  );
  const companyTrends = ref<CompanyAnalyticsTrends>(
    structuredClone(initialCompanyAnalyticsTrendsState),
  );

  const resetState = () => {
    staffOverview.value = structuredClone(initialStaffAnalyticsOverviewState);
    staffTrends.value = structuredClone(initialStaffAnalyticsTrendsState);
    staffSkillsGap.value = [];
    staffSalaries.value = [];
    staffGeo.value = structuredClone(initialStaffGeoStatsState);
    companyOverview.value = structuredClone(
      initialCompanyAnalyticsOverviewState,
    );
    companyFunnel.value = structuredClone(initialCompanyAnalyticsFunnelState);
    companyTrends.value = structuredClone(initialCompanyAnalyticsTrendsState);
  };

  const getStaffOverview = async () => {
    return await execOverview(() => apiAuth.get("/analytics/staff/overview"), {
      mapper(res) {
        const extracted = res.data?.data ?? {};
        return mapperStaffAnalyticsOverview(extracted);
      },
      onSuccess: (data) => {
        staffOverview.value = data;
      },
      onError: (_) => {},
    });
  };

  const getStaffTrends = async (filters?: {
    from?: string;
    to?: string;
    granularity?: AnalyticsGranularity;
  }) => {
    const params: Record<string, unknown> = {};
    if (filters?.from) params.from = filters.from;
    if (filters?.to) params.to = filters.to;
    if (filters?.granularity) params.granularity = filters.granularity;

    return await execTrends(
      () => apiAuth.get("/analytics/staff/trends", { params }),
      {
        mapper(res) {
          const extracted = res.data?.data ?? {};
          return mapperStaffAnalyticsTrends(extracted);
        },
        onSuccess: (data) => {
          staffTrends.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  const getStaffSkillsGap = async (filters?: {
    facultyId?: number;
    careerId?: number;
    limit?: number;
  }) => {
    const params: Record<string, unknown> = {};
    if (filters?.facultyId) params.faculty_id = filters.facultyId;
    if (filters?.careerId) params.career_id = filters.careerId;
    if (filters?.limit) params.limit = filters.limit;

    return await execSkillsGap(
      () => apiAuth.get("/analytics/staff/skills-gap", { params }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          return list.map(mapperSkillGapItem);
        },
        onSuccess: (data) => {
          staffSkillsGap.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  const getStaffSalaries = async (
    groupBy: AnalyticsSalaryGroupBy = "modality",
  ) => {
    return await execSalaries(
      () =>
        apiAuth.get("/analytics/staff/salaries", {
          params: { group_by: groupBy },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          return list.map(mapperSalaryStatItem);
        },
        onSuccess: (data) => {
          staffSalaries.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  const getStaffGeo = async (limit = 100) => {
    return await execGeo(
      () => apiAuth.get("/analytics/staff/geo", { params: { limit } }),
      {
        mapper(res) {
          const extracted = res.data?.data ?? {};
          return mapperStaffGeoStats(extracted);
        },
        onSuccess: (data) => {
          staffGeo.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  const getCompanyOverview = async () => {
    return await execOverview(
      () => apiAuth.get("/analytics/company/overview"),
      {
        mapper(res) {
          const extracted = res.data?.data ?? {};
          return mapperCompanyAnalyticsOverview(extracted);
        },
        onSuccess: (data) => {
          companyOverview.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  const getCompanyFunnel = async (jobOfferId?: number) => {
    const params: Record<string, unknown> = {};
    if (jobOfferId && jobOfferId > 0) params.job_offer_id = jobOfferId;

    return await execFunnel(
      () => apiAuth.get("/analytics/company/funnel", { params }),
      {
        mapper(res) {
          const extracted = res.data?.data ?? {};
          return mapperCompanyAnalyticsFunnel(extracted);
        },
        onSuccess: (data) => {
          companyFunnel.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  const getCompanyTrends = async (filters?: {
    from?: string;
    to?: string;
    granularity?: AnalyticsGranularity;
  }) => {
    const params: Record<string, unknown> = {};
    if (filters?.from) params.from = filters.from;
    if (filters?.to) params.to = filters.to;
    if (filters?.granularity) params.granularity = filters.granularity;

    return await execTrends(
      () => apiAuth.get("/analytics/company/trends", { params }),
      {
        mapper(res) {
          const extracted = res.data?.data ?? {};
          return mapperCompanyAnalyticsTrends(extracted);
        },
        onSuccess: (data) => {
          companyTrends.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  return {
    staffOverview,
    staffTrends,
    staffSkillsGap,
    staffSalaries,
    staffGeo,
    companyOverview,
    companyFunnel,
    companyTrends,
    overviewLoading,
    trendsLoading,
    skillsGapLoading,
    salariesLoading,
    geoLoading,
    funnelLoading,
    resetState,
    getStaffOverview,
    getStaffTrends,
    getStaffSkillsGap,
    getStaffSalaries,
    getStaffGeo,
    getCompanyOverview,
    getCompanyFunnel,
    getCompanyTrends,
  };
});
