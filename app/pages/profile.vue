<template>
  <div class="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
    <section class="ui-workspace-card w-full">
      <div
        class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
      >
        <div class="flex items-center gap-3">
          <button
            v-if="!isFirstSetup"
            type="button"
            class="ui-btn-secondary size-8 p-0 text-ink-secondary hover:text-brand-primary"
            title="Volver al inicio"
            @click="goBack"
          >
            <ArrowLeft class="size-4" :stroke-width="1.75" />
          </button>
          <h1 class="text-base font-semibold tracking-tight text-ink">
            {{ isFirstSetup ? "Completa tu perfil" : "Mi Perfil" }}
          </h1>
        </div>

        <button
          type="button"
          class="ui-btn-secondary h-8 px-3.5 text-xs"
          @click="handleLogout"
        >
          <LogOut class="size-3.5" :stroke-width="1.75" />
          Cerrar sesión
        </button>
      </div>

      <div class="space-y-6 p-6">
        <div
          v-if="isFirstSetup"
          class="flex items-start gap-3 rounded-2xl border border-brand-accent/30 bg-accent-soft p-4"
        >
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface text-brand-primary"
          >
            <Info class="size-4" :stroke-width="1.75" />
          </span>
          <div class="min-w-0">
            <p class="text-xs font-semibold text-brand-primary">
              Es necesario completar tu perfil para continuar
            </p>
            <p class="mt-0.5 text-xs leading-relaxed text-ink-secondary">
              Como es tu primer inicio de sesión, ingresa tu nombre y apellido en
              <strong class="font-semibold text-ink">Datos personales</strong> y
              guarda los cambios para continuar en Orrbi.
            </p>
          </div>
        </div>

        <div
          class="flex flex-col items-center rounded-2xl border border-border bg-canvas p-6 text-center"
        >
          <div class="relative">
            <div
              class="flex size-24 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-ink-muted"
            >
              <UserIcon
                v-if="!dataForm.avatarURL?.trim()"
                class="size-10 text-ink-muted"
                :stroke-width="1.5"
              />
              <img
                v-else
                :src="dataForm.avatarURL"
                alt="Avatar"
                class="size-full object-cover"
              />
            </div>

            <label
              class="ui-btn-primary absolute bottom-0 right-0 size-8 p-0"
              :class="{
                'pointer-events-none cursor-not-allowed opacity-50':
                  uploadingAvatar || dataForm?.id === undefined,
              }"
              :title="
                dataForm?.id === undefined
                  ? 'Completa tu perfil para subir una foto'
                  : 'Cambiar foto de perfil'
              "
            >
              <Camera class="size-3.5" :stroke-width="1.75" />
              <input
                type="file"
                accept="image/*"
                class="hidden"
                :disabled="uploadingAvatar || dataForm?.id === undefined"
                @change="handleAvatarChange"
              />
            </label>
          </div>

          <h2 class="mt-4 text-sm font-semibold text-ink">
            {{ profileDisplayName }}
          </h2>
          <p class="mt-0.5 text-xs text-ink-muted">
            {{ authData?.email || "" }}
          </p>
        </div>

        <form
          class="space-y-4 rounded-2xl border border-border bg-canvas p-6"
          @submit.prevent="handleClick"
        >
          <div class="border-b border-border pb-3">
            <h2 class="text-sm font-semibold text-ink">Datos personales</h2>
          </div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MoleculesInputField
              id="name"
              v-model="dataForm.firstName"
              label="Nombre"
              required
              type="text"
              inputmode="text"
              placeholder="Nombre"
            />

            <MoleculesInputField
              id="lastName"
              v-model="dataForm.lastName"
              label="Apellido"
              required
              type="text"
              inputmode="text"
              placeholder="Apellido"
            />
          </div>

          <div class="flex justify-end pt-2">
            <button
              type="submit"
              class="ui-btn-primary h-9 px-5 text-xs disabled:opacity-60"
              :disabled="loading"
            >
              {{ isFirstSetup ? "Completar perfil" : "Guardar cambios" }}
            </button>
          </div>
        </form>

        <form
          v-if="!isFirstSetup"
          class="space-y-4 rounded-2xl border border-border bg-canvas p-6"
          @submit.prevent="handleUpdatePassword"
        >
          <div class="border-b border-border pb-3">
            <h2 class="text-sm font-semibold text-ink">Cambiar contraseña</h2>
            <p class="mt-0.5 text-xs text-ink-muted">
              Al actualizar tu contraseña se cerrarán todas las sesiones activas.
            </p>
          </div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MoleculesInputField
              id="currentPassword"
              v-model="currentPassword"
              label="Contraseña actual"
              required
              type="password"
              inputmode="text"
              autocomplete="current-password"
              placeholder="Contraseña actual"
            />

            <MoleculesInputField
              id="newPassword"
              v-model="newPassword"
              label="Nueva contraseña"
              required
              type="password"
              inputmode="text"
              autocomplete="new-password"
              placeholder="6 a 72 caracteres"
            />
          </div>

          <div class="flex justify-end pt-2">
            <button
              type="submit"
              class="ui-btn-primary h-9 px-5 text-xs disabled:opacity-60"
              :disabled="passwordLoading"
            >
              {{ passwordLoading ? "Actualizando..." : "Actualizar contraseña" }}
            </button>
          </div>
        </form>

        <div
          v-if="!isFirstSetup"
          class="space-y-4 rounded-2xl border border-border bg-canvas p-6"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div class="flex items-center gap-2.5">
              <ShieldCheck class="size-4.5 text-brand-primary" :stroke-width="2" />
              <div>
                <h2 class="text-sm font-semibold text-ink">
                  Autenticación de dos factores (2FA)
                </h2>
                <p class="text-xs text-ink-muted">
                  Protege tu cuenta con un código temporal TOTP al iniciar sesión.
                </p>
              </div>
            </div>

            <span
              class="rounded-full px-3 py-1 text-[11px] font-semibold"
              :class="
                authData?.twoFactorEnabled
                  ? 'border border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg'
                  : 'border border-border bg-surface text-ink-muted'
              "
            >
              {{ authData?.twoFactorEnabled ? "Activo" : "Inactivo" }}
            </span>
          </div>

          <template v-if="!authData?.twoFactorEnabled">
            <div v-if="!totpData.secret" class="flex items-center justify-between gap-4">
              <p class="text-xs text-ink-secondary">
                Genera una clave secreta para vincular tu aplicación autenticadora
                (Google Authenticator, Authy, etc.).
              </p>
              <button
                type="button"
                class="ui-btn-primary h-9 shrink-0 px-4 text-xs disabled:opacity-60"
                :disabled="twoFactorLoading"
                @click="handleEnableTwoFactor"
              >
                {{ twoFactorLoading ? "Generando..." : "Configurar 2FA" }}
              </button>
            </div>

            <form
              v-else
              class="space-y-4"
              @submit.prevent="handleConfirmTwoFactor"
            >
              <div class="space-y-2 rounded-xl border border-border bg-surface p-4 text-xs">
                <p class="font-semibold text-ink">Clave secreta TOTP</p>
                <div class="flex items-center justify-between gap-2">
                  <code class="break-all font-mono text-xs text-brand-primary">
                    {{ totpData.secret }}
                  </code>
                  <button
                    type="button"
                    class="ui-btn-secondary h-8 shrink-0 px-3 text-xs"
                    @click="copySecret"
                  >
                    <Copy class="size-3.5" :stroke-width="2" />
                    Copiar
                  </button>
                </div>
                <p class="text-[11px] text-ink-muted">
                  Agrega esta clave en tu app autenticadora e ingresa el código de 6
                  dígitos para confirmar (expira en 10 minutos).
                </p>
              </div>

              <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
                <MoleculesInputField
                  id="confirmTotpCode"
                  v-model="confirmTotpCode"
                  label="Código TOTP (6 dígitos)"
                  required
                  type="text"
                  inputmode="numeric"
                  maxlength="6"
                  placeholder="123456"
                  class-name="flex-1"
                />

                <button
                  type="submit"
                  class="ui-btn-primary h-11 px-5 text-xs disabled:opacity-60"
                  :disabled="twoFactorLoading"
                >
                  {{ twoFactorLoading ? "Confirmando..." : "Confirmar y activar" }}
                </button>
              </div>
            </form>
          </template>

          <form
            v-else
            class="space-y-4"
            @submit.prevent="handleDisableTwoFactor"
          >
            <p class="text-xs text-ink-secondary">
              Para desactivar 2FA, ingresa tu contraseña actual y un código TOTP vigente.
            </p>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <MoleculesInputField
                id="disableTwoFactorPassword"
                v-model="disableTwoFactorPassword"
                label="Contraseña actual"
                required
                type="password"
                inputmode="text"
                autocomplete="current-password"
                placeholder="••••••••"
              />

              <MoleculesInputField
                id="disableTwoFactorCode"
                v-model="disableTwoFactorCode"
                label="Código TOTP (6 dígitos)"
                required
                type="text"
                inputmode="numeric"
                maxlength="6"
                placeholder="123456"
              />
            </div>

            <div class="flex justify-end">
              <button
                type="submit"
                class="ui-btn-secondary h-9 border-tag-red-border px-4 text-xs font-semibold text-tag-red-fg hover:bg-tag-red-bg disabled:opacity-60"
                :disabled="twoFactorLoading"
              >
                {{ twoFactorLoading ? "Desactivando..." : "Desactivar 2FA" }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import {
  ArrowLeft,
  Camera,
  Copy,
  Info,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from "lucide-vue-next";

definePageMeta({
  layout: "default",
  requiresAuth: true,
});

const toast = useToast();
const userStore = useUserStore();
const authStore = useAuthStore();
const { dataForm, loading } = storeToRefs(userStore);
const { authData, totpData } = storeToRefs(authStore);

const currentPassword = ref("");
const newPassword = ref("");
const passwordLoading = ref(false);
const uploadingAvatar = ref(false);
const twoFactorLoading = ref(false);
const confirmTotpCode = ref("");
const disableTwoFactorPassword = ref("");
const disableTwoFactorCode = ref("");

const isFirstSetup = computed(
  () => authData.value?.fullProfile === false || !dataForm.value?.id,
);

const profileDisplayName = computed(() => {
  const first = dataForm.value?.firstName?.trim() || "";
  const last = dataForm.value?.lastName?.trim() || "";
  const full = `${first} ${last}`.trim();
  if (full) return full;
  return authData.value?.email?.split("@")[0] || "Usuario";
});

const goBack = () => {
  navigateTo("/");
};

const handleAvatarChange = async (event: Event) => {
  if (!(event.target instanceof HTMLInputElement)) return;
  const target = event.target;
  const file = target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast.error("Por favor, selecciona un archivo de imagen válido.");
    return;
  }

  const maxSize = 2 * 1024 * 1024;
  if (file.size > maxSize) {
    toast.error("La imagen no debe superar los 2MB.");
    return;
  }

  uploadingAvatar.value = true;
  const result = await userStore.uploadAvatar(file);
  uploadingAvatar.value = false;

  if (result.isSuccess) {
    toast.success("Avatar actualizado correctamente.");
  } else {
    toast.error(result.getError?.msg || "Error al subir el avatar.");
  }
};

const handleClick = async () => {
  let result = null;

  if (!dataForm.value?.id) {
    result = await userStore.create();
  } else {
    result = await userStore.update();
  }

  if (result?.isSuccess) {
    toast.success("Información del perfil actualizada correctamente.");
  } else {
    toast.error(
      result?.getError?.msg ||
        "Error al actualizar la información del usuario.",
    );
  }
};

const handleUpdatePassword = async () => {
  if (!currentPassword.value.trim() || !newPassword.value.trim()) {
    toast.error("Debes completar la contraseña actual y la nueva contraseña.");
    return;
  }

  if (newPassword.value.length < 6 || newPassword.value.length > 72) {
    toast.error("La nueva contraseña debe tener entre 6 y 72 caracteres.");
    return;
  }

  passwordLoading.value = true;
  const result = await authStore.updatePassword(
    currentPassword.value,
    newPassword.value,
  );
  passwordLoading.value = false;

  if (result.isSuccess) {
    toast.success(
      result.getMessage ||
        "Contraseña actualizada. Inicia sesión con tu nueva contraseña.",
    );
    currentPassword.value = "";
    newPassword.value = "";
    navigateTo("/login");
  } else {
    toast.error(result.getError?.msg || "No se pudo actualizar la contraseña.");
  }
};

const handleEnableTwoFactor = async () => {
  twoFactorLoading.value = true;
  const result = await authStore.enableTwoFactor();
  twoFactorLoading.value = false;

  if (result.isSuccess) {
    toast.info("Clave generada. Confirma el código TOTP para activar 2FA.");
  } else {
    toast.error(result.getError?.msg || "No se pudo iniciar la configuración 2FA.");
  }
};

const handleConfirmTwoFactor = async () => {
  const cleaned = confirmTotpCode.value.replace(/\s+/g, "");
  if (cleaned.length < 6) {
    toast.error("Ingresa un código TOTP válido de 6 dígitos.");
    return;
  }

  twoFactorLoading.value = true;
  const result = await authStore.confirmTwoFactor(cleaned);
  twoFactorLoading.value = false;

  if (result.isSuccess) {
    toast.success(result.getMessage || "2FA activado exitosamente.");
    confirmTotpCode.value = "";
  } else {
    toast.error(result.getError?.msg || "Código TOTP inválido.");
  }
};

const handleDisableTwoFactor = async () => {
  const cleaned = disableTwoFactorCode.value.replace(/\s+/g, "");
  if (!disableTwoFactorPassword.value.trim() || cleaned.length < 6) {
    toast.error("Ingresa tu contraseña actual y un código TOTP de 6 dígitos.");
    return;
  }

  twoFactorLoading.value = true;
  const result = await authStore.disableTwoFactor(
    disableTwoFactorPassword.value,
    cleaned,
  );
  twoFactorLoading.value = false;

  if (result.isSuccess) {
    toast.success(result.getMessage || "2FA desactivado exitosamente.");
    disableTwoFactorPassword.value = "";
    disableTwoFactorCode.value = "";
  } else {
    toast.error(result.getError?.msg || "No se pudo desactivar 2FA.");
  }
};

const copySecret = async () => {
  if (!totpData.value.secret) return;
  try {
    await navigator.clipboard.writeText(totpData.value.secret);
    toast.success("Clave secreta copiada al portapapeles.");
  } catch {
    toast.error("No se pudo copiar la clave.");
  }
};

const handleLogout = async () => {
  await authStore.logout();
  navigateTo("/");
};
</script>
