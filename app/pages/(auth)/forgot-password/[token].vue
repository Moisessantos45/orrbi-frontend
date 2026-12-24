<template>
  <div class="w-full">
    <div class="mb-8">
      <div
        class="mb-4 flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-brand-primary"
      >
        <LockKeyhole class="size-6" :stroke-width="2" />
      </div>
      <h1 class="text-3xl font-extrabold tracking-tight text-ink">
        Nueva contraseña
      </h1>
      <p class="mt-2 text-sm leading-relaxed text-ink-muted">
        Define una nueva contraseña de 6 a 72 caracteres para tu cuenta en
        Orrbi.
      </p>
    </div>

    <form class="space-y-5" @submit.prevent="handleSubmit">
      <MoleculesInputField
        id="password"
        v-model="newPassword"
        label="Nueva contraseña"
        required
        type="password"
        inputmode="text"
        autocomplete="new-password"
        placeholder="6 a 72 caracteres"
      />

      <MoleculesInputField
        id="confirmPassword"
        v-model="confirmPassword"
        label="Confirmar contraseña"
        required
        type="password"
        inputmode="text"
        autocomplete="new-password"
        placeholder="Repite tu contraseña"
      />

      <button
        type="submit"
        :disabled="loading"
        class="ui-btn-primary h-12 w-full text-sm disabled:opacity-60"
      >
        <span>{{ loading ? "Guardando..." : "Actualizar contraseña" }}</span>
      </button>
    </form>

    <div class="mt-8 text-center">
      <NuxtLink
        to="/login"
        class="text-sm font-semibold text-brand-primary transition-colors hover:text-brand-accent hover:underline"
      >
        Volver al inicio de sesión
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { LockKeyhole } from "lucide-vue-next";

definePageMeta({
  layout: "auth",
});

const toast = useToast();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { loading } = storeToRefs(authStore);

const newPassword = ref("");
const confirmPassword = ref("");

const handleSubmit = async () => {
  if (newPassword.value.length < 6 || newPassword.value.length > 72) {
    toast.error("La contraseña debe tener entre 6 y 72 caracteres.");
    return;
  }

  if (newPassword.value !== confirmPassword.value) {
    toast.error("Las contraseñas no coinciden.");
    return;
  }

  const token = route.params.token;
  if (typeof token !== "string" || token.trim().length === 0) {
    toast.error("Token de recuperación no válido.");
    return;
  }

  const result = await authStore.resetPassword(token, newPassword.value);
  if (result.isSuccess) {
    toast.success(
      result.getMessage ||
        "Contraseña restablecida exitosamente. Ya puedes iniciar sesión.",
    );
    router.push("/login");
  } else {
    toast.error(
      result.getError?.msg || "Error al actualizar la contraseña.",
    );
  }
};
</script>
