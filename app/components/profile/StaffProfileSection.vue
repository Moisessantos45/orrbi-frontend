<template>
  <div class="space-y-6">
    <MoleculesDemoAccountBanner v-if="isDemoAccount" />

    <div
      class="flex flex-col items-center rounded-2xl border border-border bg-canvas p-6 text-center"
    >
      <div class="relative">
        <div
          class="flex size-24 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-ink-muted"
        >
          <UserIcon
            v-if="!profile.avatarUrl"
            class="size-10 text-ink-muted"
            :stroke-width="1.5"
          />
          <img
            v-else
            :src="profile.avatarUrl"
            alt="Avatar"
            class="size-full object-cover"
          />
        </div>

        <label
          class="ui-btn-primary absolute bottom-0 right-0 size-8 p-0"
          :class="{
            'pointer-events-none cursor-not-allowed opacity-50':
              subLoading || !hasProfileId || isDemoAccount,
          }"
          :title="
            isDemoAccount
              ? 'Cuenta demo protegida'
              : !hasProfileId
                ? 'Completa tu perfil para subir una foto'
                : 'Cambiar foto de perfil'
          "
        >
          <Camera class="size-3.5" :stroke-width="1.75" />
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="hidden"
            :disabled="subLoading || !hasProfileId || isDemoAccount"
            @change="handleAvatarChange"
          />
        </label>
      </div>

      <h2 class="mt-4 text-base font-bold text-ink">
        {{ fullName }}
      </h2>
      <p class="mt-0.5 text-xs text-ink-muted">
        {{ profile.email || authData.email }}
      </p>

      <div class="mt-3 flex flex-wrap items-center justify-center gap-2">
        <span
          class="rounded-full bg-accent-soft px-3 py-1 text-[11px] font-semibold capitalize text-brand-primary"
        >
          {{ profile.role.name || currentRoleName }}
        </span>
        <span
          v-if="profile.status.name"
          class="rounded-full border border-tag-emerald-border bg-tag-emerald-bg px-3 py-1 text-[11px] font-semibold capitalize text-tag-emerald-fg"
        >
          {{ profile.status.name }}
        </span>
      </div>
    </div>

    <form
      class="space-y-4 rounded-2xl border border-border bg-canvas p-6"
      @submit.prevent="handleSave"
    >
      <div class="border-b border-border pb-3">
        <h2 class="text-sm font-semibold text-ink">
          Perfil de Staff Universitario
        </h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          Actualiza tus datos de contacto, puesto y campus asignado.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MoleculesInputField
          id="staffFirstName"
          v-model="form.firstName"
          label="Nombre"
          required
          type="text"
          placeholder="Nombre"
        />

        <MoleculesInputField
          id="staffLastName"
          v-model="form.lastName"
          label="Apellido"
          required
          type="text"
          placeholder="Apellido"
        />

        <MoleculesInputField
          id="staffPhone"
          v-model="form.phone"
          label="Teléfono"
          type="tel"
          placeholder="6670001122"
        />

        <div>
          <AtomsLabelAtom id="staffPosition" label="Puesto" />
          <AtomsDynamicDropdown
            v-model="form.position.id"
            :options="positionOptions"
            default-label="Selecciona un puesto"
            rounded-class="rounded-xl"
          />
        </div>

        <div class="sm:col-span-2">
          <AtomsLabelAtom
            id="staffCampus"
            label="Campus asignado (opcional para alcance global)"
          />
          <AtomsDynamicDropdown
            v-model="form.campus.id"
            :options="campusOptions"
            default-label="Alcance global"
            rounded-class="rounded-xl"
          />
        </div>
      </div>

      <div class="flex justify-end pt-2">
        <button
          type="submit"
          class="ui-btn-primary h-10 px-6 text-xs disabled:opacity-60"
          :disabled="loading || isDemoAccount"
        >
          {{ loading ? "Guardando..." : "Guardar cambios" }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { Camera, User as UserIcon } from "lucide-vue-next";
import { useToast } from "vue-toastification";

const toast = useToast();
const authStore = useAuthStore();
const staffStore = useStaffStore();
const catalogStore = useCatalogStore();

const { authData, currentRoleName, isDemoAccount } = storeToRefs(authStore);
const { profile, loading, subLoading } = storeToRefs(staffStore);
const { positions, campuses } = storeToRefs(catalogStore);

const form = reactive<StaffProfile>(structuredClone(initialStaffProfileState));

const hasProfileId = computed(() => profile.value.id !== undefined);

const positionOptions = computed(() =>
  transformToDropdownOptions(positions.value, "Selecciona un puesto"),
);

const campusOptions = computed(() =>
  transformToDropdownOptions(campuses.value, "Alcance global"),
);

const syncForm = () => {
  Object.assign(form, JSON.parse(JSON.stringify(toRaw(profile.value))));
};

const fullName = computed(() => {
  const name = `${profile.value.firstName} ${profile.value.lastName}`.trim();
  return name || authData.value.email.split("@")[0] || "Staff";
});

onMounted(async () => {
  await Promise.allSettled([
    staffStore.getProfile(),
    catalogStore.getPositions(),
    catalogStore.getCampuses(),
  ]);
  syncForm();
});

const handleSave = async () => {
  const result = await staffStore.updateProfile(form);
  if (result.isSuccess) {
    syncForm();
    toast.success(
      result.getMessage || "Perfil de staff actualizado exitosamente.",
    );
  } else {
    toast.error(result.getError?.msg || "Error al actualizar el perfil.");
  }
};

const handleAvatarChange = async (event: Event) => {
  if (!hasProfileId.value) return;
  if (!(event.target instanceof HTMLInputElement)) return;
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    toast.error("La imagen no debe superar los 5 MB.");
    return;
  }

  const result = await staffStore.uploadAvatar(file);
  if (result.isSuccess) {
    toast.success(result.getMessage || "Avatar actualizado exitosamente.");
  } else {
    toast.error(result.getError?.msg || "Error al subir el avatar.");
  }
};
</script>
