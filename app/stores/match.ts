export const useMatchStore = defineStore("match", () => {
  const { exec, loading } = useApiResult();
  const { exec: execAction, loading: actionLoading } = useApiResult();
  const { exec: execSuggested, loading: suggestedLoading } = useApiResult();
  const { exec: execExplain, loading: explainLoading } = useApiResult();
  const { exec: execSkillRecs, loading: skillRecsLoading } = useApiResult();

  const feed = ref<MatchFeedItem[]>([]);
  const feedPaginated = reactive<MatchFeedPagination>(
    structuredClone(initialMatchFeedPagination),
  );
  const saved = ref<SavedJobOfferItem[]>([]);
  const savedPaginated = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const suggestedCandidates = ref<SuggestedCandidateItem[]>([]);
  const suggestedPaginated = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const explanation = ref<MatchExplanation | null>(null);
  const skillRecommendations = ref<SkillRecommendationsResult>(
    structuredClone(initialSkillRecommendationsState),
  );

  const resetState = () => {
    feed.value = [];
    Object.assign(feedPaginated, structuredClone(initialMatchFeedPagination));
    saved.value = [];
    Object.assign(savedPaginated, structuredClone(initialPaginationState));
    suggestedCandidates.value = [];
    Object.assign(suggestedPaginated, structuredClone(initialPaginationState));
    explanation.value = null;
    skillRecommendations.value = structuredClone(
      initialSkillRecommendationsState,
    );
  };

  const getFeed = async () => {
    const params: Record<string, unknown> = {
      page: feedPaginated.page,
      page_size: feedPaginated.pageSize,
    };

    if (feedPaginated.lat !== null && feedPaginated.lng !== null) {
      params.lat = feedPaginated.lat;
      params.lng = feedPaginated.lng;
      params.radius_km = feedPaginated.radiusKm || 25;
    }

    return await exec(() => apiAuth.get("/match/feed", { params }), {
      mapper(res) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const meta = res.data?.paginate
          ? mapperPagination(res.data.paginate)
          : structuredClone(initialPaginationState);
        return {
          items: list.map(mapperMatchFeedItem),
          meta,
        };
      },
      onSuccess: ({ items, meta }) => {
        feed.value = items;
        Object.assign(feedPaginated, meta);
      },
      onError: (_) => {},
    });
  };

  const getSaved = async () => {
    const params = {
      page: savedPaginated.page,
      page_size: savedPaginated.pageSize,
    };

    return await exec(() => apiAuth.get("/match/saved", { params }), {
      mapper(res) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const meta = res.data?.paginate
          ? mapperPagination(res.data.paginate)
          : structuredClone(initialPaginationState);
        return {
          items: list.map(mapperSavedJobOfferItem),
          meta,
        };
      },
      onSuccess: ({ items, meta }) => {
        saved.value = items;
        Object.assign(savedPaginated, meta);
      },
      onError: (_) => {},
    });
  };

  const registerInteraction = async (
    jobOfferId: number,
    action: MatchInteractionAction,
  ) => {
    const result = await execAction(
      () =>
        apiAuth.post("/match/interactions", {
          job_offer_id: jobOfferId,
          action,
        }),
      {
        mapper: (res) =>
          res.data?.message ?? "Interacción registrada exitosamente.",
        onSuccess: () => {
          if (action === "save") {
            const target = feed.value.find((item) => item.id === jobOfferId);
            if (target) target.isSaved = true;
          }
          if (action === "dismiss") {
            feed.value = feed.value.filter((item) => item.id !== jobOfferId);
            saved.value = saved.value.filter((item) => item.id !== jobOfferId);
          }
        },
        onError: (_) => {},
      },
    );

    return result;
  };

  const getSuggestedCandidates = async (jobOfferId: number) => {
    const params = {
      page: suggestedPaginated.page,
      page_size: suggestedPaginated.pageSize,
    };

    return await execSuggested(
      () =>
        apiAuth.get(`/job-offers/${jobOfferId}/suggested-candidates`, {
          params,
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperSuggestedCandidateItem),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          suggestedCandidates.value = items;
          Object.assign(suggestedPaginated, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const getMatchExplanation = async (jobOfferId: number) => {
    explanation.value = null;
    return await execExplain(
      () => apiAuth.get(`/match/explain/${jobOfferId}`),
      {
        mapper(res) {
          const extracted = res.data?.data ?? null;
          if (!extracted) {
            throw new Error("No se pudo obtener la explicación de afinidad.");
          }
          return mapperMatchExplanation(extracted);
        },
        onSuccess: (data) => {
          explanation.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  const getSkillRecommendations = async (limit = 10, sampleSize = 25) => {
    return await execSkillRecs(
      () =>
        apiAuth.get("/match/skill-recommendations", {
          params: { limit, sample_size: sampleSize },
        }),
      {
        mapper(res) {
          const extracted = res.data?.data ?? {};
          return mapperSkillRecommendations(extracted);
        },
        onSuccess: (data) => {
          skillRecommendations.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  return {
    feed,
    feedPaginated,
    saved,
    savedPaginated,
    suggestedCandidates,
    suggestedPaginated,
    explanation,
    skillRecommendations,
    loading,
    actionLoading,
    suggestedLoading,
    explainLoading,
    skillRecsLoading,
    resetState,
    getFeed,
    getSaved,
    registerInteraction,
    getSuggestedCandidates,
    getMatchExplanation,
    getSkillRecommendations,
  };
});
