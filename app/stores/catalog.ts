export const useCatalogStore = defineStore("catalog", () => {
  const { exec, loading } = useApiResult();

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

  return {
    loading,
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
  };
});
