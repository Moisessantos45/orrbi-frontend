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

  const getCountries = () =>
    fetchCatalog(
      "/catalogs/countries",
      countries,
      "Error al obtener los países.",
    );

  const getStates = (countryId?: number) => {
    if (!countryId) {
      states.value = [];
      cities.value = [];
      return Promise.resolve(Result.ok<BaseDropdownOption[]>([]));
    }
    return fetchCatalog(
      "/catalogs/states",
      states,
      "Error al obtener los estados.",
      { country_id: countryId },
    );
  };

  const getCities = (stateId?: number) => {
    if (!stateId) {
      cities.value = [];
      return Promise.resolve(Result.ok<BaseDropdownOption[]>([]));
    }
    return fetchCatalog(
      "/catalogs/cities",
      cities,
      "Error al obtener las ciudades.",
      { state_id: stateId },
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
      params,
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

  const getAdminCatalog = async (
    resource: CatalogResource,
    params?: {
      includeInactive?: boolean;
      countryId?: number;
      stateId?: number;
      facultyId?: number;
      category?: string;
      q?: string;
    },
  ) => {
    const query: Record<string, unknown> = {
      include_inactive: params?.includeInactive ?? true,
    };
    if (params?.countryId) query.country_id = params.countryId;
    if (params?.stateId) query.state_id = params.stateId;
    if (params?.facultyId) query.faculty_id = params.facultyId;
    if (params?.category?.trim()) query.category = params.category.trim();
    if (params?.q?.trim()) query.q = params.q.trim();

    return await execAdmin(
      () => apiPublic.get(`/catalogs/${resource}`, { params: query }),
      {
        mapper(res) {
          const extractedData = res.data?.data ?? [];
          return extractedData.map(mapperCatalogAdminItem);
        },
        onSuccess: (data) => {
          adminItems.value = data;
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
