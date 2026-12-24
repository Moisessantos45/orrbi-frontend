export const useCandidateStore = defineStore("candidate", () => {
  const { exec, loading } = useApiResult();
  const { exec: execSub, loading: subLoading } = useApiResult();

  const profile = ref<CandidateProfile>(
    structuredClone(initialCandidateProfileState),
  );
  const skills = ref<CandidateSkill[]>([]);
  const languages = ref<CandidateLanguage[]>([]);
  const trajectories = ref<CandidateTrajectory[]>([]);

  const resetState = () => {
    profile.value = structuredClone(initialCandidateProfileState);
    skills.value = [];
    languages.value = [];
    trajectories.value = [];
  };

  const getProfile = async () => {
    return await exec(() => apiAuth.get("/candidate/profile"), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error("Error al obtener el perfil de candidato.");
        }
        return mapperCandidateProfile(extractedData);
      },
      onSuccess: (data) => {
        profile.value = data;
      },
      onError: (_) => {},
    });
  };

  const completeProfile = async (
    data: CandidateProfile,
    includeAcademic: boolean,
  ) => {
    const result = await exec(
      () =>
        apiAuth.post(
          "/candidate/profile",
          candidateProfileToJson(data, includeAcademic),
        ),
      {
        mapper(res) {
          const extractedData = res.data?.data ?? null;
          return extractedData ? mapperCandidateProfile(extractedData) : null;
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

  const updateProfile = async (
    data: CandidateProfile,
    includeAcademic: boolean,
  ) => {
    const result = await exec(
      () =>
        apiAuth.patch(
          "/candidate/profile",
          candidateProfileToJson(data, includeAcademic),
        ),
      {
        mapper: (res) =>
          res.data?.message ?? "Perfil actualizado exitosamente.",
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
      () => apiAuth.post("/candidate/avatar", formData),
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

  const uploadCv = async (file: File) => {
    const formData = new FormData();
    formData.append("cv", file);

    const result = await execSub(
      () => apiAuth.post("/candidate/cv", formData),
      {
        mapper: (res) => res.data?.message ?? "CV actualizado exitosamente.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getProfile();
    }

    return result;
  };

  const getSkills = async () => {
    return await execSub(() => apiAuth.get("/candidate/skills"), {
      mapper(res) {
        const extractedData = res.data?.data ?? [];
        return extractedData.map(mapperCandidateSkill);
      },
      onSuccess: (data) => {
        skills.value = data;
      },
      onError: (_) => {},
    });
  };

  const addSkill = async (skillId: number, level: number) => {
    const result = await execSub(
      () =>
        apiAuth.post("/candidate/skills", {
          skill_id: skillId,
          level,
        }),
      {
        mapper: (res) => res.data?.message ?? "Habilidad agregada.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getSkills();
    }

    return result;
  };

  const updateSkill = async (id: number, level: number) => {
    const result = await execSub(
      () => apiAuth.patch(`/candidate/skills/${id}`, { level }),
      {
        mapper: (res) => res.data?.message ?? "Habilidad actualizada.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getSkills();
    }

    return result;
  };

  const deleteSkill = async (id: number) => {
    const result = await execSub(
      () => apiAuth.delete(`/candidate/skills/${id}`),
      {
        mapper: (res) => res.data?.message ?? "Habilidad eliminada.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getSkills();
    }

    return result;
  };

  const getLanguages = async () => {
    return await execSub(() => apiAuth.get("/candidate/languages"), {
      mapper(res) {
        const extractedData = res.data?.data ?? [];
        return extractedData.map(mapperCandidateLanguage);
      },
      onSuccess: (data) => {
        languages.value = data;
      },
      onError: (_) => {},
    });
  };

  const addLanguage = async (languageId: number, level: string) => {
    const result = await execSub(
      () =>
        apiAuth.post("/candidate/languages", {
          language_id: languageId,
          level,
        }),
      {
        mapper: (res) => res.data?.message ?? "Idioma agregado.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getLanguages();
    }

    return result;
  };

  const updateLanguage = async (id: number, level: string) => {
    const result = await execSub(
      () => apiAuth.patch(`/candidate/languages/${id}`, { level }),
      {
        mapper: (res) => res.data?.message ?? "Idioma actualizado.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getLanguages();
    }

    return result;
  };

  const deleteLanguage = async (id: number) => {
    const result = await execSub(
      () => apiAuth.delete(`/candidate/languages/${id}`),
      {
        mapper: (res) => res.data?.message ?? "Idioma eliminado.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getLanguages();
    }

    return result;
  };

  const getTrajectories = async () => {
    return await execSub(() => apiAuth.get("/candidate/trajectories"), {
      mapper(res) {
        const extractedData = res.data?.data ?? [];
        return extractedData.map(mapperCandidateTrajectory);
      },
      onSuccess: (data) => {
        trajectories.value = data;
      },
      onError: (_) => {},
    });
  };

  const addTrajectory = async (trajectory: Partial<CandidateTrajectory>) => {
    const result = await execSub(
      () =>
        apiAuth.post(
          "/candidate/trajectories",
          candidateTrajectoryToJson(trajectory),
        ),
      {
        mapper: (res) => res.data?.message ?? "Trayectoria agregada.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getTrajectories();
    }

    return result;
  };

  const updateTrajectory = async (
    id: number,
    trajectory: Partial<CandidateTrajectory>,
  ) => {
    const result = await execSub(
      () =>
        apiAuth.patch(
          `/candidate/trajectories/${id}`,
          candidateTrajectoryToJson(trajectory),
        ),
      {
        mapper: (res) => res.data?.message ?? "Trayectoria actualizada.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getTrajectories();
    }

    return result;
  };

  const deleteTrajectory = async (id: number) => {
    const result = await execSub(
      () => apiAuth.delete(`/candidate/trajectories/${id}`),
      {
        mapper: (res) => res.data?.message ?? "Trayectoria eliminada.",
        onSuccess: () => {},
        onError: (_) => {},
      },
    );

    if (result.isSuccess) {
      await getTrajectories();
    }

    return result;
  };

  return {
    profile,
    skills,
    languages,
    trajectories,
    loading,
    subLoading,
    resetState,
    getProfile,
    completeProfile,
    updateProfile,
    uploadAvatar,
    uploadCv,
    getSkills,
    addSkill,
    updateSkill,
    deleteSkill,
    getLanguages,
    addLanguage,
    updateLanguage,
    deleteLanguage,
    getTrajectories,
    addTrajectory,
    updateTrajectory,
    deleteTrajectory,
  };
});
