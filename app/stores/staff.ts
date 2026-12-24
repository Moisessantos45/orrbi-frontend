export const useStaffStore = defineStore("staff", () => {
  const { exec, loading } = useApiResult();
  const { exec: execSub, loading: subLoading } = useApiResult();

  const profile = ref<StaffProfile>(structuredClone(initialStaffProfileState));
  const users = ref<StaffProfile[]>([]);
  const companies = ref<StaffCompanyListItem[]>([]);
  const companiesPagination = ref<Pagination>(
    structuredClone(initialPaginationState),
  );
  const companyApprovalLogs = ref<CompanyApprovalLog[]>([]);
  const approvalLogsPagination = ref<Pagination>(
    structuredClone(initialPaginationState),
  );

  const resetState = () => {
    profile.value = structuredClone(initialStaffProfileState);
    users.value = [];
    companies.value = [];
    companiesPagination.value = structuredClone(initialPaginationState);
    companyApprovalLogs.value = [];
    approvalLogsPagination.value = structuredClone(initialPaginationState);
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

    if (result.isSuccess) {
      await getUsers();
    }

    return result;
  };

  const getCompanies = async (params?: {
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

    return await exec(() => apiAuth.get("/staff/companies", { params: query }), {
      mapper(res) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const paginate = res.data?.paginate
          ? mapperPagination(res.data.paginate)
          : structuredClone(initialPaginationState);
        return {
          items: list.map(mapperStaffCompanyListItem),
          paginate,
        };
      },
      onSuccess: ({ items, paginate }) => {
        companies.value = items;
        companiesPagination.value = paginate;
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
          approvalLogsPagination.value = paginate;
        },
        onError: (_) => {},
      },
    );
  };

  return {
    profile,
    users,
    companies,
    companiesPagination,
    companyApprovalLogs,
    approvalLogsPagination,
    loading,
    subLoading,
    resetState,
    getProfile,
    updateProfile,
    uploadAvatar,
    getUsers,
    registerStaff,
    updateUserStatus,
    getCompanies,
    registerCompany,
    reviewCompany,
    getCompanyApprovalLogs,
  };
});
