<template>
  <div class="w-full">
    <template v-if="!requiresTwoFactor">
      <div class="mb-8">
        <p class="text-xs font-semibold uppercase tracking-wider text-brand-accent">
          Bienvenido de vuelta
        </p>
        <h1 class="mt-2 text-3xl font-extrabold tracking-tight text-ink">
          Iniciar sesión
        </h1>
        <p class="mt-2 text-sm text-ink-muted">
          Ingresa tu correo y contraseña para acceder a tu cuenta en Orrbi.
        </p>
      </div>

      <form class="space-y-5" @submit.prevent="handleSubmit">
        <MoleculesInputField
          id="email"
          v-model="email"
          label="Correo electrónico"
          required
          type="email"
          inputmode="email"
          autocomplete="email"
          placeholder="nombre@uas.mx"
        />

        <div class="space-y-1.5">
          <div class="flex items-center justify-between px-1">
            <label for="password" class="text-xs font-medium text-ink-secondary">
              Contraseña
            </label>
            <NuxtLink
              to="/forgot-password"
              class="text-xs font-semibold text-brand-primary transition-colors hover:text-brand-accent"
            >
              ¿Olvidaste tu contraseña?
            </NuxtLink>
          </div>
          <AtomsInputAtom
            id="password"
            v-model="password"
            required
            type="password"
            inputmode="text"
            autocomplete="current-password"
            placeholder="••••••••"
          />
        </div>

        <div
          v-if="accountNotVerified"
          class="space-y-3 rounded-2xl border border-tag-yellow-border bg-tag-yellow-bg p-4 text-xs"
        >
          <p class="font-semibold text-tag-yellow-fg">
            Tu correo electrónico aún no ha sido verificado.
          </p>
          <p class="text-ink-secondary">
            Revisa tu bandeja de entrada o solicita un nuevo enlace de
            activación.
          </p>
          <button
            type="button"
            :disabled="resending"
            class="ui-btn-secondary h-9 px-4 text-xs font-semibold disabled:opacity-60"
            @click="resendVerification"
          >
            {{
              resending
                ? "Reenviando..."
                : "Reenviar correo de verificación"
            }}
          </button>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="ui-btn-primary h-12 w-full text-sm disabled:opacity-60"
        >
          <LogIn class="size-4" :stroke-width="2" />
          <span>{{ loading ? "Ingresando..." : "Iniciar sesión" }}</span>
        </button>
      </form>

      <p class="mt-8 text-center text-sm text-ink-muted">
        ¿Aún no tienes cuenta?
        <NuxtLink
          to="/register"
          class="ml-1 font-semibold text-brand-primary transition-colors hover:text-brand-accent hover:underline"
        >
          Crear cuenta
        </NuxtLink>
      </p>
    </template>

    <template v-else>
      <div class="mb-8">
        <div
          class="mb-4 flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-brand-primary"
        >
          <ShieldCheck class="size-6" :stroke-width="2" />
        </div>
        <h1 class="text-3xl font-extrabold tracking-tight text-ink">
          Verificación en dos pasos
        </h1>
        <p class="mt-2 text-sm leading-relaxed text-ink-muted">
          Ingresa el código de 6 dígitos generado por tu aplicación de
          autenticación para completar el inicio de sesión.
        </p>
      </div>

      <form class="space-y-5" @submit.prevent="handleVerifyTwoFactor">
        <MoleculesInputField
          id="twoFactorCode"
          v-model="twoFactorCode"
          label="Código de verificación (6 dígitos)"
          required
          type="text"
          inputmode="numeric"
          maxlength="6"
          autocomplete="one-time-code"
          placeholder="123456"
        />

        <button
          type="submit"
          :disabled="loading"
          class="ui-btn-primary h-12 w-full text-sm disabled:opacity-60"
        >
          <span>{{ loading ? "Verificando..." : "Verificar código" }}</span>
        </button>

        <button
          type="button"
          class="ui-btn-secondary h-11 w-full text-sm"
          @click="cancelTwoFactor"
        >
          Volver al inicio de sesión
        </button>
      </form>
    </template>
  </div>
</template>

<script setup lang="ts">
import { LogIn, ShieldCheck } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "auth",
});

const toast = useToast();
const authStore = useAuthStore();
const { accountNotVerified, loading, requiresTwoFactor } =
  storeToRefs(authStore);

const email = ref("");
const password = ref("");
const twoFactorCode = ref("");
const resending = ref(false);

const handleSubmit = async () => {
  const result = await authStore.login(email.value.trim(), password.value);
  if (!result.isSuccess) {
    toast.error(
      result.getError?.msg ||
        "Error al iniciar sesión. Por favor, intenta nuevamente.",
    );
    return;
  }

  if (result.getValue?.status === "PENDING_2FA") {
    toast.info("Se requiere verificación de dos factores.");
    return;
  }

  await authStore.getSession();
  if (authStore.publicRoles.length === 0) {
    await authStore.getPublicRoles();
  }
  toast.success("Inicio de sesión exitoso.");

  navigateTo(authStore.defaultHomeRoute);
};

const handleVerifyTwoFactor = async () => {
  const cleaned = twoFactorCode.value.replace(/\s+/g, "");
  if (cleaned.length < 6) {
    toast.error("Ingresa un código de verificación válido de 6 dígitos.");
    return;
  }

  const result = await authStore.verifyLoginTwoFactor(cleaned);
  if (!result.isSuccess) {
    toast.error(
      result.getError?.msg ||
        "Código 2FA inválido o expirado. Intenta nuevamente.",
    );
    return;
  }

  await authStore.getSession();
  if (authStore.publicRoles.length === 0) {
    await authStore.getPublicRoles();
  }
  toast.success("Verificación completada. Bienvenido.");

  navigateTo(authStore.defaultHomeRoute);
};

const cancelTwoFactor = () => {
  twoFactorCode.value = "";
  authStore.setPendingTwoFactor(false);
};

const resendVerification = async () => {
  if (!email.value.trim()) {
    toast.error("Ingresa tu correo electrónico primero.");
    return;
  }

  resending.value = true;
  const result = await authStore.forwardEmailVerification(email.value.trim());
  resending.value = false;

  if (result.isSuccess) {
    toast.success(
      result.getMessage ||
        "Si el correo está registrado, se ha reenviado el enlace de verificación.",
    );
  } else {
    toast.error(
      result.getError?.msg || "No se pudo reenviar el correo de verificación.",
    );
  }
};
</script>
