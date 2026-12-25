export const usePostulationStore = defineStore("postulation", () => {
  const { exec, loading } = useApiResult();
  const { exec: execAction, loading: actionLoading } = useApiResult();

  const myPostulations = ref<CandidatePostulationItem[]>([]);
  const myPaginated = reactive<CandidatePostulationPagination>(
    structuredClone(initialCandidatePostulationPagination),
  );

  const offerPostulations = ref<JobOfferPostulationItem[]>([]);
  const offerPaginated = reactive<JobOfferPostulationPagination>(
    structuredClone(initialJobOfferPostulationPagination),
  );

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
      rejectReason?: string;
      rating?: number | null;
    },
  ) => {
    const body: Record<string, unknown> = {
      status_name: payload.statusName,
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

  return {
    myPostulations,
    myPaginated,
    offerPostulations,
    offerPaginated,
    loading,
    actionLoading,
    resetState,
    apply,
    getMyPostulations,
    withdraw,
    getJobOfferPostulations,
    updatePostulationStatus,
  };
});
