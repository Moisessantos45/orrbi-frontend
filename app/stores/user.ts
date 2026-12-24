
export const useUserStore = defineStore("user", () => {
  const { exec, loading, alertMessage } = useApiResult();
  const dataForm = reactive<User>(structuredClone(initialUserState));

  const resetUserState = () => {
    Object.assign(dataForm, structuredClone(initialUserState));
  };

  const getUser = async () => {
    return await exec(() => apiAuth.get("/users/me"), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error(
            "Error al obtener el perfil del usuario. Por favor, intenta de nuevo.",
          );
        }
        return mapperUser(extractedData);
      },
      onSuccess: (data) => {
        Object.assign(dataForm, structuredClone(data));
      },
      onError: () => { },
    });
  };

  const create = async () => {
    const result = await exec(
      () => apiAuth.post("/users/complete-profile", userToJson(dataForm)),
      {
        mapper(res) {
          const success = res.data.success ?? false;
          if (!success) {
            throw new Error(
              "Error al completar el perfil. Por favor, intenta de nuevo.",
            );
          }
          return res.data.message ?? "Perfil completado exitosamente";
        },
        onSuccess: () => {},
        onError: () => {},
      },
    );

    if (result.isSuccess) {
      const authStore = useAuthStore();
      authStore.authData.fullProfile = true;
      authStore.authData.firstSession = false;
      await Promise.allSettled([getUser(), authStore.getSession()]);
    }

    return result;
  };

  const update = async () => {
    const result = await exec(() => apiAuth.put("/users", userToJson(dataForm)), {
      mapper(res) {
        const extractedMessage = res.data?.message ?? "";
        if (!extractedMessage) {
          throw new Error(
            "Error al actualizar el perfil. Por favor, intenta de nuevo.",
          );
        }
        return extractedMessage;
      },
      onSuccess: () => {},
      onError: () => {},
    });

    if (result.isSuccess) {
      const authStore = useAuthStore();
      authStore.authData.fullProfile = true;
      await getUser();
    }

    return result;
  };

  const uploadAvatar = async (file: File) => {
    const formData = new FormData();
    formData.append("image", file);

    const result = await exec(
      () =>
        apiAuth.post("/users/upload-avatar", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }),
      {
        mapper(res) {
          const success = res.data.success ?? false;
          if (!success) {
            throw new Error(
              "Error al subir el avatar. Por favor, intenta de nuevo.",
            );
          }
          return res.data.message ?? "Avatar subido exitosamente";
        },
        onSuccess: () => {},
        onError: () => {},
      },
    );

    if (result.isSuccess) {
      await getUser();
    }

    return result;
  };


  return {
    dataForm,
    loading,
    alertMessage,
    resetUserState,
    getUser,
    create,
    update,
    uploadAvatar,
  };
});
