export const useCatalogStore = defineStore("catalog", () => {
  const { exec, loading } = useApiResult();
  const { exec: execAdmin, loading: adminLoading } = useApiResult();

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

  const fetchCatalog = async (
    endpoint: string,
    target: Ref<BaseDropdownOption[]>,
    errorMessage: string,
    params?: Record<string, unknown>,
  ) => {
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

  const getCountries = (search?: string) =>
    fetchCatalog(
      "/catalogs/countries",
      countries,
      "Error al obtener los países.",
      {
        page: 1,
        page_size: 100,
        ...(search?.trim() ? { search: search.trim() } : {}),
      },
    );

  const getStates = (countryId?: number, search?: string) => {
    if (!countryId) {
      states.value = [];
      cities.value = [];
      return Promise.resolve(Result.ok<BaseDropdownOption[]>([]));
    }
    return fetchCatalog(
      "/catalogs/states",
      states,
      "Error al obtener los estados.",
      {
        country_id: countryId,
        page: 1,
        page_size: 100,
        ...(search?.trim() ? { search: search.trim() } : {}),
      },
    );
  };

  const getCities = (stateId?: number, search?: string) => {
    if (!stateId) {
      cities.value = [];
      return Promise.resolve(Result.ok<BaseDropdownOption[]>([]));
    }
    return fetchCatalog(
      "/catalogs/cities",
      cities,
      "Error al obtener las ciudades.",
      {
        state_id: stateId,
        page: 1,
        page_size: 100,
        ...(search?.trim() ? { search: search.trim() } : {}),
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

  const getSkills = (params?: { category?: string; q?: string }) =>
    fetchCatalog(
      "/catalogs/skills",
      skills,
      "Error al obtener las habilidades.",
      { page: 1, page_size: 100, ...params },
    );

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
    getStates,
    getCities,
    getCampuses,
    getFaculties,
    getCareers,
    getPositions,
    getLanguages,
    getSkills,
    getJobModalities,
    getJobTypes,
    getAdminCatalog,
    createCatalogItem,
    updateCatalogItem,
    updateCatalogItemStatus,
  };
});
