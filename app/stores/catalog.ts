const mergeUniqueOptions = (
  current: BaseDropdownOption[],
  incoming: BaseDropdownOption[],
): BaseDropdownOption[] => {
  const existingIds = new Set(current.map((item) => item.id));
  const merged = [...current];
  for (const item of incoming) {
    if (!existingIds.has(item.id)) {
      existingIds.add(item.id);
      merged.push(item);
    }
  }
  return merged;
};

export const useCatalogStore = defineStore("catalog", () => {
  const { exec, loading } = useApiResult();
  const { exec: execAdmin, loading: adminLoading } = useApiResult();
  const { exec: execCountries, loading: countriesLoading } = useApiResult();
  const { exec: execStates, loading: statesLoading } = useApiResult();
  const { exec: execCities, loading: citiesLoading } = useApiResult();
  const { exec: execSkills, loading: skillsLoading } = useApiResult();

  const countries = ref<BaseDropdownOption[]>([]);
  const states = ref<BaseDropdownOption[]>([]);
  const cities = ref<BaseDropdownOption[]>([]);
  const campuses = ref<BaseDropdownOption[]>([]);
  const faculties = ref<BaseDropdownOption[]>([]);
  const careers = ref<BaseDropdownOption[]>([]);
  const positions = ref<BaseDropdownOption[]>([]);
  const languages = ref<BaseDropdownOption[]>([]);
  const skills = ref<BaseDropdownOption[]>([]);
  const jobModalities = ref<BaseDropdownOption[]>([]);
  const jobTypes = ref<BaseDropdownOption[]>([]);
  const adminItems = ref<CatalogAdminItem[]>([]);
  const paginated = reactive<CatalogPagination>(
    structuredClone(initialCatalogPagination),
  );

  const countriesMeta = reactive<Pagination>({
    ...structuredClone(initialPaginationState),
    pageSize: 20,
  });
  const countriesSearch = ref("");

  const statesMeta = reactive<Pagination>({
    ...structuredClone(initialPaginationState),
    pageSize: 20,
  });
  const statesCountryId = ref(0);
  const statesSearch = ref("");

  const citiesMeta = reactive<Pagination>({
    ...structuredClone(initialPaginationState),
    pageSize: 20,
  });
  const citiesStateId = ref(0);
  const citiesSearch = ref("");

  const skillsMeta = reactive<Pagination>({
    ...structuredClone(initialPaginationState),
    pageSize: 20,
  });
  const skillsSearch = ref("");
  const skillsCategory = ref("");

  const hasMoreCountries = computed(
    () => countriesMeta.page < countriesMeta.totalPages,
  );
  const hasMoreStates = computed(
    () => statesMeta.page < statesMeta.totalPages,
  );
  const hasMoreCities = computed(
    () => citiesMeta.page < citiesMeta.totalPages,
  );
  const hasMoreSkills = computed(
    () => skillsMeta.page < skillsMeta.totalPages,
  );

  const fetchCatalog = async (
    endpoint: string,
    target: Ref<BaseDropdownOption[]>,
    errorMessage: string,
    params?: Record<string, unknown>,
    force = false,
  ) => {
    if (!force && !params && target.value.length > 0) {
      return Result.ok(target.value);
    }

    return await exec(() => apiPublic.get(endpoint, { params }), {
      mapper(res) {
        const extractedData = res.data?.data ?? [];
        if (!extractedData) {
          throw new Error(errorMessage);
        }

        return extractedData.map(mapperGenericDropdownOption);
      },
      onSuccess: (data) => {
        target.value = data;
      },
      onError: (_) => {},
    });
  };

  const getCountries = async (search = "") => {
    countriesSearch.value = search;
    countriesMeta.page = 1;

    return await execCountries(
      () =>
        apiPublic.get("/catalogs/countries", {
          params: {
            page: 1,
            page_size: countriesMeta.pageSize,
            ...(search.trim() ? { search: search.trim() } : {}),
          },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : { total: list.length, totalPages: 1, page: 1, pageSize: 20 };
          return {
            items: list.map(mapperGenericDropdownOption),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          countries.value = items;
          Object.assign(countriesMeta, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const loadMoreCountries = async () => {
    if (countriesLoading.value || !hasMoreCountries.value) return;
    const nextPage = countriesMeta.page + 1;

    return await execCountries(
      () =>
        apiPublic.get("/catalogs/countries", {
          params: {
            page: nextPage,
            page_size: countriesMeta.pageSize,
            ...(countriesSearch.value.trim()
              ? { search: countriesSearch.value.trim() }
              : {}),
          },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : {
                total: countries.value.length + list.length,
                totalPages: nextPage,
                page: nextPage,
                pageSize: countriesMeta.pageSize,
              };
          return {
            items: list.map(mapperGenericDropdownOption),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          countries.value = mergeUniqueOptions(countries.value, items);
          Object.assign(countriesMeta, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const getStates = async (countryId?: number, search = "") => {
    statesCountryId.value = countryId ?? 0;
    statesSearch.value = search;
    statesMeta.page = 1;

    if (!countryId) {
      states.value = [];
      cities.value = [];
      Object.assign(statesMeta, { total: 0, totalPages: 1, page: 1, pageSize: 20 });
      Object.assign(citiesMeta, { total: 0, totalPages: 1, page: 1, pageSize: 20 });
      return Result.ok<BaseDropdownOption[]>([]);
    }

    return await execStates(
      () =>
        apiPublic.get("/catalogs/states", {
          params: {
            country_id: countryId,
            page: 1,
            page_size: statesMeta.pageSize,
            ...(search.trim() ? { search: search.trim() } : {}),
          },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : { total: list.length, totalPages: 1, page: 1, pageSize: 20 };
          return {
            items: list.map(mapperGenericDropdownOption),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          states.value = items;
          Object.assign(statesMeta, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const loadMoreStates = async () => {
    if (statesLoading.value || !hasMoreStates.value || !statesCountryId.value) {
      return;
    }
    const nextPage = statesMeta.page + 1;

    return await execStates(
      () =>
        apiPublic.get("/catalogs/states", {
          params: {
            country_id: statesCountryId.value,
            page: nextPage,
            page_size: statesMeta.pageSize,
            ...(statesSearch.value.trim()
              ? { search: statesSearch.value.trim() }
              : {}),
          },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : {
                total: states.value.length + list.length,
                totalPages: nextPage,
                page: nextPage,
                pageSize: statesMeta.pageSize,
              };
          return {
            items: list.map(mapperGenericDropdownOption),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          states.value = mergeUniqueOptions(states.value, items);
          Object.assign(statesMeta, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const getCities = async (stateId?: number, search = "") => {
    citiesStateId.value = stateId ?? 0;
    citiesSearch.value = search;
    citiesMeta.page = 1;

    if (!stateId) {
      cities.value = [];
      Object.assign(citiesMeta, { total: 0, totalPages: 1, page: 1, pageSize: 20 });
      return Result.ok<BaseDropdownOption[]>([]);
    }

    return await execCities(
      () =>
        apiPublic.get("/catalogs/cities", {
          params: {
            state_id: stateId,
            page: 1,
            page_size: citiesMeta.pageSize,
            ...(search.trim() ? { search: search.trim() } : {}),
          },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : { total: list.length, totalPages: 1, page: 1, pageSize: 20 };
          return {
            items: list.map(mapperGenericDropdownOption),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          cities.value = items;
          Object.assign(citiesMeta, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const loadMoreCities = async () => {
    if (citiesLoading.value || !hasMoreCities.value || !citiesStateId.value) {
      return;
    }
    const nextPage = citiesMeta.page + 1;

    return await execCities(
      () =>
        apiPublic.get("/catalogs/cities", {
          params: {
            state_id: citiesStateId.value,
            page: nextPage,
            page_size: citiesMeta.pageSize,
            ...(citiesSearch.value.trim()
              ? { search: citiesSearch.value.trim() }
              : {}),
          },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : {
                total: cities.value.length + list.length,
                totalPages: nextPage,
                page: nextPage,
                pageSize: citiesMeta.pageSize,
              };
          return {
            items: list.map(mapperGenericDropdownOption),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          cities.value = mergeUniqueOptions(cities.value, items);
          Object.assign(citiesMeta, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const getCampuses = () =>
    fetchCatalog(
      "/catalogs/campuses",
      campuses,
      "Error al obtener los campus.",
    );

  const getFaculties = () =>
    fetchCatalog(
      "/catalogs/faculties",
      faculties,
      "Error al obtener las facultades.",
    );

  const getCareers = (facultyId?: number) => {
    if (!facultyId) {
      careers.value = [];
      return Promise.resolve(Result.ok<BaseDropdownOption[]>([]));
    }
    return fetchCatalog(
      "/catalogs/careers",
      careers,
      "Error al obtener las carreras.",
      { faculty_id: facultyId },
    );
  };

  const getPositions = () =>
    fetchCatalog(
      "/catalogs/positions",
      positions,
      "Error al obtener los puestos.",
    );

  const getLanguages = () =>
    fetchCatalog(
      "/catalogs/languages",
      languages,
      "Error al obtener los idiomas.",
    );

  const getSkills = async (params?: { category?: string; q?: string }) => {
    skillsCategory.value = params?.category ?? "";
    skillsSearch.value = params?.q ?? "";
    skillsMeta.page = 1;

    return await execSkills(
      () =>
        apiPublic.get("/catalogs/skills", {
          params: {
            page: 1,
            page_size: skillsMeta.pageSize,
            ...(skillsCategory.value.trim()
              ? { category: skillsCategory.value.trim() }
              : {}),
            ...(skillsSearch.value.trim()
              ? { q: skillsSearch.value.trim() }
              : {}),
          },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : { total: list.length, totalPages: 1, page: 1, pageSize: 20 };
          return {
            items: list.map(mapperGenericDropdownOption),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          skills.value = items;
          Object.assign(skillsMeta, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const loadMoreSkills = async () => {
    if (skillsLoading.value || !hasMoreSkills.value) return;
    const nextPage = skillsMeta.page + 1;

    return await execSkills(
      () =>
        apiPublic.get("/catalogs/skills", {
          params: {
            page: nextPage,
            page_size: skillsMeta.pageSize,
            ...(skillsCategory.value.trim()
              ? { category: skillsCategory.value.trim() }
              : {}),
            ...(skillsSearch.value.trim()
              ? { q: skillsSearch.value.trim() }
              : {}),
          },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : {
                total: skills.value.length + list.length,
                totalPages: nextPage,
                page: nextPage,
                pageSize: skillsMeta.pageSize,
              };
          return {
            items: list.map(mapperGenericDropdownOption),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          skills.value = mergeUniqueOptions(skills.value, items);
          Object.assign(skillsMeta, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const getJobModalities = () =>
    fetchCatalog(
      "/catalogs/job-modalities",
      jobModalities,
      "Error al obtener las modalidades de empleo.",
    );

  const getJobTypes = () =>
    fetchCatalog(
      "/catalogs/job-types",
      jobTypes,
      "Error al obtener los tipos de empleo.",
    );

  const getAdminCatalog = async () => {
    const resource = paginated.resource;
    const isPaginated = ["countries", "states", "cities", "skills"].includes(
      resource,
    );
    const params: Record<string, unknown> = {
      include_inactive: paginated.includeInactive,
    };

    if (isPaginated) {
      params.page = paginated.page;
      params.page_size = paginated.pageSize;
    }

    if (resource === "states" && paginated.countryId) {
      params.country_id = paginated.countryId;
    }
    if (resource === "cities" && paginated.stateId) {
      params.state_id = paginated.stateId;
    }
    if (resource === "careers" && paginated.facultyId) {
      params.faculty_id = paginated.facultyId;
    }
    if (resource === "skills" && paginated.category.trim()) {
      params.category = paginated.category.trim();
    }
    if (paginated.search.trim()) {
      if (resource === "skills") {
        params.q = paginated.search.trim();
      } else if (isPaginated) {
        params.search = paginated.search.trim();
      }
    }

    return await execAdmin(
      () => apiPublic.get(`/catalogs/${resource}`, { params }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const items = list.map(mapperCatalogAdminItem);
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : {
                total: items.length,
                totalPages: 1,
                page: 1,
                pageSize: paginated.pageSize,
              };
          return { items, meta };
        },
        onSuccess: ({ items, meta }) => {
          adminItems.value = items;
          Object.assign(paginated, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const createCatalogItem = async (
    resource: CatalogResource,
    payload: Record<string, unknown>,
  ) => {
    return await execAdmin(() => apiAuth.post(`/catalogs/${resource}`, payload), {
      mapper: (res) => res.data?.message ?? "Registro creado exitosamente.",
      onSuccess: () => {},
      onError: (_) => {},
    });
  };

  const updateCatalogItem = async (
    resource: CatalogResource,
    id: number,
    payload: Record<string, unknown>,
  ) => {
    return await execAdmin(
      () => apiAuth.patch(`/catalogs/${resource}/${id}`, payload),
      {
        mapper: (res) =>
          res.data?.message ?? "Registro actualizado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const updateCatalogItemStatus = async (
    resource: CatalogResource,
    id: number,
    active: boolean,
  ) => {
    return await execAdmin(
      () => apiAuth.patch(`/catalogs/${resource}/${id}/status`, { active }),
      {
        mapper: (res) =>
          res.data?.message ?? "Estatus actualizado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  return {
    loading,
    adminLoading,
    countriesLoading,
    statesLoading,
    citiesLoading,
    skillsLoading,
    hasMoreCountries,
    hasMoreStates,
    hasMoreCities,
    hasMoreSkills,
    countries,
    states,
    cities,
    campuses,
    faculties,
    careers,
    positions,
    languages,
    skills,
    jobModalities,
    jobTypes,
    adminItems,
    paginated,
    getCountries,
    loadMoreCountries,
    getStates,
    loadMoreStates,
    getCities,
    loadMoreCities,
    getCampuses,
    getFaculties,
    getCareers,
    getPositions,
    getLanguages,
    getSkills,
    loadMoreSkills,
    getJobModalities,
    getJobTypes,
    getAdminCatalog,
    createCatalogItem,
    updateCatalogItem,
    updateCatalogItemStatus,
  };
});
