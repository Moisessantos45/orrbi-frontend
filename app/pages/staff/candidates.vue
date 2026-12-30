<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Directorio de candidatos
        </h2>
        <p class="mt-0.5 text-xs text-ink-secondary">
          Consulta candidatos por matrícula, correo o nombre, verifica su ficha y gestiona su tipo de cuenta.
        </p>
      </div>

      <span class="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-secondary">
        {{ candidatesPaginated.total }} registros
      </span>
    </div>

    <div class="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface p-4 md:grid-cols-12">
      <div class="relative md:col-span-6">
        <Search
          class="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
          :stroke-width="2"
        />
        <input
          v-model="searchInput"
          type="text"
          class="ui-input w-full pl-10 text-xs"
          placeholder="Buscar por matrícula, correo o nombre..."
          @input="onSearchInput"
        />
      </div>

      <div class="md:col-span-3">
        <AtomsDynamicDropdown
          :model-value="candidatesPaginated.candidateType"
          :options="candidateTypeFilterOptions"
          placeholder="Tipo de candidato"
          @update:model-value="handleTypeFilterChange"
        />
      </div>

      <div class="md:col-span-3">
        <AtomsDynamicDropdown
          :model-value="candidatesPaginated.statusId"
          :options="statusFilterOptions"
          placeholder="Estatus de cuenta"
          @update:model-value="handleStatusFilterChange"
        />
      </div>
    </div>

    <MoleculesListSkeleton
      v-if="candidatesLoading && candidates.length === 0"
      :count="6"
    />

    <div
      v-else-if="candidates.length === 0"
      class="rounded-2xl border border-border bg-surface py-14 text-center"
    >
      <GraduationCap
        class="mx-auto size-9 text-ink-muted"
        :stroke-width="1.6"
      />
      <p class="mt-2.5 text-sm font-semibold text-ink">
        No se encontraron candidatos
      </p>
      <p class="mt-1 text-xs text-ink-muted">
        Ajusta la búsqueda o los filtros para consultar otros registros.
      </p>
    </div>

    <template v-else>
      <div
        class="hidden overflow-hidden rounded-2xl border border-border bg-surface lg:block"
      >
        <div
          class="min-h-104 max-h-[max(26rem,calc(100vh-17rem))] overflow-y-auto"
        >
          <table class="w-full border-collapse text-left text-xs">
            <thead
              class="sticky top-0 z-10 border-b border-border bg-canvas text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              <tr>
                <th class="px-4 py-3">Candidato</th>
                <th class="px-4 py-3">Tipo</th>
                <th class="px-4 py-3">Matrícula / Carrera</th>
                <th class="px-4 py-3">Avance</th>
                <th class="px-4 py-3">Estatus</th>
                <th class="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="item in candidates"
                :key="item.authId"
                class="transition-colors hover:bg-canvas/70"
              >
                <td class="px-4 py-3">
                  <div class="flex items-center gap-3">
                    <div
                      class="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-canvas"
                    >
                      <img
                        v-if="item.avatarUrl"
                        :src="item.avatarUrl"
                        :alt="displayCandidateName(item)"
                        loading="lazy"
                        decoding="async"
                        class="size-full object-cover"
                      />
                      <span
                        v-else
                        class="text-xs font-bold text-brand-primary"
                      >
                        {{ candidateInitials(item) }}
                      </span>
                    </div>
                    <div class="min-w-0">
                      <p class="truncate font-semibold text-ink">
                        {{ displayCandidateName(item) }}
                      </p>
                      <p class="truncate text-[11px] text-ink-muted">
                        {{ item.email }}
                      </p>
                    </div>
                  </div>
                </td>

                <td class="px-4 py-3">
                  <div class="flex flex-col items-start gap-1">
                    <span
                      class="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold"
                      :class="typeBadgeClass(item.candidateType)"
                    >
                      {{ candidateTypeLabel(item.candidateType) }}
                    </span>
                    <span
                      v-if="!item.fullProfile"
                      class="text-[10px] font-medium text-tag-yellow-fg"
                    >
                      Perfil incompleto
                    </span>
                  </div>
                </td>

                <td class="px-4 py-3">
                  <p class="font-mono text-[11px] font-medium text-ink">
                    {{ item.keyUnique || "Sin matrícula" }}
                  </p>
                  <p class="max-w-56 truncate text-[11px] text-ink-muted">
                    {{ item.careerName || "Sin carrera registrada" }}
                  </p>
                </td>

                <td class="px-4 py-3 text-ink-secondary">
                  <span v-if="item.graduationYear">
                    Egreso {{ item.graduationYear }}
                  </span>
                  <span v-else-if="item.semester">
                    Semestre {{ item.semester }}°
                  </span>
                  <span v-else class="text-ink-muted">—</span>
                </td>

                <td class="px-4 py-3">
                  <span
                    class="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize"
                    :class="statusBadgeClass(item.statusName)"
                  >
                    {{ item.statusName || "pendiente" }}
                  </span>
                </td>

                <td class="px-4 py-3">
                  <div class="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      class="ui-btn-secondary px-2.5 py-1.5 text-[11px]"
                      title="Ver ficha completa"
                      @click="openDetailModal(item)"
                    >
                      <Eye class="size-3.5" :stroke-width="2" />
                      Ver ficha
                    </button>

                    <button
                      type="button"
                      class="ui-btn-primary px-2.5 py-1.5 text-[11px] disabled:cursor-not-allowed disabled:opacity-50"
                      :disabled="!item.fullProfile"
                      :title="
                        item.fullProfile
                          ? 'Cambiar tipo de candidato'
                          : 'El candidato debe completar su perfil primero'
                      "
                      @click="openChangeTypeFromRow(item)"
                    >
                      <ArrowLeftRight class="size-3.5" :stroke-width="2" />
                      Tipo
                    </button>

                    <button
                      v-if="canViewLogs"
                      type="button"
                      class="ui-btn-secondary size-8 p-0"
                      title="Bitácora de cambios de tipo"
                      @click="openLogsModal(item)"
                    >
                      <History class="size-3.5" :stroke-width="2" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div
        class="grid min-h-88 max-h-[max(22rem,calc(100vh-17rem))] grid-cols-1 content-start gap-3 overflow-y-auto lg:hidden"
      >
        <div
          v-for="item in candidates"
          :key="item.authId"
          class="space-y-3 rounded-2xl border border-border bg-surface p-4 text-xs"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex min-w-0 items-center gap-3">
              <div
                class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-canvas"
              >
                <img
                  v-if="item.avatarUrl"
                  :src="item.avatarUrl"
                  :alt="displayCandidateName(item)"
                  loading="lazy"
                  decoding="async"
                  class="size-full object-cover"
                />
                <span v-else class="text-xs font-bold text-brand-primary">
                  {{ candidateInitials(item) }}
                </span>
              </div>
              <div class="min-w-0">
                <p class="truncate font-semibold text-ink">
                  {{ displayCandidateName(item) }}
                </p>
                <p class="truncate text-[11px] text-ink-muted">
                  {{ item.email }}
                </p>
              </div>
            </div>

            <span
              class="shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold"
              :class="typeBadgeClass(item.candidateType)"
            >
              {{ candidateTypeLabel(item.candidateType) }}
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-[11px] text-ink-secondary">
            <span
              class="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize"
              :class="statusBadgeClass(item.statusName)"
            >
              {{ item.statusName || "pendiente" }}
            </span>
            <span v-if="item.keyUnique" class="font-mono text-ink">
              {{ item.keyUnique }}
            </span>
            <span v-if="item.careerName" class="truncate">
              {{ item.careerName }}
            </span>
            <span v-if="item.graduationYear">
              Egreso {{ item.graduationYear }}
            </span>
            <span v-else-if="item.semester">
              Semestre {{ item.semester }}°
            </span>
            <span
              v-if="!item.fullProfile"
              class="font-medium text-tag-yellow-fg"
            >
              Perfil incompleto
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              class="ui-btn-secondary flex-1 justify-center py-1.5 text-[11px]"
              @click="openDetailModal(item)"
            >
              <Eye class="size-3.5" :stroke-width="2" />
              Ver ficha
            </button>
            <button
              type="button"
              class="ui-btn-primary flex-1 justify-center py-1.5 text-[11px] disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="!item.fullProfile"
              @click="openChangeTypeFromRow(item)"
            >
              <ArrowLeftRight class="size-3.5" :stroke-width="2" />
              Cambiar tipo
            </button>
            <button
              v-if="canViewLogs"
              type="button"
              class="ui-btn-secondary size-8 p-0"
              title="Bitácora"
              @click="openLogsModal(item)"
            >
              <History class="size-3.5" :stroke-width="2" />
            </button>
          </div>
        </div>
      </div>

      <MoleculesPageNavigator
        :page="candidatesPaginated.page"
        :total-pages="candidatesPaginated.totalPages"
        :total="candidatesPaginated.total"
        :change-page="changePage"
      />
    </template>

    <StaffCandidateDetailModal
      :open="detailModalOpen"
      :candidate="candidateDetail"
      :loading="candidateDetailLoading"
      :sub-loading="subLoading"
      :can-view-logs="canViewLogs"
      @close="detailModalOpen = false"
      @change-type="openChangeTypeFromDetail"
      @view-logs="openLogsFromDetail"
      @change-status="handleDetailStatusChange"
      @account-action="openAccountActionFromDetail"
    />

    <StaffChangeCandidateTypeModal
      :open="changeTypeModalOpen"
      :candidate="candidateDetail"
      @close="changeTypeModalOpen = false"
      @updated="handleCandidateTypeUpdated"
    />

    <StaffCandidateTypeLogsModal
      v-if="canViewLogs"
      :open="logsModalOpen"
      :candidate-label="logsTargetLabel"
      :logs="candidateTypeLogs"
      :pagination="candidateTypeLogsPagination"
      :loading="candidateLogsLoading"
      @close="logsModalOpen = false"
      @change-page="changeLogsPage"
    />

    <StaffAccountActionsModals
      :mode="accountActionMode"
      :auth-id="candidateDetail?.authId ?? 0"
      :target-label="detailTargetLabel"
      :current-email="candidateDetail?.email"
      @close="accountActionMode = null"
      @updated="handleAccountActionUpdated"
    />
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeftRight,
  Eye,
  GraduationCap,
  History,
  Search,
} from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  roles: ["admin", "manager", "coordinator"],
  title: "Candidatos",
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();
const staffStore = useStaffStore();

