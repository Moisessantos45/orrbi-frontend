<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Formularios institucionales
        </h2>
        <p class="mt-0.5 text-xs text-ink-secondary">
          Administra encuestas de egreso, seguimiento laboral y satisfacción, consulta respuestas y estadísticas.
        </p>
      </div>

      <div class="flex items-center gap-2.5">
        <span class="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-secondary">
          {{ staffPaginated.total }} formularios
        </span>

        <button
          v-if="isCoordinator"
          type="button"
          class="ui-btn-primary px-4 py-2 text-xs"
          @click="openCreateModal"
        >
          <Plus class="size-4" :stroke-width="2" />
          Nuevo formulario
        </button>
      </div>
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
          class="ui-input-pill pl-10 text-xs"
          placeholder="Buscar por título o descripción..."
          @input="onSearchInput"
        />
      </div>

      <div class="md:col-span-3">
        <AtomsDynamicDropdown
          :model-value="staffPaginated.formTypeId"
          :options="formTypeFilterOptions"
          placeholder="Tipo de formulario"
          @update:model-value="handleFormTypeChange"
        />
      </div>

      <div class="md:col-span-3">
        <AtomsDynamicDropdown
          :model-value="staffPaginated.statusId"
          :options="statusFilterOptions"
          placeholder="Estatus"
          @update:model-value="handleStatusFilterChange"
        />
      </div>
    </div>

    <MoleculesListSkeleton
      v-if="staffFormsLoading && staffForms.length === 0"
      :count="5"
    />

    <div
      v-else-if="staffForms.length === 0"
      class="rounded-2xl border border-border bg-surface py-14 text-center"
    >
      <ClipboardCheck
        class="mx-auto size-9 text-ink-muted"
        :stroke-width="1.6"
      />
      <p class="mt-2.5 text-sm font-semibold text-ink">
        No hay formularios registrados
      </p>
      <p class="mt-1 text-xs text-ink-muted">
        {{
          isCoordinator
            ? "Crea el primer formulario institucional desde el botón superior."
            : "Ajusta los filtros o espera a que un coordinador registre un formulario."
        }}
      </p>
    </div>

    <template v-else>
      <div
        class="hidden overflow-hidden rounded-2xl border border-border bg-surface lg:block"
      >
        <div
          class="min-h-[26rem] max-h-[max(26rem,calc(100vh-17rem))] overflow-y-auto"
        >
          <table class="w-full border-collapse text-left text-xs">
            <thead
              class="sticky top-0 z-10 border-b border-border bg-canvas text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              <tr>
                <th class="px-4 py-3">Formulario</th>
                <th class="px-4 py-3">Tipo y audiencia</th>
                <th class="px-4 py-3">Autoría</th>
                <th class="px-4 py-3">Respuestas</th>
                <th class="px-4 py-3">Estatus</th>
                <th class="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="item in staffForms"
                :key="item.id"
                class="transition-colors hover:bg-canvas/70"
              >
                <td class="px-4 py-3">
                  <p class="max-w-xs truncate font-semibold text-ink">
                    {{ item.title }}
                  </p>
                  <p class="max-w-xs truncate text-[11px] text-ink-muted">
                    {{ item.description || "Sin descripción" }}
                  </p>
                </td>

                <td class="px-4 py-3">
                  <span
                    class="inline-block rounded-full border border-tag-blue-border bg-tag-blue-bg px-2.5 py-0.5 text-[10px] font-semibold text-tag-blue-fg"
                  >
                    {{ item.formTypeName || "—" }}
                  </span>
                  <p class="mt-1 text-[11px] text-ink-muted">
                    {{ audienceLabel(item) }}
                  </p>
                </td>

                <td class="px-4 py-3 text-[11px] text-ink-secondary">
                  <p class="truncate font-medium text-ink">
                    {{ item.authorName || `Staff #${item.authorId}` }}
                  </p>
                  <p class="truncate text-ink-muted">
                    Act.: {{ item.updatedAt ? formatDate(item.updatedAt) : "—" }}
                  </p>
                </td>

                <td class="px-4 py-3 font-semibold tabular-nums text-ink">
                  {{ item.submissionsCount }}
                </td>

                <td class="px-4 py-3">
                  <div class="w-36">
                    <AtomsDynamicDropdown
                      :model-value="item.statusName"
                      :options="rowStatusOptions"
                      placeholder="Estatus"
                      :disabled="actionLoading"
                      @update:model-value="
                        (val) => handleRowStatusChange(item, val)
                      "
                    />
                  </div>
                </td>

                <td class="px-4 py-3">
                  <div class="flex items-center justify-end gap-1.5">
                    <NuxtLink
                      :to="`/staff/forms/${item.id}`"
                      class="ui-btn-primary px-2.5 py-1.5 text-[11px]"
                      title="Ver estadísticas y respuestas"
                    >
                      <BarChart3 class="size-3.5" :stroke-width="2" />
                      Resultados
                    </NuxtLink>

                    <button
                      type="button"
                      class="ui-btn-secondary size-8 p-0"
                      title="Editar formulario"
                      @click="openEditModal(item)"
                    >
                      <Pencil class="size-3.5" :stroke-width="2" />
                    </button>

                    <button
                      v-if="item.statusName === 'activo'"
                      type="button"
                      class="ui-btn-secondary size-8 p-0"
                      title="Asignar a usuario"
                      @click="openAssignModal(item)"
                    >
                      <UserPlus class="size-3.5" :stroke-width="2" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div
        class="grid min-h-[22rem] max-h-[max(22rem,calc(100vh-17rem))] grid-cols-1 content-start gap-3 overflow-y-auto lg:hidden"
      >
        <div
          v-for="item in staffForms"
          :key="item.id"
          class="space-y-3 rounded-2xl border border-border bg-surface p-4 text-xs"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="truncate font-semibold text-ink">{{ item.title }}</p>
              <p class="mt-0.5 text-[11px] text-ink-muted">
                {{ item.formTypeName }} · {{ audienceLabel(item) }}
              </p>
            </div>
            <span
              class="shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize"
              :class="formStatusBadgeClass(item.statusName)"
            >
              {{ item.statusName }}
            </span>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-secondary">
            <span>Respuestas: <strong>{{ item.submissionsCount }}</strong></span>
            <span>{{ item.authorName || `Staff #${item.authorId}` }}</span>
          </div>

          <div class="flex flex-wrap items-center gap-2 pt-1">
            <NuxtLink
              :to="`/staff/forms/${item.id}`"
              class="ui-btn-primary flex-1 justify-center py-1.5 text-[11px]"
            >
              <BarChart3 class="size-3.5" :stroke-width="2" />
              Resultados
            </NuxtLink>
            <button
              type="button"
              class="ui-btn-secondary flex-1 justify-center py-1.5 text-[11px]"
              @click="openEditModal(item)"
            >
              <Pencil class="size-3.5" :stroke-width="2" />
              Editar
            </button>
            <button
              v-if="item.statusName === 'activo'"
              type="button"
              class="ui-btn-secondary size-8 p-0"
              title="Asignar"
              @click="openAssignModal(item)"
            >
              <UserPlus class="size-3.5" :stroke-width="2" />
            </button>
          </div>
        </div>
      </div>

      <MoleculesPageNavigator
        :page="staffPaginated.page"
        :total-pages="staffPaginated.totalPages"
        :total="staffPaginated.total"
        :change-page="changePage"
      />
    </template>

    <StaffFormEditorModal
      :open="editorModalOpen"
      :form-detail="editingFormDetail"
      @close="editorModalOpen = false"
      @saved="handleFormSaved"
    />

    <StaffAssignFormModal
      :open="assignModalOpen"
      :form-id="assignTarget?.id ?? 0"
      :form-title="assignTarget?.title ?? ''"
      @close="assignModalOpen = false"
      @assigned="staffStore.getCandidates()"
    />
  </div>
