type LoginFlowResult =
  | { status: "AUTHENTICATED"; token: string; auth: Auth }
  | { status: "PENDING_2FA" };

const PENDING_2FA_STORAGE_KEY = "orrbi_pending_2fa";

const readPendingTwoFactor = (): boolean => {
  try {
    return sessionStorage.getItem(PENDING_2FA_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

const writePendingTwoFactor = (pending: boolean) => {
  try {
    if (pending) {
      sessionStorage.setItem(PENDING_2FA_STORAGE_KEY, "1");
    } else {
      sessionStorage.removeItem(PENDING_2FA_STORAGE_KEY);
    }
  } catch {}
};

export const useAuthStore = defineStore("auth", () => {
  const { exec, loading } = useApiResult();
  const { exec: execRoles, loading: rolesLoading } = useApiResult();
  const authenticated = ref(false);
  const alertMessage = ref<AlertState>({ error: false, msg: "" });
  const authData = ref<Auth>(structuredClone(initialAuthState));
  const publicRoles = ref<BaseDropdownOption[]>([]);
  const internalRoles = ref<BaseDropdownOption[]>([]);
  const accountNotVerified = ref(false);
  const requiresTwoFactor = ref(readPendingTwoFactor());
  const totpData = ref<TotpSetup>(structuredClone(initialTotpSetup));
  const token = ref("");
  const suppressAutoRefresh = ref(false);
  let sessionRequest: Promise<void> | null = null;

  const setPendingTwoFactor = (pending: boolean) => {
    requiresTwoFactor.value = pending;
    writePendingTwoFactor(pending);
  };

  const setAuthenticated = (value: boolean) => {
    authenticated.value = value;
  };

  const setAlertMessage = (message: AlertState) => {
    alertMessage.value = message;

    setTimeout(() => {
      alertMessage.value = { error: false, msg: "" };
    }, 5000);
  };

  const getToken = () => {
    return token.value || authData.value.token || "";
  };

  const setToken = (newToken: string) => {
    token.value = newToken;
    authData.value.token = newToken;
    suppressAutoRefresh.value = false;
  };

  const getHeaders = () => ({
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const clearAlert = () => {
    setTimeout(() => {
      alertMessage.value = { error: false, msg: "" };
    }, 5000);
  };

  const clearAuthData = (keepPendingTwoFactor = false) => {
    authData.value = structuredClone(initialAuthState);
    authenticated.value = false;
    token.value = "";
    accountNotVerified.value = false;
    totpData.value = structuredClone(initialTotpSetup);
    if (!keepPendingTwoFactor) {
      setPendingTwoFactor(false);
    }
  };

  const defaultRoleById: Record<number, string> = {
    1: "admin",
    2: "manager",
    3: "coordinator",
    4: "company",
    5: "student",
    6: "graduate",
    7: "external",
  };

  const getRoleNameById = (roleId: number): string => {
    const found =
      publicRoles.value.find((role) => role.id === roleId) ||
      internalRoles.value.find((role) => role.id === roleId);
    if (found?.label) {
      return found.label.trim().toLowerCase();
    }
    return defaultRoleById[roleId] ?? "";
  };

  const currentRoleName = computed(() =>
    getRoleNameById(authData.value.roleId),
  );

  const profileType = computed<"candidate" | "company" | "staff" | null>(() => {
    const role = currentRoleName.value;
    if (role === "student" || role === "graduate" || role === "external") {
      return "candidate";
    }
    if (role === "company") {
      return "company";
    }
    if (role === "admin" || role === "manager" || role === "coordinator") {
      return "staff";
    }
    return null;
  });

  const isAcademicRequired = computed(
    () =>
      currentRoleName.value === "student" ||
      currentRoleName.value === "graduate",
  );

  const isDemoAccount = computed(() => {
    const email = (authData.value.email || "").trim().toLowerCase();
    if (!email) return false;
    const rawDomains = String(
      useRuntimeConfig().public.demoEmailDomains || "",
    ).trim();
    if (!rawDomains) return false;
    const lowerRaw = rawDomains.toLowerCase();
    if (lowerRaw === "off" || lowerRaw === "none") return false;
    const suffixes = rawDomains
      .split(",")
      .map((d) => d.trim().toLowerCase())
      .filter(Boolean)
      .map((d) => (d.startsWith("@") ? d : `@${d}`));
    return suffixes.some((suffix) => email.endsWith(suffix));
  });

  const defaultHomeRoute = computed(() => {
    const incomplete =
      authData.value.fullProfile === false && profileType.value !== "staff";
    if (incomplete) return "/profile";

    const role = currentRoleName.value;
    if (role === "student" || role === "graduate" || role === "external") {
      return "/feed";
    }
    if (role === "company") {
      return "/company/analytics";
    }
    if (role === "admin" || role === "manager" || role === "coordinator") {
      return "/staff/analytics";
    }
    return "/profile";
  });

  const getPublicRoles = async () => {
    return await execRoles(() => apiPublic.get("/auth/roles/public"), {
      mapper(res) {
        const extractedData = res.data?.data ?? [];
        if (!extractedData) {
          throw new Error(
            "Error al obtener los roles públicos. Por favor, intenta de nuevo.",
          );
        }

        return extractedData.map(mapperGenericDropdownOption);
      },
      onSuccess: (data) => {
        publicRoles.value = data;
      },
      onError: (_) => {},
    });
  };

  const getInternalRoles = async () => {
    return await execRoles(() => apiAuth.get("/auth/roles/internal"), {
      mapper(res) {
        const extractedData = res.data?.data ?? [];
        if (!extractedData) {
          throw new Error(
            "Error al obtener los roles internos. Por favor, intenta de nuevo.",
          );
        }

        return extractedData.map(mapperGenericDropdownOption);
      },
      onSuccess: (data) => {
        internalRoles.value = data;
      },
      onError: (_) => {},
    });
  };

  const getRefreshToken = async () => {
    let refreshedToken = "";
    await exec(
      () =>
        apiAuth.post(
          "/auth/refresh-token",
          {},
          {
            withCredentials: true,
          },
        ),
      {
        mapper: (res) => {
          const extractedData = res.data?.data ?? null;
          if (!extractedData || !extractedData.token) {
            throw new Error(
              "Error al refrescar el token. Por favor, intenta de nuevo.",
            );
          }

          return extractedData.token.toString();
        },
        onSuccess: (mappedData) => {
          authData.value.token = mappedData;
          token.value = mappedData;
          refreshedToken = mappedData;
        },
        onError: () => {
          authenticated.value = false;
        },
      },
    );

    if (!refreshedToken) {
      throw new Error("No se pudo obtener un nuevo token");
    }

    return refreshedToken;
  };

  const getSession = async () => {
    if (sessionRequest) return sessionRequest;

    sessionRequest = (async () => {
      if (requiresTwoFactor.value && !getToken()) {
        authenticated.value = false;
        return;
      }

      if (suppressAutoRefresh.value && !getToken()) {
        return;
      }

      if (!getToken()) {
        try {
          await getRefreshToken();
        } catch {
          clearAuthData(requiresTwoFactor.value);
          return;
        }
      }

      await exec(() => apiAuth.get("/auth/session"), {
        mapper: (res) => {
          const extractedData = res.data?.data ?? null;
          return extractedData ? authMapper(extractedData) : null;
        },
        onSuccess: (mappedData) => {
          if (mappedData) {
            const currentToken = getToken();
            authData.value = {
              ...mappedData,
              token: mappedData.token || currentToken,
            };
            authenticated.value = true;
            setPendingTwoFactor(false);
          } else {
            authenticated.value = false;
          }
        },
        onError: () => {
          authenticated.value = false;
        },
      });
    })();

    try {
      await sessionRequest;
    } finally {
      sessionRequest = null;
    }
  };

  const register = async (email: string, password: string, role?: string) => {
    const payload = role ? { email, password, role } : { email, password };
    return await exec(() => apiPublic.post("/auth/register", payload), {
      mapper: (res) =>
        res.data?.message ??
        "Usuario registrado exitosamente, por favor verifica tu correo para activar tu cuenta",
      onSuccess: (msg) => {
        alertMessage.value = { error: false, msg };
      },
      onError: (errorMsg) => {
        alertMessage.value = { error: true, msg: errorMsg.msg };
      },
    });
  };

  const verifyAccount = async (confirmToken: string) => {
    const result = await exec(
      () =>
        apiPublic.get("/auth/confirm-account", {
          headers: { Authorization: `Bearer ${confirmToken}` },
        }),
      {
        mapper: (res) =>
          res.data?.message ??
          "Tu cuenta ha sido confirmada exitosamente, ya puedes iniciar sesión",
        onSuccess: (msg) => {
          alertMessage.value = { error: false, msg };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );

    clearAlert();
    return result;
  };

  const login = async (email: string, password: string) => {
    accountNotVerified.value = false;
    setPendingTwoFactor(false);

    return await exec(() => apiAuth.post("/auth/login", { email, password }), {
      mapper: (res) => {
        const isPendingTwoFactor =
          res.status === 202 || res.data?.code === "PENDING_2FA";

        if (isPendingTwoFactor) {
          return { status: "PENDING_2FA" } as LoginFlowResult;
        }

        const extractedData = res.data?.data ?? null;
        const accessToken = extractedData?.token?.toString() ?? "";

        if (!extractedData || !accessToken) {
          throw new Error(
            "Error al iniciar sesión. Por favor, intenta de nuevo.",
          );
        }

        return {
          status: "AUTHENTICATED",
          token: accessToken,
          auth: authMapper(extractedData),
        } as LoginFlowResult;
      },
      onSuccess: (mappedData) => {
        if (mappedData.status === "PENDING_2FA") {
          clearAuthData(true);
          setPendingTwoFactor(true);
          suppressAutoRefresh.value = true;
          alertMessage.value = {
            error: false,
            msg: "Se requiere verificación de dos factores.",
          };
          return;
        }

        authData.value = mappedData.auth;
        setToken(mappedData.token);
        authenticated.value = true;
        suppressAutoRefresh.value = false;
        setPendingTwoFactor(false);
        alertMessage.value = {
          error: false,
          msg: "Inicio de sesión exitoso.",
        };
      },
      onError: (errorMsg) => {
        const isNotVerified =
          errorMsg.status === 403 && errorMsg.code === "EMAIL_NOT_VERIFIED";
        alertMessage.value = {
          error: true,
          msg: isNotVerified ? "Correo no verificado." : errorMsg.msg,
        };
        accountNotVerified.value = isNotVerified;
        setPendingTwoFactor(false);
      },
    });
  };

  const verifyLoginTwoFactor = async (code: string) => {
    return await exec(
      () =>
        apiAuth.post(
          "/auth/verify-2fa",
          { code: code.trim() },
          { withCredentials: true },
        ),
      {
        mapper: (res) => {
          const extractedData = res.data?.data ?? null;
          const accessToken = extractedData?.token?.toString() ?? "";

          if (!extractedData || !accessToken) {
            throw new Error(
              "Error al verificar el código 2FA. Por favor, intenta de nuevo.",
            );
          }

          return {
            token: accessToken,
            auth: authMapper(extractedData),
          };
        },
        onSuccess: ({ token: accessToken, auth }) => {
          authData.value = auth;
          setToken(accessToken);
          authenticated.value = true;
          suppressAutoRefresh.value = false;
          setPendingTwoFactor(false);
          alertMessage.value = {
            error: false,
            msg: "Código 2FA verificado correctamente.",
          };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );
  };

  const enableTwoFactor = async () => {
    return await exec(() => apiAuth.post("/auth/2fa/enable"), {
      mapper: (res) => {
        const extractedData = res.data?.data ?? null;
        if (!extractedData || !extractedData.uri || !extractedData.secret) {
          throw new Error(
            "Error al generar la configuración de dos factores.",
          );
        }
        return {
          uri: extractedData.uri.toString(),
          secret: extractedData.secret.toString(),
        } as TotpSetup;
      },
      onSuccess: (data) => {
        totpData.value = data;
        alertMessage.value = {
          error: false,
          msg: "Escanea el código QR y confirma tu código TOTP para activar 2FA.",
        };
      },
      onError: (errorMsg) => {
        alertMessage.value = { error: true, msg: errorMsg.msg };
      },
    });
  };

  const confirmTwoFactor = async (code: string) => {
    return await exec(
      () => apiAuth.post("/auth/2fa/confirm", { code: code.trim() }),
      {
        mapper: (res) =>
          res.data?.message ?? "2FA activado exitosamente.",
        onSuccess: (msg) => {
          authData.value.twoFactorEnabled = true;
          totpData.value = structuredClone(initialTotpSetup);
          alertMessage.value = { error: false, msg };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );
  };

  const disableTwoFactor = async (password: string, code: string) => {
    return await exec(
      () =>
        apiAuth.post("/auth/2fa/disable", {
          password,
          code: code.trim(),
        }),
      {
        mapper: (res) =>
          res.data?.message ?? "2FA deshabilitado exitosamente.",
        onSuccess: (msg) => {
          alertMessage.value = { error: false, msg };
          totpData.value = structuredClone(initialTotpSetup);
          authData.value.twoFactorEnabled = false;
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );
  };

  const forwardEmailVerification = async (email: string) => {
    const result = await exec(
      () =>
        apiPublic.post("/auth/forward-email-verification", {
          email,
        }),
      {
        mapper: (res) =>
          res.data?.message ??
          "Si el correo está registrado, se ha reenviado el enlace de verificación",
        onSuccess: (msg) => {
          alertMessage.value = { error: false, msg };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );

    clearAlert();
    return result;
  };

  const logout = async () => {
    await exec(
      () =>
        apiAuth.post("/auth/logout", null, {
          withCredentials: true,
        }),
      {
        mapper: () => "Sesión cerrada exitosamente.",
        onSuccess: () => {
          suppressAutoRefresh.value = true;
          clearAuthData(false);
        },
        onError: () => {
          suppressAutoRefresh.value = true;
          clearAuthData(false);
          alertMessage.value = {
            error: true,
            msg: "Hubo un error al cerrar sesión en el servidor.",
          };
        },
      },
    );

    clearAlert();
  };

  const forgotPassword = async (email: string) => {
    return await exec(
      () => apiPublic.post("/auth/forgot-password", { email }),
      {
        mapper: (res) =>
          res.data?.message ??
          "Si el correo está registrado, se ha enviado un enlace para restablecer tu contraseña",
        onSuccess: (msg) => {
          alertMessage.value = { error: false, msg };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );
  };

  const resetPassword = async (recoveryToken: string, newPassword: string) => {
    return await exec(
      () =>
        apiPublic.patch(
          "/auth/reset-password",
          { new_password: newPassword },
          {
            headers: { Authorization: `Bearer ${recoveryToken}` },
          },
        ),
      {
        mapper: (res) =>
          res.data?.message ??
          "Contraseña restablecida exitosamente. Ya puedes iniciar sesión.",
        onSuccess: (msg) => {
          alertMessage.value = { error: false, msg };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );
  };

  const updatePassword = async (
    currentPassword: string,
    newPassword: string,
  ) => {
    return await exec(
      () =>
        apiAuth.patch("/auth/change-password", {
          current_password: currentPassword,
          new_password: newPassword,
        }),
      {
        mapper: (res) =>
          res.data?.message ??
          "Contraseña actualizada exitosamente. Inicia sesión nuevamente.",
        onSuccess: (msg) => {
          suppressAutoRefresh.value = true;
          clearAuthData(false);
          alertMessage.value = { error: false, msg };
        },
        onError: (errorMsg) => {
          alertMessage.value = { error: true, msg: errorMsg.msg };
        },
      },
    );
  };

  return {
    authData,
    publicRoles,
    internalRoles,
    currentRoleName,
    profileType,
    isAcademicRequired,
    isDemoAccount,
    defaultHomeRoute,
    loading,
    rolesLoading,
    accountNotVerified,
    requiresTwoFactor,
    totpData,
    alertMessage,
    authenticated,
    token,
    setAuthenticated,
    setPendingTwoFactor,
    setAlertMessage,
    setToken,
    getToken,
    getRoleNameById,
    getPublicRoles,
    getInternalRoles,
    getSession,
    getHeaders,
    getRefreshToken,
    forwardEmailVerification,
    enableTwoFactor,
    confirmTwoFactor,
    disableTwoFactor,
    verifyLoginTwoFactor,
    register,
    verifyAccount,
    login,
    logout,
    forgotPassword,
    resetPassword,
    updatePassword,
    clearAuthData,
  };
});
