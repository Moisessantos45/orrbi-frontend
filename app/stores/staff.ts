export const useStaffStore = defineStore("staff", () => {
  const { exec, loading } = useApiResult();
  const { exec: execSub, loading: subLoading } = useApiResult();

  const profile = ref<StaffProfile>(structuredClone(initialStaffProfileState));

  const resetState = () => {
    profile.value = structuredClone(initialStaffProfileState);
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

  return {
    profile,
    loading,
    subLoading,
    resetState,
    getProfile,
    updateProfile,
    uploadAvatar,
  };
});