</template>

<script setup lang="ts">
import {
  BarChart3,
  ClipboardCheck,
  Pencil,
  Plus,
  Search,
  UserPlus,
} from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  roles: ["admin", "manager", "coordinator"],
  title: "Formularios",
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();
const formStore = useFormStore();
const staffStore = useStaffStore();

const { currentRoleName } = storeToRefs(authStore);
const {
  catalogs,
  staffForms,
  staffPaginated,
  staffFormsLoading,
  actionLoading,
} = storeToRefs(formStore);

const searchInput = ref("");
const editorModalOpen = ref(false);
const editingFormDetail = ref<FormDetail | null>(null);
const assignModalOpen = ref(false);
const assignTarget = ref<StaffFormListItem | null>(null);

let searchTimer: ReturnType<typeof setTimeout> | null = null;
const syncingFromRoute = ref(false);

const isCoordinator = computed(() => currentRoleName.value === "coordinator");

const formTypeFilterOptions = computed<DropdownOption[]>(() => [
  { id: 0, label: "Todos los tipos" },
  ...catalogs.value.formTypes.map((item) => ({
    id: item.id,
    label: item.name,
  })),
]);

const statusFilterOptions = computed<DropdownOption[]>(() => [
  { id: 0, label: "Todos los estatus" },
  ...catalogs.value.statuses.map((item) => ({
    id: item.id,
    label: item.name.charAt(0).toUpperCase() + item.name.slice(1),
  })),
]);

