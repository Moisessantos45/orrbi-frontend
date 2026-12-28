<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Personal Interno
        </h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          Administra usuarios de staff universitario y su estatus de acceso.
        </p>
      </div>

      <button
        type="button"
        class="ui-btn-primary h-10 px-4 text-xs"
        @click="openCreateModal"
      >
        <UserPlus class="size-4" :stroke-width="2" />
        Registrar staff
      </button>
    </div>

    <div class="ui-workspace-card p-5 space-y-4">
      <div v-if="loading" class="py-10 text-center text-xs text-ink-muted">
        Cargando personal...
      </div>

      <div
        v-else-if="users.length === 0"
        class="rounded-2xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
      >
        No hay usuarios de staff registrados.
      </div>

      <div v-else class="space-y-3">
        <div class="hidden min-h-104 max-h-[max(26rem,calc(100vh-17rem))] overflow-y-auto md:block">
          <table class="w-full text-left text-xs">
            <thead class="sticky top-0 z-10 bg-surface">
              <tr class="border-b border-border text-[11px] uppercase tracking-wider text-ink-muted">
                <th class="px-3 py-3 font-semibold">Usuario</th>
                <th class="px-3 py-3 font-semibold">Rol</th>
                <th class="px-3 py-3 font-semibold">Puesto / Campus</th>
                <th class="px-3 py-3 font-semibold">Estatus</th>
                <th class="px-3 py-3 text-right font-semibold">Gestión de cuenta</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="member in users"
                :key="member.authId"
                class="transition-colors hover:bg-canvas/70"
              >
                <td class="px-3 py-3">
                  <p class="font-semibold text-ink">
                    {{ `${member.firstName} ${member.lastName}`.trim() || "Sin nombre" }}
                  </p>
                  <p class="text-[11px] text-ink-muted">{{ member.email }}</p>
                </td>
                <td class="px-3 py-3">
                  <span
                    class="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold capitalize text-brand-primary"
                  >
                    {{ member.role.name || "—" }}
                  </span>
                </td>
                <td class="px-3 py-3 text-ink-secondary">
                  <p>{{ member.position.name || "—" }}</p>
                  <p class="text-[11px] text-ink-muted">
                    {{ member.campus.name || "Alcance global" }}
                  </p>
                </td>
                <td class="px-3 py-3">
                  <span
                    class="inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                    :class="statusClass(member.status.name)"
                  >
                    {{ member.status.name || "—" }}
                  </span>
                </td>
                <td class="px-3 py-3">
                  <div
                    v-if="canManageMember(member)"
                    class="flex items-center justify-end gap-2"
                  >
                    <div class="w-36">
                      <AtomsDynamicDropdown
                        :model-value="member.status.name.toLowerCase()"
                        :options="userStatusOptions"
                        :disabled="subLoading"
                        default-label="Estatus"
                        rounded-class="rounded-xl"
                        @change="(val) => handleStatusChange(member.authId, String(val))"
                      />
                    </div>
                    <button
                      type="button"
                      class="ui-btn-secondary h-9 px-2.5 text-xs"
                      title="Cambiar contraseña"
                      @click="openAccountAction(member, 'password')"
                    >
                      <KeyRound class="size-3.5 text-brand-primary" :stroke-width="2" />
                    </button>
                    <button
                      type="button"
                      class="ui-btn-secondary h-9 px-2.5 text-xs"
                      title="Cambiar correo"
                      @click="openAccountAction(member, 'email')"
                    >
                      <Mail class="size-3.5 text-brand-accent" :stroke-width="2" />
                    </button>
                  </div>
                  <p v-else class="text-right text-[11px] text-ink-muted">
                    Sin permiso jerárquico
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid min-h-88 max-h-[max(22rem,calc(100vh-17rem))] content-start grid-cols-1 gap-3 overflow-y-auto md:hidden">
          <div
            v-for="member in users"
            :key="member.authId"
            class="rounded-2xl border border-border bg-canvas p-4 space-y-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-ink">
                  {{ `${member.firstName} ${member.lastName}`.trim() || "Sin nombre" }}
                </p>
                <p class="truncate text-xs text-ink-muted">{{ member.email }}</p>
              </div>
              <span
                class="shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                :class="statusClass(member.status.name)"
              >
                {{ member.status.name || "—" }}
              </span>
            </div>

            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span
                class="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold capitalize text-brand-primary"
              >
                {{ member.role.name || "—" }}
              </span>
              <span class="text-ink-muted">
                {{ member.position.name || "—" }} ·
                {{ member.campus.name || "Alcance global" }}
              </span>
            </div>

            <div v-if="canManageMember(member)" class="space-y-2">
              <AtomsDynamicDropdown
                :model-value="member.status.name.toLowerCase()"
                :options="userStatusOptions"
                :disabled="subLoading"
                default-label="Cambiar estatus"
                rounded-class="rounded-xl"
                @change="(val) => handleStatusChange(member.authId, String(val))"
              />

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="ui-btn-secondary h-9 flex-1 text-xs"
                  @click="openAccountAction(member, 'password')"
                >
                  <KeyRound class="size-3.5 text-brand-primary" :stroke-width="2" />
                  Contraseña
                </button>
                <button
                  type="button"
                  class="ui-btn-secondary h-9 flex-1 text-xs"
                  @click="openAccountAction(member, 'email')"
                >
                  <Mail class="size-3.5 text-brand-accent" :stroke-width="2" />
                  Correo
                </button>
              </div>
            </div>
            <p v-else class="text-[11px] text-ink-muted">
              Sin permiso jerárquico para modificar esta cuenta.
            </p>
          </div>
        </div>
      </div>
    </div>

    <MoleculesBaseModal
      :hidden="modalOpen"
      title="Registrar usuario de staff"
      confirm-label="Registrar"
      width="560px"
      :disabled="subLoading"
      @cancel="modalOpen = false"
      @confirm="handleRegisterStaff"
    >
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MoleculesInputField
          id="newStaffEmail"
          v-model="form.email"
          label="Correo institucional"
          required
          type="email"
          placeholder="coord@uas.mx"
        />

        <MoleculesInputField
          id="newStaffPassword"
          v-model="form.password"
          label="Contraseña temporal"
          required
          type="password"
          placeholder="6 a 72 caracteres"
        />

        <MoleculesInputField
          id="newStaffFirst"
          v-model="form.firstName"
          label="Nombre"
          required
          type="text"
          placeholder="Luis"
        />

        <MoleculesInputField
          id="newStaffLast"
          v-model="form.lastName"
          label="Apellido"
          required
          type="text"
          placeholder="Pérez"
        />

        <div>
          <AtomsLabelAtom id="newStaffRole" label="Rol interno" />
          <AtomsDynamicDropdown
            v-model="form.role"
            :options="internalRoleOptions"
            default-label="Selecciona un rol"
            rounded-class="rounded-xl"
          />
        </div>

        <MoleculesInputField
          id="newStaffPhone"
          v-model="form.phone"
          label="Teléfono"
          type="tel"
          placeholder="6671239988"
        />

        <div>
          <AtomsLabelAtom id="newStaffPosition" label="Puesto" />
          <AtomsDynamicDropdown
            v-model="form.positionId"
            :options="positionOptions"
            default-label="Selecciona un puesto"
            rounded-class="rounded-xl"
          />
        </div>

        <div>
          <AtomsLabelAtom id="newStaffCampus" label="Campus (opcional)" />
          <AtomsDynamicDropdown
            v-model="campusInput"
            :options="campusOptions"
            default-label="Alcance global"
            rounded-class="rounded-xl"
          />
        </div>
      </div>
    </MoleculesBaseModal>

    <StaffAccountActionsModals
      :mode="accountActionMode"
      :auth-id="accountTarget?.authId ?? 0"
      :target-label="accountTargetLabel"
      :current-email="accountTarget?.email || ''"
      @close="accountActionMode = null"
    />
  </div>
