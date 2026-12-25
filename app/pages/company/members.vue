<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Equipo de Reclutadores
        </h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          Consulta los miembros activos de tu empresa y gestiona accesos de
          reclutadores.
        </p>
      </div>

      <button
        v-if="isOwner"
        type="button"
        class="ui-btn-primary h-10 px-4 text-xs"
        @click="openAddModal"
      >
        <UserPlus class="size-4" :stroke-width="2" />
        Agregar reclutador
      </button>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <div v-if="subLoading && members.length === 0" class="py-10 text-center text-xs text-ink-muted">
        Cargando miembros...
      </div>

      <div
        v-else-if="members.length === 0"
        class="rounded-2xl border border-border bg-canvas py-12 text-center text-xs text-ink-muted"
      >
        No hay miembros registrados aún.
      </div>

      <div v-else class="space-y-3">
        <div class="hidden min-h-[26rem] max-h-[max(26rem,calc(100vh-17rem))] overflow-y-auto md:block">
          <table class="w-full text-left text-xs">
            <thead class="sticky top-0 z-10 bg-surface">
              <tr class="border-b border-border text-[11px] uppercase tracking-wider text-ink-muted">
                <th class="px-3 py-3 font-semibold">Correo</th>
                <th class="px-3 py-3 font-semibold">Rol</th>
                <th class="px-3 py-3 font-semibold">Estatus</th>
                <th class="px-3 py-3 font-semibold">Alta</th>
                <th v-if="isOwner" class="px-3 py-3 text-right font-semibold">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="member in members"
                :key="member.id"
                class="transition-colors hover:bg-canvas/70"
              >
                <td class="px-3 py-3 font-semibold text-ink">
                  {{ member.email }}
                </td>
                <td class="px-3 py-3">
                  <span
                    class="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold capitalize text-brand-primary"
                  >
                    {{ member.role }}
                  </span>
                </td>
                <td class="px-3 py-3">
                  <span
                    class="inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                    :class="
                      member.active
                        ? 'border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg'
                        : 'border-tag-red-border bg-tag-red-bg text-tag-red-fg'
                    "
                  >
                    {{ member.active ? "Activo" : "Inactivo" }}
                  </span>
                </td>
                <td class="px-3 py-3 text-ink-muted">
                  {{ formatDateTime(member.createdAt) }}
                </td>
                <td v-if="isOwner" class="px-3 py-3 text-right">
                  <button
                    v-if="member.role !== 'owner'"
                    type="button"
                    class="ui-btn-secondary h-8 px-3 text-xs"
                    :class="
                      member.active
                        ? 'border-tag-red-border text-tag-red-fg hover:bg-tag-red-bg'
                        : 'border-tag-emerald-border text-tag-emerald-fg hover:bg-tag-emerald-bg'
                    "
                    :disabled="subLoading"
                    @click="toggleMemberStatus(member)"
                  >
                    {{ member.active ? "Desactivar" : "Reactivar" }}
                  </button>
                  <span v-else class="text-[11px] text-ink-muted">
                    Propietario
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid min-h-[22rem] max-h-[max(22rem,calc(100vh-17rem))] content-start grid-cols-1 gap-3 overflow-y-auto md:hidden">
          <div
            v-for="member in members"
            :key="member.id"
            class="space-y-3 rounded-2xl border border-border bg-canvas p-4"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-ink">
                  {{ member.email }}
                </p>
                <p class="mt-0.5 text-xs capitalize text-ink-muted">
                  {{ member.role }}
                </p>
              </div>
              <span
                class="shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                :class="
                  member.active
                    ? 'border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg'
                    : 'border-tag-red-border bg-tag-red-bg text-tag-red-fg'
                "
              >
                {{ member.active ? "Activo" : "Inactivo" }}
              </span>
            </div>

            <button
              v-if="isOwner && member.role !== 'owner'"
              type="button"
              class="ui-btn-secondary h-9 w-full text-xs"
              :class="
                member.active
                  ? 'border-tag-red-border text-tag-red-fg hover:bg-tag-red-bg'
                  : 'border-tag-emerald-border text-tag-emerald-fg hover:bg-tag-emerald-bg'
              "
              :disabled="subLoading"
              @click="toggleMemberStatus(member)"
            >
              {{ member.active ? "Desactivar" : "Reactivar" }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <MoleculesBaseModal
      :hidden="addModalOpen"
      title="Agregar reclutador"
      confirm-label="Crear reclutador"
      width="460px"
      :disabled="subLoading"
      @cancel="addModalOpen = false"
      @confirm="handleAddMember"
    >
      <div class="space-y-4">
        <MoleculesInputField
          id="newRecruiterEmail"
          v-model="newMemberEmail"
          label="Correo del reclutador"
          required
          type="email"
          placeholder="reclutador@empresa.mx"
        />

        <MoleculesInputField
          id="newRecruiterPassword"
          v-model="newMemberPassword"
          label="Contraseña temporal"
          required
          type="password"
          placeholder="6 a 72 caracteres"
        />
      </div>
    </MoleculesBaseModal>
  </div>
</template>

<script setup lang="ts">
import { UserPlus } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["company"],
});

const toast = useToast();
const companyStore = useCompanyStore();
const { profile, members, subLoading } = storeToRefs(companyStore);

const addModalOpen = ref(false);
const newMemberEmail = ref("");
const newMemberPassword = ref("");

const isOwner = computed(() => profile.value.memberRole === "owner");

const openAddModal = () => {
  newMemberEmail.value = "";
  newMemberPassword.value = "";
  addModalOpen.value = true;
};

const handleAddMember = async () => {
  if (!newMemberEmail.value.trim()) {
    toast.error("Ingresa el correo del reclutador.");
    return;
  }

  if (
    newMemberPassword.value.length < 6 ||
    newMemberPassword.value.length > 72
  ) {
    toast.error("La contraseña debe tener entre 6 y 72 caracteres.");
    return;
  }

  const result = await companyStore.addMember(
    newMemberEmail.value.trim(),
    newMemberPassword.value,
  );
  if (result.isSuccess) {
    addModalOpen.value = false;
    toast.success(result.getMessage || "Reclutador agregado exitosamente.");
  } else {
    toast.error(result.getError?.msg || "No se pudo agregar al reclutador.");
  }
};

const toggleMemberStatus = async (member: CompanyMember) => {
  const result = await companyStore.updateMemberStatus(
    member.id,
    !member.active,
  );
  if (result.isSuccess) {
    toast.success(result.getMessage || "Estatus actualizado.");
  } else {
    toast.error(result.getError?.msg || "No se pudo actualizar el estatus.");
  }
};

onMounted(async () => {
  await Promise.allSettled([
    !profile.value.id ? companyStore.getProfile() : Promise.resolve(),
    companyStore.getMembers(),
  ]);
});
</script>
