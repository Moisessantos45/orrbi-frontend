<template>
  <div class="w-full">
    <template v-if="status === 'loading'">
      <div
        class="mb-5 flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-brand-primary"
      >
        <Loader2 class="size-7 animate-spin" :stroke-width="2" />
      </div>
      <h1 class="text-2xl font-extrabold tracking-tight text-ink">
        Verificando tu cuenta...
      </h1>
      <p class="mt-2 text-sm leading-relaxed text-ink-muted">
        Estamos confirmando tu enlace de activación en Orrbi.
      </p>
    </template>

    <template v-else-if="status === 'success'">
      <div
        class="mb-5 flex size-14 items-center justify-center rounded-2xl border border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg"
      >
        <CheckCircle2 class="size-7" :stroke-width="2" />
      </div>
      <h1 class="text-2xl font-extrabold tracking-tight text-ink">
        Cuenta confirmada
      </h1>
      <p class="mt-2 mb-7 text-sm leading-relaxed text-ink-secondary">
        {{ feedbackMessage }}
      </p>
      <NuxtLink to="/login" class="ui-btn-primary h-12 w-full text-sm">
        <span>Ir a iniciar sesión</span>
      </NuxtLink>
    </template>

    <template v-else>
      <div
        class="mb-5 flex size-14 items-center justify-center rounded-2xl border border-tag-red-border bg-tag-red-bg text-tag-red-fg"
      >
        <AlertCircle class="size-7" :stroke-width="2" />
      </div>
      <h1 class="text-2xl font-extrabold tracking-tight text-ink">
        No se pudo confirmar tu cuenta
      </h1>
      <p class="mt-2 mb-6 text-sm leading-relaxed text-ink-secondary">
        {{ feedbackMessage }}
      </p>

      <form class="mb-6 space-y-4" @submit.prevent="handleResend">
        <MoleculesInputField
          id="resendEmail"
          v-model="resendEmail"
          label="Solicitar un nuevo enlace"
          required
          type="email"
          inputmode="email"
          placeholder="nombre@uas.mx"
        />
        <button
          type="submit"
          :disabled="resending"
          class="ui-btn-primary h-11 w-full text-sm disabled:opacity-60"
        >
          {{
            resending ? "Reenviando..." : "Reenviar correo de verificación"
          }}
        </button>
      </form>

      <NuxtLink
        to="/login"
        class="text-sm font-semibold text-brand-primary hover:text-brand-accent hover:underline"
      >
        Volver al inicio de sesión
      </NuxtLink>
    </template>
  </div>
</template>

<script setup lang="ts">
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "auth",
});

const route = useRoute();
const toast = useToast();
const authStore = useAuthStore();

const status = ref<"loading" | "success" | "error">("loading");
const feedbackMessage = ref("");
const resendEmail = ref("");
const resending = ref(false);

const confirmToken = async (tokenValue: string) => {
  if (!tokenValue) {
    status.value = "error";
    feedbackMessage.value = "El enlace de verificación no es válido.";
    return;
  }

  status.value = "loading";
  const result = await authStore.verifyAccount(tokenValue);

  if (result.isSuccess) {
    status.value = "success";
    feedbackMessage.value =
      result.getMessage ||
      "Tu cuenta ha sido confirmada exitosamente, ya puedes iniciar sesión.";
  } else {
    status.value = "error";
    feedbackMessage.value =
      result.getError?.msg ||
      "El enlace ha expirado o ya fue utilizado.";
  }
};

watch(
  () => route.params.token,
  (newToken) => {
    confirmToken(typeof newToken === "string" ? newToken : "");
  },
  { immediate: true },
);

const handleResend = async () => {
  resending.value = true;
  const result = await authStore.forwardEmailVerification(
    resendEmail.value.trim(),
  );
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