const { currentRoleName } = storeToRefs(authStore);
const {
  candidates,
  candidatesPaginated,
  candidateDetail,
  candidateTypeLogs,
  candidateTypeLogsPagination,
  candidatesLoading,
  candidateDetailLoading,
  candidateLogsLoading,
  subLoading,
} = storeToRefs(staffStore);

const searchInput = ref("");
const detailModalOpen = ref(false);
const changeTypeModalOpen = ref(false);
const logsModalOpen = ref(false);
const logsTargetAuthId = ref(0);
const logsTargetLabel = ref("");
const accountActionMode = ref<"password" | "email" | null>(null);

let searchTimer: ReturnType<typeof setTimeout> | null = null;
const syncingFromRoute = ref(false);

const canViewLogs = computed(() => {
  const role = currentRoleName.value;
  return role === "admin" || role === "manager";
});

const detailTargetLabel = computed(() => {
  if (!candidateDetail.value) return "";
  const full =
    `${candidateDetail.value.firstName} ${candidateDetail.value.lastName}`.trim();
  return full || candidateDetail.value.email;
});

const candidateTypeFilterOptions: DropdownOption[] = [
  { id: "", label: "Todos los tipos" },
  { id: "student", label: "Estudiante" },
  { id: "graduate", label: "Egresado" },
  { id: "external", label: "Externo" },
];