</template>

<script setup lang="ts">
import { KeyRound, Mail, UserPlus } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["admin", "manager"],
});

const toast = useToast();
const authStore = useAuthStore();
const staffStore = useStaffStore();
const catalogStore = useCatalogStore();

const { internalRoles, currentRoleName } = storeToRefs(authStore);
const { users, loading, subLoading } = storeToRefs(staffStore);
const { positions, campuses } = storeToRefs(catalogStore);

const modalOpen = ref(false);
const accountActionMode = ref<"password" | "email" | null>(null);
const accountTarget = ref<StaffProfile | null>(null);

const accountTargetLabel = computed(() => {
  if (!accountTarget.value) return "";
  return (
    `${accountTarget.value.firstName} ${accountTarget.value.lastName}`.trim() ||
    accountTarget.value.email
  );
});

const canManageMember = (member: StaffProfile) =>
  canManageUserAccount(currentRoleName.value, member.role.name);

const openAccountAction = (
  member: StaffProfile,
  mode: "password" | "email",
) => {
  accountTarget.value = member;
  accountActionMode.value = mode;
};
const form = reactive<RegisterStaffPayload>(
  structuredClone(initialRegisterStaffState),
);
const campusInput = ref(0);

const userStatusOptions: DropdownOption[] = [
  { id: "habilitado", label: "Habilitado" },
  { id: "inhabilitado", label: "Inhabilitado" },
  { id: "pausado", label: "Pausado" },
  { id: "pendiente", label: "Pendiente" },
  { id: "en_proceso", label: "En proceso" },
];