const rowStatusOptions = computed<DropdownOption[]>(() =>
  catalogs.value.statuses.map((item) => ({
    id: item.name,
    label: item.name.charAt(0).toUpperCase() + item.name.slice(1),
  })),
);

const audienceLabel = (item: StaffFormListItem) => {
  const roles: string[] = [];
  if (item.forStudents) roles.push("Estudiantes");
  if (item.forGraduates) roles.push("Egresados");
  if (item.forExternals) roles.push("Externos");
  if (item.forCompanies) roles.push("Empresas");
  return roles.length > 0 ? roles.join(", ") : "Solo asignación";
};

const syncUrlQuery = () => {
  if (syncingFromRoute.value) return;
  const query: Record<string, string> = {};
  if (staffPaginated.value.q.trim()) query.q = staffPaginated.value.q.trim();
  if (staffPaginated.value.formTypeId > 0) {
    query.form_type_id = String(staffPaginated.value.formTypeId);
  }
  if (staffPaginated.value.statusId > 0) {
    query.status_id = String(staffPaginated.value.statusId);
  }
  if (staffPaginated.value.page > 1) {
    query.page = String(staffPaginated.value.page);
  }
  router.replace({ query });
};

const fetchForms = async () => {
  syncUrlQuery();
  await formStore.getStaffForms();
};

const onSearchInput = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    staffPaginated.value.q = searchInput.value;
    staffPaginated.value.page = 1;
    fetchForms();
  }, 500);
};

const handleFormTypeChange = (value: string | number | null) => {
  staffPaginated.value.formTypeId = Number(value) || 0;
  staffPaginated.value.page = 1;
  fetchForms();
};

const handleStatusFilterChange = (value: string | number | null) => {
  staffPaginated.value.statusId = Number(value) || 0;
  staffPaginated.value.page = 1;
  fetchForms();
};

const changePage = (page: number) => {
  if (
    staffFormsLoading.value ||
    page < 1 ||
    page > staffPaginated.value.totalPages
  ) {
    return;
  }
  staffPaginated.value.page = page;
  fetchForms();
};

const openCreateModal = () => {
  editingFormDetail.value = null;
  editorModalOpen.value = true;
};

const openEditModal = async (item: StaffFormListItem) => {
  const res = await formStore.getStaffFormById(item.id);
  if (res.isSuccess && res.getData) {
    editingFormDetail.value = res.getData;
    editorModalOpen.value = true;
  } else {
    toast.error(res.getError?.msg || "No se pudo cargar el formulario.");
  }
};

const openAssignModal = (item: StaffFormListItem) => {
  assignTarget.value = item;
  assignModalOpen.value = true;
};

const handleRowStatusChange = async (
  item: StaffFormListItem,
  value: string | number | null,
) => {
  const nextStatus = String(value || "").trim();
  if (!nextStatus || nextStatus === item.statusName) return;

  const res = await formStore.updateFormStatus(item.id, nextStatus);
  if (res.isSuccess) {
    toast.success(res.getMessage || "Estatus actualizado exitosamente.");
    await formStore.getStaffForms();
  } else {
    toast.error(res.getError?.msg || "No se pudo actualizar el estatus.");
  }
};

const handleFormSaved = async () => {
  await formStore.getStaffForms();
};

watch(
  () => [
    staffPaginated.value.q,
    staffPaginated.value.formTypeId,
    staffPaginated.value.statusId,
    staffPaginated.value.page,
  ],
  () => {
    syncUrlQuery();
  },
);

onMounted(async () => {
  syncingFromRoute.value = true;
  staffPaginated.value.q =
    typeof route.query.q === "string" ? route.query.q : "";
  searchInput.value = staffPaginated.value.q;
  staffPaginated.value.formTypeId = Number(route.query.form_type_id) || 0;
  staffPaginated.value.statusId = Number(route.query.status_id) || 0;
  staffPaginated.value.page = Math.max(1, Number(route.query.page) || 1);
  syncingFromRoute.value = false;

  await Promise.all([formStore.getCatalogs(), formStore.getStaffForms()]);
});

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>
