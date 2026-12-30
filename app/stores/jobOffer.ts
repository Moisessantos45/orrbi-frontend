export const useJobOfferStore = defineStore("jobOffer", () => {
  const { exec, loading } = useApiResult();
  const { exec: execSub, loading: subLoading } = useApiResult();
  const { exec: execDetail, loading: detailLoading } = useApiResult();
  const { exec: execSuggest, loading: suggestLoading } = useApiResult();
  const { exec: execSimilar, loading: similarLoading } = useApiResult();
  const { exec: execViability, loading: viabilityLoading } = useApiResult();

  const publicOffers = ref<JobOfferListItem[]>([]);
  const publicPaginated = reactive<JobOfferPagination>(
    structuredClone(initialJobOfferPagination),
  );
  const myOffers = ref<JobOfferListItem[]>([]);
  const myPaginated = reactive<JobOfferPagination>(
    structuredClone(initialJobOfferPagination),
  );
  const staffOffers = ref<JobOfferListItem[]>([]);
  const staffPaginated = reactive<JobOfferPagination>(
    structuredClone(initialJobOfferPagination),
  );

  const currentOffer = ref<JobOfferDetail>(
    structuredClone(initialJobOfferDetailState),
  );
  const offerEditor = reactive<JobOfferFormPayload>(
    structuredClone(initialJobOfferFormState),
  );
  const offerDetail = ref<JobOfferDetail | null>(null);
  const offerSkills = ref<JobOfferSkill[]>([]);
  const offerLanguages = ref<JobOfferLanguage[]>([]);
  const suggestedSkills = ref<SuggestedJobSkill[]>([]);
  const similarOffers = ref<SimilarJobOfferItem[]>([]);
  const evaluateReport = ref<JobOfferViabilityReport | null>(null);
  const viabilityReport = ref<JobOfferViabilityReport | null>(null);
  const approvalLogs = ref<JobOfferApprovalLog[]>([]);
  const logsPagination = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );

  const getOptionalAuthClient = () => {
    const authStore = useAuthStore();
    return authStore.authenticated && authStore.getToken()
      ? apiAuth
      : apiPublic;
  };

  const getPublicJobOffers = async () => {
    const params: Record<string, unknown> = {
      page: publicPaginated.page,
      page_size: publicPaginated.pageSize,
    };
    if (publicPaginated.audience) params.audience = publicPaginated.audience;
    if (publicPaginated.modalityId) params.modality_id = publicPaginated.modalityId;
    if (publicPaginated.typeId) params.type_id = publicPaginated.typeId;
    if (publicPaginated.minSalary) params.min_salary = publicPaginated.minSalary;
    if (publicPaginated.search.trim()) params.search = publicPaginated.search.trim();
    if (publicPaginated.lat !== null && publicPaginated.lng !== null) {
      params.lat = publicPaginated.lat;
      params.lng = publicPaginated.lng;
      params.radius_km = publicPaginated.radiusKm || 25;
    }

    const client = getOptionalAuthClient();
    return await exec(() => client.get("/job-offers", { params }), {
      mapper(res) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const meta = res.data?.paginate
          ? mapperPagination(res.data.paginate)
          : structuredClone(initialPaginationState);
        return {
          items: list.map(mapperJobOfferListItem),
          meta,
        };
      },
      onSuccess: ({ items, meta }) => {
        publicOffers.value = items;
        Object.assign(publicPaginated, meta);
      },
      onError: (_) => {},
    });
  };

  const getJobOfferById = async (id: number) => {
    const client = getOptionalAuthClient();
    return await exec(() => client.get(`/job-offers/${id}`), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error("No se encontró la vacante.");
        }
        return mapperJobOfferDetail(extractedData);
      },
      onSuccess: (data) => {
        currentOffer.value = data;
      },
      onError: (_) => {},
    });
  };

  const resetOfferEditor = () => {
    Object.assign(offerEditor, structuredClone(initialJobOfferFormState));
  };

  const loadJobOfferForEdit = async (id: number) => {
    resetOfferEditor();
    const client = getOptionalAuthClient();
    return await execDetail(() => client.get(`/job-offers/${id}`), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error("No se encontró la vacante.");
        }
        return mapperJobOfferDetail(extractedData);
      },
      onSuccess: (data) => {
        currentOffer.value = data;
        Object.assign(offerEditor, mapperJobOfferDetailToFormPayload(data));
      },
      onError: (_) => {},
    });
  };

  const getOfferDetailById = async (id: number) => {
    offerDetail.value = null;
    return await execDetail(() => apiPublic.get(`/job-offers/${id}`), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error("No se encontró la vacante.");
        }
        return mapperJobOfferDetail(extractedData);
      },
      onSuccess: (data) => {
        offerDetail.value = data;
      },
      onError: (_) => {},
    });
  };

  const getOfferSkills = async (id: number) => {
    return await execSub(() => apiPublic.get(`/job-offers/${id}/skills`), {
      mapper(res) {
        const extractedData = res.data?.data ?? [];
        return extractedData.map(mapperJobOfferSkill);
      },
      onSuccess: (data) => {
        offerSkills.value = data;
      },
      onError: (_) => {},
    });
  };

  const getOfferLanguages = async (id: number) => {
    return await execSub(() => apiPublic.get(`/job-offers/${id}/languages`), {
      mapper(res) {
        const extractedData = res.data?.data ?? [];
        return extractedData.map(mapperJobOfferLanguage);
      },
      onSuccess: (data) => {
        offerLanguages.value = data;
      },
      onError: (_) => {},
    });
  };

  const getMyJobOffers = async () => {
    const params: Record<string, unknown> = {
      page: myPaginated.page,
      page_size: myPaginated.pageSize,
    };
    if (myPaginated.statusId) params.status_id = myPaginated.statusId;
    if (myPaginated.search.trim()) params.search = myPaginated.search.trim();

    return await exec(() => apiAuth.get("/job-offers/mine", { params }), {
      mapper(res) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const meta = res.data?.paginate
          ? mapperPagination(res.data.paginate)
          : structuredClone(initialPaginationState);
        return {
          items: list.map(mapperJobOfferListItem),
          meta,
        };
      },
      onSuccess: ({ items, meta }) => {
        myOffers.value = items;
        Object.assign(myPaginated, meta);
      },
      onError: (_) => {},
    });
  };

  const createJobOffer = async (payload: JobOfferFormPayload) => {
    return await execSub(
      () => apiAuth.post("/job-offers", jobOfferToJson(payload)),
      {
        mapper: (res) =>
          res.data?.message ??
          "Vacante creada y enviada a revisión exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const updateJobOffer = async (id: number, payload: JobOfferFormPayload) => {
    return await execSub(
      () => apiAuth.patch(`/job-offers/${id}`, jobOfferToJson(payload)),
      {
        mapper: (res) => res.data?.message ?? "Vacante actualizada exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const resubmitJobOffer = async (id: number, comment?: string) => {
    const body = comment?.trim() ? { comment: comment.trim() } : {};
    return await execSub(
      () => apiAuth.post(`/job-offers/${id}/resubmit`, body),
      {
        mapper: (res) =>
          res.data?.message ?? "Vacante reenviada a revisión exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const closeJobOffer = async (id: number, comment?: string) => {
    const body = comment?.trim() ? { comment: comment.trim() } : {};
    return await execSub(
      () => apiAuth.patch(`/job-offers/${id}/close`, body),
      {
        mapper: (res) => res.data?.message ?? "Vacante cerrada exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const getMyOfferApprovalLogs = async (id: number, page = 1, pageSize = 10) => {
    return await execSub(
      () =>
        apiAuth.get(`/job-offers/${id}/approval-logs`, {
          params: { page, page_size: pageSize },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const paginate = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperJobOfferApprovalLog),
            paginate,
          };
        },
        onSuccess: ({ items, paginate }) => {
          approvalLogs.value = items;
          Object.assign(logsPagination, paginate);
        },
        onError: (_) => {},
      },
    );
  };

  const addOfferSkill = async (
    jobOfferId: number,
    skillId: number,
    isMandatory: boolean,
  ) => {
    const result = await execSub(
      () =>
        apiAuth.post(`/job-offers/${jobOfferId}/skills`, {
          skill_id: skillId,
          is_mandatory: isMandatory,
        }),
      {
        mapper: (res) => res.data?.message ?? "Habilidad agregada.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
    if (result.isSuccess) await getOfferSkills(jobOfferId);
    return result;
  };

  const deleteOfferSkill = async (jobOfferId: number, skillId: number) => {
    const result = await execSub(
      () => apiAuth.delete(`/job-offers/${jobOfferId}/skills/${skillId}`),
      {
        mapper: (res) => res.data?.message ?? "Habilidad eliminada.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
    if (result.isSuccess) await getOfferSkills(jobOfferId);
    return result;
  };

  const addOfferLanguage = async (
    jobOfferId: number,
    languageId: number,
    minLevel: string,
  ) => {
    const result = await execSub(
      () =>
        apiAuth.post(`/job-offers/${jobOfferId}/languages`, {
          language_id: languageId,
          min_level: minLevel,
        }),
      {
        mapper: (res) => res.data?.message ?? "Idioma agregado.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
    if (result.isSuccess) await getOfferLanguages(jobOfferId);
    return result;
  };

  const deleteOfferLanguage = async (jobOfferId: number, languageId: number) => {
    const result = await execSub(
      () => apiAuth.delete(`/job-offers/${jobOfferId}/languages/${languageId}`),
      {
        mapper: (res) => res.data?.message ?? "Idioma eliminado.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
    if (result.isSuccess) await getOfferLanguages(jobOfferId);
    return result;
  };

  const getStaffJobOffers = async () => {
    const params: Record<string, unknown> = {
      page: staffPaginated.page,
      page_size: staffPaginated.pageSize,
    };
    if (staffPaginated.statusId) params.status_id = staffPaginated.statusId;
    if (staffPaginated.companyId) params.company_id = staffPaginated.companyId;
    if (staffPaginated.search.trim()) params.search = staffPaginated.search.trim();

    return await exec(() => apiAuth.get("/staff/job-offers", { params }), {
      mapper(res) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const meta = res.data?.paginate
          ? mapperPagination(res.data.paginate)
          : structuredClone(initialPaginationState);
        return {
          items: list.map(mapperJobOfferListItem),
          meta,
        };
      },
      onSuccess: ({ items, meta }) => {
        staffOffers.value = items;
        Object.assign(staffPaginated, meta);
      },
      onError: (_) => {},
    });
  };

  const reviewJobOffer = async (
    id: number,
    statusName: string,
    comment: string,
  ) => {
    return await execSub(
      () =>
        apiAuth.patch(`/staff/job-offers/${id}/review`, {
          status_name: statusName,
          comment: comment.trim(),
        }),
      {
        mapper: (res) =>
          res.data?.message ?? "Revisión de vacante registrada exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const suggestSkills = async (payload: SuggestSkillsPayload) => {
    return await execSuggest(
      () =>
        apiAuth.post(
          "/job-offers/suggest-skills",
          suggestSkillsToJson(payload),
        ),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          return list.map(mapperSuggestedJobSkill);
        },
        onSuccess: (items) => {
          suggestedSkills.value = items;
        },
        onError: (_) => {},
      },
    );
  };

  const getStaffSimilarOffers = async (id: number, threshold = 0.92) => {
    similarOffers.value = [];
    return await execSimilar(
      () =>
        apiAuth.get(`/staff/job-offers/${id}/similar`, {
          params: { threshold },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          return list.map(mapperSimilarJobOffer);
        },
        onSuccess: (items) => {
          similarOffers.value = items;
        },
        onError: (_) => {},
      },
    );
  };

  const evaluateJobOffer = async (payload: JobOfferFormPayload) => {
    evaluateReport.value = null;
    return await execViability(
      () => apiAuth.post("/job-offers/evaluate", jobOfferToJson(payload)),
      {
        mapper(res) {
          const extracted = res.data?.data ?? {};
          return mapperJobOfferViability(extracted);
        },
        onSuccess: (data) => {
          evaluateReport.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  const getStaffOfferViability = async (id: number) => {
    viabilityReport.value = null;
    return await execViability(
      () => apiAuth.get(`/staff/job-offers/${id}/viability`),
      {
        mapper(res) {
          const extracted = res.data?.data ?? {};
          return mapperJobOfferViability(extracted);
        },
        onSuccess: (data) => {
          viabilityReport.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  const getStaffOfferApprovalLogs = async (
    id: number,
    page = 1,
    pageSize = 10,
  ) => {
    return await execSub(
      () =>
        apiAuth.get(`/staff/job-offers/${id}/approval-logs`, {
          params: { page, page_size: pageSize },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const paginate = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperJobOfferApprovalLog),
            paginate,
          };
        },
        onSuccess: ({ items, paginate }) => {
          approvalLogs.value = items;
          Object.assign(logsPagination, paginate);
        },
        onError: (_) => {},
      },
    );
  };

  return {
    publicOffers,
    publicPaginated,
    myOffers,
    myPaginated,
    staffOffers,
    staffPaginated,
    currentOffer,
    offerEditor,
    offerDetail,
    offerSkills,
    offerLanguages,
    suggestedSkills,
    similarOffers,
    evaluateReport,
    viabilityReport,
    approvalLogs,
    logsPagination,
    loading,
    subLoading,
    detailLoading,
    suggestLoading,
    similarLoading,
    viabilityLoading,
    resetOfferEditor,
    loadJobOfferForEdit,
    getPublicJobOffers,
    getJobOfferById,
    getOfferDetailById,
    getOfferSkills,
    getOfferLanguages,
    getMyJobOffers,
    createJobOffer,
    updateJobOffer,
    resubmitJobOffer,
    closeJobOffer,
    getMyOfferApprovalLogs,
    addOfferSkill,
    deleteOfferSkill,
    addOfferLanguage,
    deleteOfferLanguage,
    suggestSkills,
    evaluateJobOffer,
    getStaffJobOffers,
    reviewJobOffer,
    getStaffSimilarOffers,
    getStaffOfferViability,
    getStaffOfferApprovalLogs,
  };
});
