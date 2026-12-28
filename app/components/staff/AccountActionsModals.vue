<template>
  <div>
    <MoleculesBaseModal
      :hidden="mode === 'password'"
      :title="`Cambiar contraseña: ${targetLabel}`"
      confirm-label="Actualizar contraseña"
      width="460px"
      :disabled="subLoading"
      @cancel="emit('close')"
      @confirm="handleUpdatePassword"
    >
      <div class="space-y-4 text-xs">
        <p class="rounded-xl border border-tag-yellow-border bg-tag-yellow-bg/60 p-3 text-tag-yellow-fg">
          La contraseña se cambiará directamente y se cerrarán todas las sesiones activas de esta cuenta (web y móvil).
        </p>

        <MoleculesInputField
          id="adminNewPassword"
          v-model="newPassword"
          label="Nueva contraseña"
          required
          type="password"
          placeholder="6 a 72 caracteres"
        />
      </div>
    </MoleculesBaseModal>

    <MoleculesBaseModal
      :hidden="mode === 'email'"
      :title="`Cambiar correo: ${targetLabel}`"
      confirm-label="Actualizar correo"
      width="460px"
      :disabled="subLoading"
      @cancel="emit('close')"
      @confirm="handleUpdateEmail"
    >
      <div class="space-y-4 text-xs">
        <p class="rounded-xl border border-tag-yellow-border bg-tag-yellow-bg/60 p-3 text-tag-yellow-fg">
          Al cambiar el correo se cerrarán las sesiones activas y se enviará un enlace de confirmación (vigente 24 h) al nuevo correo para reactivar la cuenta.
        </p>

        <MoleculesInputField
          id="adminNewEmail"
          v-model="newEmail"
          label="Nuevo correo electrónico"
          required
          type="email"
          placeholder="nuevo.correo@dominio.mx"
        />
      </div>
    </MoleculesBaseModal>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";

const props = defineProps<{
  mode: "password" | "email" | null;
  authId: number;
  targetLabel: string;
  currentEmail?: string;
}>();

const emit = defineEmits<{
  close: [];
  updated: [payload: { mode: "password" | "email"; newEmail?: string }];
}>();

const toast = useToast();
const staffStore = useStaffStore();
const { subLoading } = storeToRefs(staffStore);

const newPassword = ref("");
const newEmail = ref("");

watch(
  () => props.mode,
  (val) => {
    if (val === "password") {
      newPassword.value = "";
    }
    if (val === "email") {
      newEmail.value = props.currentEmail || "";
    }
  },
);

const handleUpdatePassword = async () => {
  if (!props.authId) return;
  if (newPassword.value.length < 6 || newPassword.value.length > 72) {
    toast.error("La contraseña debe tener entre 6 y 72 caracteres.");
    return;
  }

  const res = await staffStore.updateUserPassword(
    props.authId,
    newPassword.value,
  );

  if (res.isSuccess) {
    toast.success(res.getMessage || "Contraseña actualizada exitosamente.");
    emit("updated", { mode: "password" });
    emit("close");
  } else {
    toast.error(res.getError?.msg || "No se pudo actualizar la contraseña.");
  }
};

const handleUpdateEmail = async () => {
  if (!props.authId) return;
  const trimmed = newEmail.value.trim();
  if (!trimmed || !trimmed.includes("@")) {
    toast.error("Ingresa un correo electrónico válido.");
    return;
  }

  const res = await staffStore.updateUserEmail(props.authId, trimmed);
  if (res.isSuccess) {
    toast.success(
      res.getMessage ||
        "Correo actualizado; se envió enlace de confirmación al nuevo correo.",
    );
    emit("updated", { mode: "email", newEmail: trimmed });
    emit("close");
  } else {
    toast.error(res.getError?.msg || "No se pudo actualizar el correo.");
  }
};
</script>
