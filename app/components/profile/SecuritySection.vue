<template>
  <div class="space-y-6">
    <MoleculesDemoAccountBanner
      v-if="isDemoAccount"
      message="Por seguridad, el cambio de contraseña y la configuración de 2FA están deshabilitados en cuentas de demostración."
    />

    <form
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
          :disabled="passwordLoading || isDemoAccount"
        >
          {{ passwordLoading ? "Actualizando..." : "Actualizar contraseña" }}
        </button>
      </div>
    </form>

    <div class="space-y-4 rounded-2xl border border-border bg-canvas p-6">
      <div
        class="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3"
      >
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
        <div
          v-if="!totpData.secret"
          class="flex flex-wrap items-center justify-between gap-4"
        >
          <p class="text-xs text-ink-secondary">
            Genera una clave secreta para vincular tu aplicación autenticadora
            (Google Authenticator, Authy, etc.).
          </p>
          <button
            type="button"
            class="ui-btn-primary h-9 shrink-0 px-4 text-xs disabled:opacity-60"
            :disabled="twoFactorLoading || isDemoAccount"
            @click="handleEnableTwoFactor"
          >
            {{ twoFactorLoading ? "Generando..." : "Configurar 2FA" }}
          </button>
        </div>

        <form v-else class="space-y-4" @submit.prevent="handleConfirmTwoFactor">
          <div
            class="space-y-2 rounded-xl border border-border bg-surface p-4 text-xs"
          >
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

      <form v-else class="space-y-4" @submit.prevent="handleDisableTwoFactor">
        <p class="text-xs text-ink-secondary">
          Para desactivar 2FA, ingresa tu contraseña actual y un código TOTP
          vigente.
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
            :disabled="twoFactorLoading || isDemoAccount"
          >
            {{ twoFactorLoading ? "Desactivando..." : "Desactivar 2FA" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Copy, ShieldCheck } from "lucide-vue-next";
import { useToast } from "vue-toastification";

const toast = useToast();
const authStore = useAuthStore();
const { authData, totpData, isDemoAccount } = storeToRefs(authStore);

const currentPassword = ref("");
const newPassword = ref("");
const passwordLoading = ref(false);
const twoFactorLoading = ref(false);
const confirmTotpCode = ref("");
const disableTwoFactorPassword = ref("");
const disableTwoFactorCode = ref("");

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
    toast.error(
      result.getError?.msg || "No se pudo iniciar la configuración 2FA.",
    );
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
</script>
