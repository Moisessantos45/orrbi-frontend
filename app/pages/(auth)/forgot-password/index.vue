<template>
  <div class="w-full">
    <div class="mb-8">
      <div
        class="mb-4 flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-brand-primary"
      >
        <Mail class="size-6" :stroke-width="2" />
      </div>
      <h1 class="text-3xl font-extrabold tracking-tight text-ink">
        Recuperar contraseña
      </h1>
      <p class="mt-2 text-sm leading-relaxed text-ink-muted">
        Ingresa tu correo registrado y te enviaremos un enlace seguro para
        restablecer tu contraseña.
      </p>
    </div>

    <div
      v-if="sent"
      class="mb-5 rounded-xl border border-brand-accent/30 bg-accent-soft p-4 text-xs leading-relaxed text-brand-primary"
    >
      Si el correo está registrado, recibirás un enlace para restablecer tu
      contraseña en los próximos minutos.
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

      <button
        type="submit"
        :disabled="loading"
        class="ui-btn-primary h-12 w-full text-sm disabled:opacity-60"
      >
        <span>{{ loading ? "Enviando..." : "Enviar enlace de recuperación" }}</span>
      </button>
    </form>

    <div class="mt-8 text-center">
      <NuxtLink
        to="/login"
        class="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary transition-colors hover:text-brand-accent"
      >
        <ArrowLeft class="size-4" :stroke-width="2" />
        Volver al inicio de sesión
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { ArrowLeft, Mail } from "lucide-vue-next";

definePageMeta({
  layout: "auth",
});

const toast = useToast();
const authStore = useAuthStore();
const { loading } = storeToRefs(authStore);
const email = ref("");
const sent = ref(false);

const handleSubmit = async () => {
  const result = await authStore.forgotPassword(email.value.trim());
  if (result.isSuccess) {
    sent.value = true;
    toast.success(
      result.getMessage ||
        "Si el correo está registrado, se ha enviado un enlace para restablecer tu contraseña.",
    );
  } else {
    toast.error(
      result.getError?.msg || "Error al enviar el correo de recuperación.",
    );
  }
};
</script>
