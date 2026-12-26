export const usePostulationStore = defineStore("postulation", () => {
  const { exec, loading } = useApiResult();
  const { exec: execAction, loading: actionLoading } = useApiResult();
  const { exec: execLogs, loading: logsLoading } = useApiResult();
  const { exec: execReview, loading: reviewLoading } = useApiResult();
  const { exec: execTransparency, loading: transparencyLoading } =
    useApiResult();

  const myPostulations = ref<CandidatePostulationItem[]>([]);
  const myPaginated = reactive<CandidatePostulationPagination>(
    structuredClone(initialCandidatePostulationPagination),
  );

  const offerPostulations = ref<JobOfferPostulationItem[]>([]);
  const offerPaginated = reactive<JobOfferPostulationPagination>(
    structuredClone(initialJobOfferPostulationPagination),
  );

  const statusLogs = ref<PostulationStatusLog[]>([]);
  const logsPaginated = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const companyTransparency = ref<CompanyTransparency | null>(null);

  const resetState = () => {
    myPostulations.value = [];
    Object.assign(
      myPaginated,
      structuredClone(initialCandidatePostulationPagination),
    );
    offerPostulations.value = [];
    Object.assign(
      offerPaginated,
      structuredClone(initialJobOfferPostulationPagination),
    );
    statusLogs.value = [];
    Object.assign(logsPaginated, structuredClone(initialPaginationState));
    companyTransparency.value = null;
  };

  const apply = async (jobOfferId: number, coverLetter: string) => {
    return await execAction(
      () =>
        apiAuth.post("/postulations", {
          job_offer_id: jobOfferId,
          cover_letter: coverLetter.trim(),
        }),
      {
        mapper: (res) =>
          res.data?.message ?? "Postulación registrada exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const getMyPostulations = async () => {
    const params: Record<string, unknown> = {
      page: myPaginated.page,
      page_size: myPaginated.pageSize,
    };
    if (myPaginated.statusId) params.status_id = myPaginated.statusId;

    return await exec(() => apiAuth.get("/postulations/me", { params }), {
      mapper(res) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const meta = res.data?.paginate
          ? mapperPagination(res.data.paginate)
          : structuredClone(initialPaginationState);
        return {
          items: list.map(mapperCandidatePostulation),
          meta,
        };
      },
      onSuccess: ({ items, meta }) => {
        myPostulations.value = items;
        Object.assign(myPaginated, meta);
      },
      onError: (_) => {},
    });
  };

  const withdraw = async (id: number) => {
    return await execAction(
      () => apiAuth.patch(`/postulations/${id}/withdraw`),
      {
        mapper: (res) =>
          res.data?.message ?? "Postulación retirada exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const getJobOfferPostulations = async (jobOfferId: number) => {
    const params: Record<string, unknown> = {
      page: offerPaginated.page,
      page_size: offerPaginated.pageSize,
      sort: offerPaginated.sort || "recent",
    };
    if (offerPaginated.statusId) params.status_id = offerPaginated.statusId;
    if (offerPaginated.search.trim()) params.search = offerPaginated.search.trim();

    return await exec(
      () => apiAuth.get(`/job-offers/${jobOfferId}/postulations`, { params }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperJobOfferPostulation),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          offerPostulations.value = items;
          Object.assign(offerPaginated, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const updatePostulationStatus = async (
    id: number,
    payload: {
      statusName: string;
      reviewNotes?: string;
      rejectReason?: string;
      rating?: number | null;
    },
  ) => {
    const body: Record<string, unknown> = {
      status_name: payload.statusName,
      review_notes: payload.reviewNotes?.trim() ?? "",
      reject_reason: payload.rejectReason?.trim() ?? "",
    };
    if (payload.rating && payload.rating >= 1 && payload.rating <= 5) {
      body.rating = payload.rating;
    }

    return await execAction(
      () => apiAuth.patch(`/postulations/${id}/status`, body),
      {
        mapper: (res) =>
          res.data?.message ?? "Estatus de postulación actualizado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const getPostulationStatusLogs = async (
    id: number,
    page = 1,
    pageSize = 10,
  ) => {
    return await execLogs(
      () =>
        apiAuth.get(`/postulations/${id}/status-logs`, {
          params: { page, page_size: pageSize },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperPostulationStatusLog),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          statusLogs.value = items;
          Object.assign(logsPaginated, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const submitPostulationReview = async (
    id: number,
    payload: PostulationReviewPayload,
  ) => {
    return await execReview(
      () =>
        apiAuth.post(
          `/postulations/${id}/review`,
          postulationReviewToJson(payload),
        ),
      {
        mapper(res) {
          const extracted = res.data?.data ?? {};
          return mapperPostulationReview(extracted);
        },
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const getCompanyTransparency = async (companyId: number) => {
    companyTransparency.value = null;
    return await execTransparency(
      () => apiPublic.get(`/companies/${companyId}/transparency`),
      {
        mapper(res) {
          const extracted = res.data?.data ?? {};
          return mapperCompanyTransparency(extracted);
        },
        onSuccess: (data) => {
          companyTransparency.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  return {
    myPostulations,
    myPaginated,
    offerPostulations,
    offerPaginated,
    statusLogs,
    logsPaginated,
    companyTransparency,
    loading,
    actionLoading,
    logsLoading,
    reviewLoading,
    transparencyLoading,
    resetState,
    apply,
    getMyPostulations,
    withdraw,
    getJobOfferPostulations,
    updatePostulationStatus,
    getPostulationStatusLogs,
    submitPostulationReview,
    getCompanyTransparency,
  };
});
