export const useJobOfferStore = defineStore("jobOffer", () => {
  const { exec, loading } = useApiResult();
  const { exec: execSub, loading: subLoading } = useApiResult();

  const publicOffers = ref<JobOfferListItem[]>([]);
  const publicPagination = ref<Pagination>(
    structuredClone(initialPaginationState),
  );
  const myOffers = ref<JobOfferListItem[]>([]);
  const myPagination = ref<Pagination>(structuredClone(initialPaginationState));
  const staffOffers = ref<JobOfferListItem[]>([]);
  const staffPagination = ref<Pagination>(
    structuredClone(initialPaginationState),
  );

  const currentOffer = ref<JobOfferDetail>(
    structuredClone(initialJobOfferDetailState),
  );
  const offerSkills = ref<JobOfferSkill[]>([]);
  const offerLanguages = ref<JobOfferLanguage[]>([]);
  const approvalLogs = ref<JobOfferApprovalLog[]>([]);
  const logsPagination = ref<Pagination>(
    structuredClone(initialPaginationState),
  );

  const getPublicJobOffers = async (params?: {
    page?: number;
    pageSize?: number;
    audience?: string;
    modalityId?: number;
    typeId?: number;
    minSalary?: number;
    search?: string;
    lat?: number;
    lng?: number;
    radiusKm?: number;
  }) => {
    const query: Record<string, unknown> = {
      page: params?.page ?? 1,
      page_size: params?.pageSize ?? 10,
    };
    if (params?.audience) query.audience = params.audience;
    if (params?.modalityId) query.modality_id = params.modalityId;
    if (params?.typeId) query.type_id = params.typeId;
    if (params?.minSalary) query.min_salary = params.minSalary;
    if (params?.search?.trim()) query.search = params.search.trim();
    if (params?.lat !== undefined && params?.lng !== undefined) {
      query.lat = params.lat;
      query.lng = params.lng;
      if (params?.radiusKm) query.radius_km = params.radiusKm;
    }

    return await exec(() => apiPublic.get("/job-offers", { params: query }), {
      mapper(res) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const paginate = res.data?.paginate
          ? mapperPagination(res.data.paginate)
          : structuredClone(initialPaginationState);
        return {
          items: list.map(mapperJobOfferListItem),
          paginate,
        };
      },
      onSuccess: ({ items, paginate }) => {
        publicOffers.value = items;
        publicPagination.value = paginate;
      },
      onError: (_) => {},
    });
  };

  const getJobOfferById = async (id: number) => {
    return await exec(() => apiPublic.get(`/job-offers/${id}`), {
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

  const getMyJobOffers = async (params?: {
    page?: number;
    pageSize?: number;
    statusId?: number;
    search?: string;
  }) => {
    const query: Record<string, unknown> = {
      page: params?.page ?? 1,
      page_size: params?.pageSize ?? 10,
    };
    if (params?.statusId) query.status_id = params.statusId;
    if (params?.search?.trim()) query.search = params.search.trim();

    return await exec(
      () => apiAuth.get("/job-offers/mine", { params: query }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const paginate = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperJobOfferListItem),
            paginate,
          };
        },
        onSuccess: ({ items, paginate }) => {
          myOffers.value = items;
          myPagination.value = paginate;
        },
        onError: (_) => {},
      },
    );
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
          logsPagination.value = paginate;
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

  const getStaffJobOffers = async (params?: {
    page?: number;
    pageSize?: number;
    statusId?: number;
    companyId?: number;
    search?: string;
  }) => {
    const query: Record<string, unknown> = {
      page: params?.page ?? 1,
      page_size: params?.pageSize ?? 10,
    };
    if (params?.statusId) query.status_id = params.statusId;
    if (params?.companyId) query.company_id = params.companyId;
    if (params?.search?.trim()) query.search = params.search.trim();

    return await exec(
      () => apiAuth.get("/staff/job-offers", { params: query }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const paginate = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperJobOfferListItem),
            paginate,
          };
        },
        onSuccess: ({ items, paginate }) => {
          staffOffers.value = items;
          staffPagination.value = paginate;
        },
        onError: (_) => {},
      },
    );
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
          logsPagination.value = paginate;
        },
        onError: (_) => {},
      },
    );
  };

  return {
    publicOffers,
    publicPagination,
    myOffers,
    myPagination,
    staffOffers,
    staffPagination,
    currentOffer,
    offerSkills,
    offerLanguages,
    approvalLogs,
    logsPagination,
    loading,
    subLoading,
    getPublicJobOffers,
    getJobOfferById,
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
    getStaffJobOffers,
    reviewJobOffer,
    getStaffOfferApprovalLogs,
  };
});