const statusFilterOptions: DropdownOption[] = [
  { id: 0, label: "Todos los estatus" },
  { id: 1, label: "Habilitado" },
  { id: 2, label: "Inhabilitado" },
  { id: 3, label: "Pausado" },
  { id: 4, label: "Pendiente" },
  { id: 5, label: "En proceso" },
];

const displayCandidateName = (item: StaffCandidateListItem) => {
  const full = `${item.firstName} ${item.lastName}`.trim();
  return full || item.email;
};

const candidateInitials = (item: StaffCandidateListItem) => {
  const parts = displayCandidateName(item).split(" ").filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "C"
  );
};

const typeBadgeClass = (type: string) => {
  const normalized = (type || "").toLowerCase();
  if (normalized === "student") {
    return "border-tag-blue-border bg-tag-blue-bg text-tag-blue-fg";
  }
  if (normalized === "graduate") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  return "border-border bg-canvas text-ink-secondary";
};

const statusBadgeClass = (statusName: string) => {
  const s = (statusName || "").toLowerCase();
  if (s === "habilitado") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  if (s === "inhabilitado") {
    return "border-tag-red-border bg-tag-red-bg text-tag-red-fg";
  }
  return "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg";
};

const syncUrlQuery = () => {
  if (syncingFromRoute.value) return;
  const query: Record<string, string> = {};
  if (candidatesPaginated.value.q.trim()) {
    query.q = candidatesPaginated.value.q.trim();
  }
  if (candidatesPaginated.value.candidateType.trim()) {
    query.candidate_type = candidatesPaginated.value.candidateType.trim();
  }
  if (candidatesPaginated.value.statusId > 0) {
    query.status_id = String(candidatesPaginated.value.statusId);
  }
  if (candidatesPaginated.value.page > 1) {
    query.page = String(candidatesPaginated.value.page);
  }
  router.replace({ query });
};

