export const useCompanyStore = defineStore("company", () => {
  const { exec, loading } = useApiResult();
  const { exec: execSub, loading: subLoading } = useApiResult();

  const profile = ref<CompanyProfile>(
    structuredClone(initialCompanyProfileState),
  );
  const members = ref<CompanyMember[]>([]);
  const approvalLogs = ref<CompanyApprovalLog[]>([]);
  const logsPagination = ref<Pagination>(
    structuredClone(initialPaginationState),
  );

  const resetState = () => {
    profile.value = structuredClone(initialCompanyProfileState);
    members.value = [];
    approvalLogs.value = [];
    logsPagination.value = structuredClone(initialPaginationState);
  };

  const getProfile = async () => {
    return await exec(() => apiAuth.get("/company/profile"), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error("Error al obtener el perfil de empresa.");
        }
        return mapperCompanyProfile(extractedData);
      },
      onSuccess: (data) => {
        profile.value = data;
      },
      onError: (_) => {},
    });
  };

  const completeProfile = async (data: CompanyProfile) => {
    const result = await exec(
      () => apiAuth.post("/company/profile", companyProfileToJson(data)),
      {
        mapper(res) {
          const extractedData = res.data?.data ?? null;
          return extractedData ? mapperCompanyProfile(extractedData) : null;
        },
        onSuccess: (mapped) => {
          if (mapped) {
            profile.value = mapped;
          }
        },
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      const authStore = useAuthStore();
      authStore.authData.fullProfile = true;
      authStore.authData.firstSession = false;
      await authStore.getSession();
    }

    return result;
  };

  const updateProfile = async (data: CompanyProfile) => {
    const result = await exec(
      () => apiAuth.patch("/company/profile", companyProfileToJson(data)),
      {
        mapper: (res) =>
          res.data?.message ?? "Empresa actualizada exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getProfile();
    }

    return result;
  };

  const uploadLogo = async (file: File) => {
    const formData = new FormData();
    formData.append("image", file);

    const result = await execSub(
      () => apiAuth.post("/company/logo", formData),
      {
        mapper: (res) =>
          res.data?.message ?? "Logotipo actualizado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getProfile();
    }

    return result;
  };

  const resubmit = async (comment?: string) => {
    const payload = comment?.trim() ? { comment: comment.trim() } : {};
    const result = await execSub(
      () => apiAuth.post("/company/resubmit", payload),
      {
        mapper: (res) =>
          res.data?.message ?? "Empresa reenviada a revisión exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await Promise.allSettled([getProfile(), getApprovalLogs()]);
    }

    return result;
  };

  const getApprovalLogs = async (page = 1, pageSize = 10) => {
    return await execSub(
      () =>
        apiAuth.get("/company/approval-logs", {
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
          approvalLogs.value = items;
          logsPagination.value = paginate;
        },
        onError: (_) => {},
      },
    );
  };

  const getMembers = async () => {
    return await execSub(() => apiAuth.get("/company/members"), {
      mapper(res) {
        const extractedData = res.data?.data ?? [];
        return extractedData.map(mapperCompanyMember);
      },
      onSuccess: (data) => {
        members.value = data;
      },
      onError: (_) => {},
    });
  };

  const addMember = async (email: string, password: string) => {
    const result = await execSub(
      () => apiAuth.post("/company/members", { email, password }),
      {
        mapper: (res) =>
          res.data?.message ?? "Reclutador agregado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getMembers();
    }

    return result;
  };

  const updateMemberStatus = async (id: number, active: boolean) => {
    const result = await execSub(
      () => apiAuth.patch(`/company/members/${id}/status`, { active }),
      {
        mapper: (res) =>
          res.data?.message ?? "Estatus de miembro actualizado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getMembers();
    }

    return result;
  };

  return {
    profile,
    members,
    approvalLogs,
    logsPagination,
    loading,
    subLoading,
    resetState,
    getProfile,
    completeProfile,
    updateProfile,
    uploadLogo,
    resubmit,
    getApprovalLogs,
    getMembers,
    addMember,
    updateMemberStatus,
  };
});