const internalRoleOptions = computed<DropdownOption[]>(() =>
  internalRoles.value
    .filter((r) => {
      const roleName = r.label.trim().toLowerCase();
      if (currentRoleName.value === "admin") return true;
      return roleName !== "admin";
    })
    .map((r) => ({
      id: r.label.trim().toLowerCase(),
      label: r.label,
    })),
);

const positionOptions = computed(() =>
  transformToDropdownOptions(positions.value, "Selecciona un puesto"),
);

const campusOptions = computed(() =>
  transformToDropdownOptions(campuses.value, "Alcance global"),
);

const statusClass = (statusName: string) => {
  const s = statusName.toLowerCase();
  if (s === "habilitado") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  if (s === "inhabilitado") {
    return "border-tag-red-border bg-tag-red-bg text-tag-red-fg";
  }
  return "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg";
};

const openCreateModal = () => {
  Object.assign(form, structuredClone(initialRegisterStaffState));
  if (internalRoleOptions.value.length > 0) {
    form.role = String(internalRoleOptions.value[0]!.id);
  }
  campusInput.value = 0;
  modalOpen.value = true;
};

const handleRegisterStaff = async () => {
  if (!form.email.trim() || !form.firstName.trim() || !form.lastName.trim()) {
    toast.error("Completa correo, nombre y apellido.");
    return;
  }

  if (form.password.length < 6 || form.password.length > 72) {
    toast.error("La contraseña debe tener entre 6 y 72 caracteres.");
    return;
  }

  if (!form.positionId) {
    toast.error("Selecciona un puesto.");
    return;
  }

  const payload: RegisterStaffPayload = {
    ...JSON.parse(JSON.stringify(toRaw(form))),
    campusId: campusInput.value > 0 ? campusInput.value : null,
  };

  const result = await staffStore.registerStaff(payload);
  if (result.isSuccess) {
    modalOpen.value = false;
    toast.success(
      result.getMessage || "Usuario de staff registrado exitosamente.",
    );
  } else {
    toast.error(
      result.getError?.msg || "No se pudo registrar al usuario de staff.",
    );
  }
};

const handleStatusChange = async (authId: number, statusName: string) => {
  const result = await staffStore.updateUserStatus(authId, statusName);
  if (result.isSuccess) {
    toast.success(result.getMessage || "Estatus actualizado.");
  } else {
    toast.error(result.getError?.msg || "No se pudo actualizar el estatus.");
  }
};

onMounted(async () => {
  await Promise.allSettled([
    staffStore.getUsers(),
    authStore.getInternalRoles(),
    catalogStore.getPositions(),
    catalogStore.getCampuses(),
  ]);
});
</script>
