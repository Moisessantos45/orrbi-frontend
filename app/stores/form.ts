export const useFormStore = defineStore("form", () => {
  const { exec: execCatalogs, loading: catalogsLoading } = useApiResult();
  const { exec: execMyForms, loading: myFormsLoading } = useApiResult();
  const { exec: execStaffForms, loading: staffFormsLoading } = useApiResult();
  const { exec: execDetail, loading: detailLoading } = useApiResult();
  const { exec: execSubmissions, loading: submissionsLoading } = useApiResult();
  const { exec: execAnalytics, loading: analyticsLoading } = useApiResult();
  const { exec: execAction, loading: actionLoading } = useApiResult();

  const catalogs = ref<FormCatalogs>(structuredClone(initialFormCatalogsState));
  const myForms = ref<MyFormItem[]>([]);
  const staffForms = ref<StaffFormListItem[]>([]);
  const staffPaginated = reactive<StaffFormPagination>(
    structuredClone(initialStaffFormPagination),
  );
  const currentForm = ref<FormDetail | null>(null);
  const formEditor = ref<SaveFormPayload>(structuredClone(initialSaveFormState));
  const submissions = ref<FormSubmissionItem[]>([]);
  const submissionsPagination = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const analytics = ref<FormAnalytics | null>(null);

  const resetFormEditor = () => {
    const defaultFormTypeId = catalogs.value.formTypes[0]?.id ?? 0;
    const defaultQuestionType = catalogs.value.questionTypes[0];
    const defaultQuestionTypeId = defaultQuestionType?.id ?? 0;
    const needsOptions =
      defaultQuestionType?.code === "single_choice" ||
      defaultQuestionType?.code === "multiple_choice";

    formEditor.value = {
      ...structuredClone(initialSaveFormState),
      formTypeId: defaultFormTypeId,
      questions:
        defaultQuestionTypeId > 0
          ? [
              {
                questionTypeId: defaultQuestionTypeId,
                prompt: "",
                helpText: "",
                isRequired: true,
                order: 1,
                active: true,
                options: needsOptions
                  ? [
                      { optionText: "", order: 1, active: true },
                      { optionText: "", order: 2, active: true },
                    ]
                  : [],
              },
            ]
          : [],
    };
  };

  const resetState = () => {
    catalogs.value = structuredClone(initialFormCatalogsState);
    myForms.value = [];
    staffForms.value = [];
    Object.assign(staffPaginated, structuredClone(initialStaffFormPagination));
    currentForm.value = null;
    formEditor.value = structuredClone(initialSaveFormState);
    submissions.value = [];
    Object.assign(
      submissionsPagination,
      structuredClone(initialPaginationState),
    );
    analytics.value = null;
  };

  const getCatalogs = async (force = false) => {
    if (
      !force &&
      catalogs.value.formTypes.length > 0 &&
      catalogs.value.questionTypes.length > 0 &&
      catalogs.value.statuses.length > 0
    ) {
      return Result.ok(catalogs.value);
    }

    return await execCatalogs(() => apiAuth.get("/forms/catalogs"), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error("No se pudieron cargar los catálogos de formularios.");
        }
        return mapperFormCatalogs(extractedData);
      },
      onSuccess: (data) => {
        catalogs.value = data;
      },
      onError: (_) => {},
    });
  };

  const getMyForms = async () => {
    return await execMyForms(() => apiAuth.get("/forms/me"), {
      mapper(res) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        return list.map(mapperMyFormItem);
      },
      onSuccess: (data) => {
        myForms.value = data;
      },
      onError: (_) => {},
    });
  };

  const getPublicFormById = async (id: number) => {
    currentForm.value = null;
    return await execDetail(() => apiAuth.get(`/forms/${id}`), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error("No se encontró el formulario solicitado.");
        }
        return mapperFormDetail(extractedData);
      },
      onSuccess: (data) => {
        currentForm.value = data;
      },
      onError: (_) => {},
    });
  };

  const submitForm = async (id: number, payload: SubmitFormPayload) => {
    return await execAction(
      () => apiAuth.post(`/forms/${id}/submit`, submitFormToJson(payload)),
      {
        mapper(res) {
          const extractedData = res.data?.data ?? {};
          return {
            message:
              res.data?.message ?? "Formulario enviado exitosamente.",
            data: mapperSubmitFormResult(extractedData),
          };
        },
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const getStaffForms = async () => {
    const params: Record<string, unknown> = {
      page: staffPaginated.page,
      page_size: staffPaginated.pageSize,
    };
    if (staffPaginated.q.trim()) {
      params.q = staffPaginated.q.trim();
    }
    if (staffPaginated.statusId > 0) {
      params.status_id = staffPaginated.statusId;
    }
    if (staffPaginated.formTypeId > 0) {
      params.form_type_id = staffPaginated.formTypeId;
    }

    return await execStaffForms(
      () => apiAuth.get("/staff/forms", { params }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperStaffFormListItem),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          staffForms.value = items;
          Object.assign(staffPaginated, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const getStaffFormById = async (id: number) => {
    currentForm.value = null;
    formEditor.value = structuredClone(initialSaveFormState);
    return await execDetail(() => apiAuth.get(`/staff/forms/${id}`), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error("No se encontró el detalle del formulario.");
        }
        return mapperFormDetail(extractedData);
      },
      onSuccess: (data) => {
        currentForm.value = data;
        formEditor.value = mapperFormDetailToSavePayload(data);
      },
      onError: (_) => {},
    });
  };

  const createForm = async (payload: SaveFormPayload) => {
    return await execAction(
      () => apiAuth.post("/staff/forms", saveFormToJson(payload, true)),
      {
        mapper(res) {
          const extractedData = res.data?.data ?? null;
          return {
            message:
              res.data?.message ?? "Formulario creado exitosamente.",
            detail: extractedData ? mapperFormDetail(extractedData) : null,
          };
        },
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const updateForm = async (id: number, payload: SaveFormPayload) => {
    return await execAction(
      () => apiAuth.patch(`/staff/forms/${id}`, saveFormToJson(payload, false)),
      {
        mapper(res) {
          const extractedData = res.data?.data ?? null;
          return {
            message:
              res.data?.message ?? "Formulario actualizado exitosamente.",
            detail: extractedData ? mapperFormDetail(extractedData) : null,
          };
        },
        onSuccess: ({ detail }) => {
          if (detail) {
            currentForm.value = detail;
          }
        },
        onError: (_) => {},
      },
    );
  };

  const updateFormStatus = async (id: number, statusName: string) => {
    return await execAction(
      () =>
        apiAuth.patch(`/staff/forms/${id}/status`, {
          status_name: statusName,
        }),
      {
        mapper: (res) =>
          res.data?.message ?? "Estatus del formulario actualizado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const assignForm = async (id: number, payload: AssignFormPayload) => {
    return await execAction(
      () =>
        apiAuth.post(`/staff/forms/${id}/assign`, assignFormToJson(payload)),
      {
        mapper: (res) =>
          res.data?.message ?? "Formulario asignado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const getFormSubmissions = async (id: number, page = 1, pageSize = 10) => {
    return await execSubmissions(
      () =>
        apiAuth.get(`/staff/forms/${id}/submissions`, {
          params: { page, page_size: pageSize },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const paginate = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperFormSubmissionItem),
            paginate,
          };
        },
        onSuccess: ({ items, paginate }) => {
          submissions.value = items;
          Object.assign(submissionsPagination, paginate);
        },
        onError: (_) => {},
      },
    );
  };

  const getFormAnalytics = async (id: number) => {
    analytics.value = null;
    return await execAnalytics(
      () => apiAuth.get(`/staff/forms/${id}/analytics`),
      {
        mapper(res) {
          const extractedData = res.data?.data ?? null;
          if (!extractedData) {
            throw new Error(
              "No se pudieron cargar las estadísticas del formulario.",
            );
          }
          return mapperFormAnalytics(extractedData);
        },
        onSuccess: (data) => {
          analytics.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  return {
    catalogs,
    myForms,
    staffForms,
    staffPaginated,
    currentForm,
    formEditor,
    submissions,
    submissionsPagination,
    analytics,
    catalogsLoading,
    myFormsLoading,
    staffFormsLoading,
    detailLoading,
    submissionsLoading,
    analyticsLoading,
    actionLoading,
    resetFormEditor,
    resetState,
    getCatalogs,
    getMyForms,
    getPublicFormById,
    submitForm,
    getStaffForms,
    getStaffFormById,
    createForm,
    updateForm,
    updateFormStatus,
    assignForm,
    getFormSubmissions,
    getFormAnalytics,
  };
});