const fetchCandidates = async () => {
  syncUrlQuery();
  await staffStore.getCandidates();
};

const onSearchInput = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    candidatesPaginated.value.q = searchInput.value;
    candidatesPaginated.value.page = 1;
    fetchCandidates();
  }, 500);
};

const handleTypeFilterChange = (value: string | number | null) => {
  candidatesPaginated.value.candidateType = String(value ?? "");
  candidatesPaginated.value.page = 1;
  fetchCandidates();
};

const handleStatusFilterChange = (value: string | number | null) => {
  candidatesPaginated.value.statusId = Number(value) || 0;
  candidatesPaginated.value.page = 1;
  fetchCandidates();
};

const changePage = (page: number) => {
  if (
    candidatesLoading.value ||
    page < 1 ||
    page > candidatesPaginated.value.totalPages
  ) {
    return;
  }
  candidatesPaginated.value.page = page;
  fetchCandidates();
};

const openDetailModal = async (item: StaffCandidateListItem) => {
  detailModalOpen.value = true;
  await staffStore.getCandidateById(item.authId);
};

const openChangeTypeFromRow = async (item: StaffCandidateListItem) => {
  if (!item.fullProfile) return;
  const res = await staffStore.getCandidateById(item.authId);
  if (res.isSuccess) {
    changeTypeModalOpen.value = true;
  } else {
    toast.error(
      res.getError?.msg || "No se pudo cargar la ficha del candidato.",
    );
  }
};

const openChangeTypeFromDetail = () => {
  if (!candidateDetail.value || !candidateDetail.value.fullProfile) return;
  changeTypeModalOpen.value = true;
};

const openLogsModal = async (item: StaffCandidateListItem) => {
  if (!canViewLogs.value) return;
  logsTargetAuthId.value = item.authId;
  logsTargetLabel.value = displayCandidateName(item);
  logsModalOpen.value = true;
  await staffStore.getCandidateTypeLogs(item.authId, 1, 10);
};

const openLogsFromDetail = async () => {
  if (!canViewLogs.value || !candidateDetail.value) return;
  logsTargetAuthId.value = candidateDetail.value.authId;
  logsTargetLabel.value = detailTargetLabel.value;
  logsModalOpen.value = true;
  await staffStore.getCandidateTypeLogs(candidateDetail.value.authId, 1, 10);
};

const changeLogsPage = async (page: number) => {
  if (
    !logsTargetAuthId.value ||
    candidateLogsLoading.value ||
    page < 1 ||
    page > candidateTypeLogsPagination.value.totalPages
  ) {
    return;
  }
  await staffStore.getCandidateTypeLogs(logsTargetAuthId.value, page, 10);
};

const handleCandidateTypeUpdated = async () => {
  await staffStore.getCandidates();
};

const handleDetailStatusChange = async (statusName: string) => {
  if (!candidateDetail.value) return;
  const authId = candidateDetail.value.authId;
  const res = await staffStore.updateUserStatus(authId, statusName);
  if (res.isSuccess) {
    toast.success(
      res.getMessage || "Estatus de usuario actualizado exitosamente.",
    );
    await Promise.all([
      staffStore.getCandidateById(authId),
      staffStore.getCandidates(),
    ]);
  } else {
    toast.error(res.getError?.msg || "No se pudo actualizar el estatus.");
  }
};

const openAccountActionFromDetail = (mode: "password" | "email") => {
  if (!candidateDetail.value) return;
  accountActionMode.value = mode;
};

const handleAccountActionUpdated = async () => {
  if (candidateDetail.value) {
    await staffStore.getCandidateById(candidateDetail.value.authId);
  }
  await staffStore.getCandidates();
};

watch(
  () => [
    candidatesPaginated.value.q,
    candidatesPaginated.value.candidateType,
    candidatesPaginated.value.statusId,
    candidatesPaginated.value.page,
  ],
  () => {
    syncUrlQuery();
  },
);

onMounted(async () => {
  syncingFromRoute.value = true;
  candidatesPaginated.value.q =
    typeof route.query.q === "string" ? route.query.q : "";
  searchInput.value = candidatesPaginated.value.q;
  candidatesPaginated.value.candidateType =
    typeof route.query.candidate_type === "string"
      ? route.query.candidate_type
      : "";
  candidatesPaginated.value.statusId = Number(route.query.status_id) || 0;
  candidatesPaginated.value.page = Math.max(1, Number(route.query.page) || 1);
  syncingFromRoute.value = false;

  await staffStore.getCandidates();
});

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>
