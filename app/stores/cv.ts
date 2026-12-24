import { isAxiosError } from "axios";

const resolveCvFileUrl = (rawUrl: string): string => {
  if (!rawUrl) return "";
  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
    return rawUrl;
  }
  const nuxtApp = tryUseNuxtApp();
  const apiBase =
    (nuxtApp?.$config?.public?.apiBase as string) ||
    "http://localhost:4113/api/v1";
  try {
    const origin = new URL(apiBase).origin;
    return `${origin}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
  } catch {
    return rawUrl;
  }
};

export const useCvStore = defineStore("cv", () => {
  const { exec: execEngines, loading: enginesLoading } = useApiResult();
  const { exec: execGenerate, loading: generating } = useApiResult();
  const { exec: execSave, loading: saving } = useApiResult();

  const engines = ref<CvEnginesInfo>(structuredClone(initialCvEnginesInfo));
  const previewUrl = ref("");
  const previewMode = ref<"blob" | "saved" | "none">("none");
  const compiling = ref(false);
  const compileError = ref("");
  const compileLog = ref("");
  const lastGenerated = ref<CvGeneratedResult | null>(null);

  const revokePreviewBlob = () => {
    if (previewMode.value === "blob" && previewUrl.value) {
      URL.revokeObjectURL(previewUrl.value);
    }
  };

  const clearCompileErrors = () => {
    compileError.value = "";
    compileLog.value = "";
  };

  const resetState = () => {
    revokePreviewBlob();
    previewUrl.value = "";
    previewMode.value = "none";
    clearCompileErrors();
    lastGenerated.value = null;
  };

  const getEngines = async () => {
    return await execEngines(() => apiPublic.get("/cv/engines"), {
      mapper(res) {
        const raw = res.data?.data ?? res.data ?? {};
        return mapperCvEngines(raw);
      },
      onSuccess: (data) => {
        engines.value = data;
      },
      onError: (_) => {},
    });
  };

  const generateFromProfile = async (
    engine: CvEngine = "typst",
    template = "harvard",
  ) => {
    clearCompileErrors();
    const result = await execGenerate(
      () => apiAuth.post("/cv/generate", { engine, template }),
      {
        mapper(res) {
          const raw = res.data?.data ?? res.data ?? {};
          return mapperCvGeneratedResult(raw);
        },
        onSuccess: (data) => {
          lastGenerated.value = data;
          if (data.curriculumVitaeUrl) {
            revokePreviewBlob();
            previewUrl.value = resolveCvFileUrl(data.curriculumVitaeUrl);
            previewMode.value = "saved";
          }
        },
        onError: (err) => {
          compileError.value = err.msg;
        },
      },
    );

    if (result.isSuccess) {
      const candidateStore = useCandidateStore();
      await candidateStore.getProfile();
    }

    return result;
  };

  const compilePreview = async (engine: CvEngine, content: string) => {
    clearCompileErrors();
    compiling.value = true;

    try {
      const response = await apiAuth.post(
        "/cv/compile",
        {
          engine,
          content,
          save_as_cv: false,
        },
        {
          responseType: "blob",
        },
      );

      const pdfBlob = new Blob([response.data], { type: "application/pdf" });
      revokePreviewBlob();
      previewUrl.value = URL.createObjectURL(pdfBlob);
      previewMode.value = "blob";
      return Result.ok(previewUrl.value);
    } catch (error) {
      let msg = "Error al compilar el documento.";
      let log = "";

      if (isAxiosError(error)) {
        const responseData = error.response?.data;
        if (responseData instanceof Blob) {
          try {
            const text = await responseData.text();
            const parsed = JSON.parse(text) as Record<string, unknown>;
            msg =
              getString(parsed.error) ||
              getString(parsed.message) ||
              msg;
            log = getString(parsed.log);
          } catch {
            msg = errorHandler(error).msg;
          }
        } else if (responseData && typeof responseData === "object") {
          const parsed = responseData as Record<string, unknown>;
          msg =
            getString(parsed.error) ||
            getString(parsed.message) ||
            errorHandler(error).msg;
          log = getString(parsed.log);
        } else {
          msg = errorHandler(error).msg;
        }
      } else {
        msg = errorHandler(error).msg;
      }

      compileError.value = msg;
      compileLog.value = log;
      return Result.fail({ msg, log });
    } finally {
      compiling.value = false;
    }
  };

  const compileAndSave = async (engine: CvEngine, content: string) => {
    clearCompileErrors();
    const result = await execSave(
      () =>
        apiAuth.post("/cv/compile", {
          engine,
          content,
          save_as_cv: true,
        }),
      {
        mapper(res) {
          const raw = res.data?.data ?? res.data ?? {};
          return mapperCvGeneratedResult(raw);
        },
        onSuccess: (data) => {
          lastGenerated.value = data;
          if (data.curriculumVitaeUrl) {
            revokePreviewBlob();
            previewUrl.value = resolveCvFileUrl(data.curriculumVitaeUrl);
            previewMode.value = "saved";
          }
        },
        onError: (err) => {
          compileError.value = err.msg;
        },
      },
    );

    if (result.isSuccess) {
      const candidateStore = useCandidateStore();
      await candidateStore.getProfile();
    }

    return result;
  };

  return {
    engines,
    previewUrl,
    previewMode,
    enginesLoading,
    compiling,
    saving,
    generating,
    compileError,
    compileLog,
    lastGenerated,
    clearCompileErrors,
    resetState,
    getEngines,
    generateFromProfile,
    compilePreview,
    compileAndSave,
  };
});
