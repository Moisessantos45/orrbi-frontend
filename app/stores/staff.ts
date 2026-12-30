export const useStaffStore = defineStore("staff", () => {
  const { exec, loading } = useApiResult();
  const { exec: execSub, loading: subLoading } = useApiResult();
  const { exec: execDetail, loading: detailLoading } = useApiResult();
  const { exec: execCandidates, loading: candidatesLoading } = useApiResult();
  const { exec: execCandidateDetail, loading: candidateDetailLoading } =
    useApiResult();
  const { exec: execCandidateLogs, loading: candidateLogsLoading } =
    useApiResult();
  const { exec: execLoginLogs, loading: loginLogsLoading } = useApiResult();

  const profile = ref<StaffProfile>(structuredClone(initialStaffProfileState));
  const users = ref<StaffProfile[]>([]);
  const companies = ref<StaffCompanyListItem[]>([]);
  const companyDetail = ref<StaffCompanyDetail | null>(null);
  const paginated = reactive<StaffCompanyPagination>(
    structuredClone(initialStaffCompanyPagination),
  );
  const companyApprovalLogs = ref<CompanyApprovalLog[]>([]);
  const approvalLogsPagination = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const candidates = ref<StaffCandidateListItem[]>([]);
  const candidatesPaginated = reactive<StaffCandidatePagination>(
    structuredClone(initialStaffCandidatePagination),
  );
  const candidateDetail = ref<StaffCandidateDetail | null>(null);
  const candidateTypeLogs = ref<StaffCandidateTypeLog[]>([]);
  const candidateTypeLogsPagination = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const loginLogs = ref<StaffLoginLogItem[]>([]);
  const loginLogsPaginated = reactive<StaffLoginLogPagination>(
    structuredClone(initialStaffLoginLogPagination),
  );

  const resetState = () => {
    profile.value = structuredClone(initialStaffProfileState);
    users.value = [];
    companies.value = [];
    companyDetail.value = null;
    Object.assign(paginated, structuredClone(initialStaffCompanyPagination));
    companyApprovalLogs.value = [];
    Object.assign(
      approvalLogsPagination,
      structuredClone(initialPaginationState),
    );
    candidates.value = [];
    Object.assign(
      candidatesPaginated,
      structuredClone(initialStaffCandidatePagination),
    );
    candidateDetail.value = null;
    candidateTypeLogs.value = [];
    Object.assign(
      candidateTypeLogsPagination,
      structuredClone(initialPaginationState),
    );
    loginLogs.value = [];
    Object.assign(
      loginLogsPaginated,
      structuredClone(initialStaffLoginLogPagination),
    );
  };

  const getProfile = async () => {
    return await exec(() => apiAuth.get("/staff/profile"), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error("Error al obtener el perfil de staff.");
        }
        return mapperStaffProfile(extractedData);
      },
      onSuccess: (data) => {
        profile.value = data;
      },
      onError: (_) => {},
    });
  };

  const updateProfile = async (data: StaffProfile) => {
    const result = await exec(
      () => apiAuth.patch("/staff/profile", staffProfileToJson(data)),
      {
        mapper: (res) =>
          res.data?.message ?? "Perfil de staff actualizado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getProfile();
    }

    return result;
  };

  const uploadAvatar = async (file: File) => {
    const formData = new FormData();
    formData.append("image", file);

    const result = await execSub(
      () => apiAuth.post("/staff/avatar", formData),
      {
        mapper: (res) =>
          res.data?.message ?? "Avatar actualizado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getProfile();
    }

    return result;
  };

  const getUsers = async () => {
    return await exec(() => apiAuth.get("/staff/users"), {
      mapper(res) {
        const extractedData = res.data?.data ?? [];
        return extractedData.map(mapperStaffProfile);
      },
      onSuccess: (data) => {
        users.value = data;
      },
      onError: (_) => {},
    });
  };

  const getUserById = async (authId: number) => {
    return await execSub(() => apiAuth.get(`/staff/users/${authId}`), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error("No se encontró el usuario de staff.");
        }
        return mapperStaffProfile(extractedData);
      },
      onSuccess: () => {},
      onError: (_) => {},
    });
  };

  const registerStaff = async (payload: RegisterStaffPayload) => {
    const result = await execSub(
      () => apiAuth.post("/staff/users", registerStaffToJson(payload)),
      {
        mapper: (res) =>
          res.data?.message ?? "Usuario de staff registrado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getUsers();
    }

    return result;
  };

  const updateUserStatus = async (authId: number, statusName: string) => {
    const result = await execSub(
      () =>
        apiAuth.patch(`/staff/users/${authId}/status`, {
          status_name: statusName,
        }),
      {
        mapper: (res) =>
          res.data?.message ?? "Estatus de usuario actualizado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess && users.value.length > 0) {
      await getUsers();
    }

    return result;
  };

  const updateUserPassword = async (authId: number, newPassword: string) => {
    return await execSub(
      () =>
        apiAuth.patch(`/staff/users/${authId}/password`, {
          new_password: newPassword,
        }),
      {
        mapper: (res) =>
          res.data?.message ?? "Contraseña actualizada exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const updateUserEmail = async (authId: number, newEmail: string) => {
    const result = await execSub(
      () =>
        apiAuth.patch(`/staff/users/${authId}/email`, {
          new_email: newEmail.trim(),
        }),
      {
        mapper: (res) =>
          res.data?.message ??
          "Correo actualizado exitosamente; se envió un enlace de confirmación al nuevo correo.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess && users.value.length > 0) {
      await getUsers();
    }

    return result;
  };

  const getCompanies = async () => {
    const params: Record<string, unknown> = {
      page: paginated.page,
      page_size: paginated.pageSize,
    };
    if (paginated.statusId) params.status_id = paginated.statusId;
    if (paginated.search.trim()) params.search = paginated.search.trim();

    return await exec(() => apiAuth.get("/staff/companies", { params }), {
      mapper(res) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const meta = res.data?.paginate
          ? mapperPagination(res.data.paginate)
          : structuredClone(initialPaginationState);
        return {
          items: list.map(mapperStaffCompanyListItem),
          meta,
        };
      },
      onSuccess: ({ items, meta }) => {
        companies.value = items;
        Object.assign(paginated, meta);
      },
      onError: (_) => {},
    });
  };

  const getCompanyById = async (id: number) => {
    companyDetail.value = null;
    return await execDetail(() => apiAuth.get(`/staff/companies/${id}`), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error("No se encontró el detalle de la empresa.");
        }
        return mapperStaffCompanyDetail(extractedData);
      },
      onSuccess: (data) => {
        companyDetail.value = data;
      },
      onError: (_) => {},
    });
  };

  const registerCompany = async (payload: RegisterStaffCompanyPayload) => {
    const result = await execSub(
      () =>
        apiAuth.post("/staff/companies", registerStaffCompanyToJson(payload)),
      {
        mapper: (res) =>
          res.data?.message ?? "Empresa registrada exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    return result;
  };

  const updateCompany = async (
    id: number,
    payload: UpdateStaffCompanyPayload,
  ) => {
    return await execSub(
      () =>
        apiAuth.patch(
          `/staff/companies/${id}`,
          updateStaffCompanyToJson(payload),
        ),
      {
        mapper: (res) =>
          res.data?.message ?? "Empresa actualizada exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const reviewCompany = async (
    id: number,
    statusName: string,
    comment: string,
  ) => {
    return await execSub(
      () =>
        apiAuth.patch(`/staff/companies/${id}/review`, {
          status_name: statusName,
          comment: comment.trim(),
        }),
      {
        mapper: (res) =>
          res.data?.message ?? "Revisión de empresa registrada exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );
  };

  const getCompanyApprovalLogs = async (id: number, page = 1, pageSize = 10) => {
    return await execSub(
      () =>
        apiAuth.get(`/staff/companies/${id}/approval-logs`, {
          params: { page, page_size: pageSize },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const paginate = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperCompanyApprovalLog),
            paginate,
          };
        },
        onSuccess: ({ items, paginate }) => {
          companyApprovalLogs.value = items;
          Object.assign(approvalLogsPagination, paginate);
        },
        onError: (_) => {},
      },
    );
  };

  const getCandidates = async () => {
    const params: Record<string, unknown> = {
      page: candidatesPaginated.page,
      page_size: candidatesPaginated.pageSize,
    };
    if (candidatesPaginated.q.trim()) {
      params.q = candidatesPaginated.q.trim();
    }
    if (candidatesPaginated.candidateType.trim()) {
      params.candidate_type = candidatesPaginated.candidateType.trim();
    }
    if (candidatesPaginated.statusId > 0) {
      params.status_id = candidatesPaginated.statusId;
    }

    return await execCandidates(
      () => apiAuth.get("/staff/candidates", { params }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperStaffCandidateListItem),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          candidates.value = items;
          Object.assign(candidatesPaginated, meta);
        },
        onError: (_) => {},
      },
    );
  };

  const getCandidateById = async (authId: number) => {
    candidateDetail.value = null;
    return await execCandidateDetail(
      () => apiAuth.get(`/staff/candidates/${authId}`),
      {
        mapper(res) {
          const extractedData = res.data?.data ?? null;
          if (!extractedData) {
            throw new Error("No se encontró el detalle del candidato.");
          }
          return mapperStaffCandidateDetail(extractedData);
        },
        onSuccess: (data) => {
          candidateDetail.value = data;
        },
        onError: (_) => {},
      },
    );
  };

  const changeCandidateType = async (
    authId: number,
    payload: ChangeCandidateTypePayload,
  ) => {
    return await execSub(
      () =>
        apiAuth.patch(
          `/staff/candidates/${authId}/type`,
          changeCandidateTypeToJson(payload),
        ),
      {
        mapper(res) {
          const extractedData = res.data?.data ?? null;
          return {
            message:
              res.data?.message ??
              "Tipo de candidato actualizado exitosamente.",
            detail: extractedData
              ? mapperStaffCandidateDetail(extractedData)
              : null,
          };
        },
        onSuccess: ({ detail }) => {
          if (detail) {
            candidateDetail.value = detail;
          }
        },
        onError: (_) => {},
      },
    );
  };

  const getCandidateTypeLogs = async (
    authId: number,
    page = 1,
    pageSize = 10,
  ) => {
    return await execCandidateLogs(
      () =>
        apiAuth.get(`/staff/candidates/${authId}/type-logs`, {
          params: { page, page_size: pageSize },
        }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const paginate = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperStaffCandidateTypeLog),
            paginate,
          };
        },
        onSuccess: ({ items, paginate }) => {
          candidateTypeLogs.value = items;
          Object.assign(candidateTypeLogsPagination, paginate);
        },
        onError: (_) => {},
      },
    );
  };

  const getLoginLogs = async () => {
    const params: Record<string, unknown> = {
      page: loginLogsPaginated.page,
      page_size: loginLogsPaginated.pageSize,
    };
    if (loginLogsPaginated.q.trim()) {
      params.q = loginLogsPaginated.q.trim();
    }
    if (loginLogsPaginated.role.trim()) {
      params.role = loginLogsPaginated.role.trim();
    }
    if (loginLogsPaginated.success === "true" || loginLogsPaginated.success === "false") {
      params.success = loginLogsPaginated.success;
    }
    if (loginLogsPaginated.platform.trim()) {
      params.platform = loginLogsPaginated.platform.trim();
    }
    if (loginLogsPaginated.from.trim()) {
      params.from = loginLogsPaginated.from.trim();
    }
    if (loginLogsPaginated.to.trim()) {
      params.to = loginLogsPaginated.to.trim();
    }
    if (loginLogsPaginated.authId > 0) {
      params.auth_id = loginLogsPaginated.authId;
    }

    return await execLoginLogs(
      () => apiAuth.get("/staff/login-logs", { params }),
      {
        mapper(res) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          const meta = res.data?.paginate
            ? mapperPagination(res.data.paginate)
            : structuredClone(initialPaginationState);
          return {
            items: list.map(mapperStaffLoginLogItem),
            meta,
          };
        },
        onSuccess: ({ items, meta }) => {
          loginLogs.value = items;
          Object.assign(loginLogsPaginated, meta);
        },
        onError: (_) => {},
      },
    );
  };

  return {
    profile,
    users,
    companies,
    companyDetail,
    paginated,
    companyApprovalLogs,
    approvalLogsPagination,
    candidates,
    candidatesPaginated,
    candidateDetail,
    candidateTypeLogs,
    candidateTypeLogsPagination,
    loginLogs,
    loginLogsPaginated,
    loading,
    subLoading,
    detailLoading,
    candidatesLoading,
    candidateDetailLoading,
    candidateLogsLoading,
    loginLogsLoading,
    resetState,
    getProfile,
    updateProfile,
    uploadAvatar,
    getUsers,
    getUserById,
    registerStaff,
    updateUserStatus,
    updateUserPassword,
    updateUserEmail,
    getCompanies,
    getCompanyById,
    registerCompany,
    updateCompany,
    reviewCompany,
    getCompanyApprovalLogs,
    getCandidates,
    getCandidateById,
    changeCandidateType,
    getCandidateTypeLogs,
    getLoginLogs,
  };
});
