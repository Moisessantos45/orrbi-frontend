<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Administración de Catálogos
        </h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          Crea, edita y activa o desactiva los catálogos del sistema sin borrado
          físico.
        </p>
      </div>

      <button
        type="button"
        class="ui-btn-primary h-10 px-4 text-xs"
        @click="openCreateModal"
      >
        <Plus class="size-4" :stroke-width="2" />
        Nuevo registro
      </button>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="tab in resourceTabs"
        :key="tab.key"
        type="button"
        class="rounded-full px-3.5 py-2 text-xs font-semibold transition-colors"
        :class="
          paginated.resource === tab.key
            ? 'bg-brand-primary text-white shadow-ui-xs'
            : 'border border-border bg-surface text-ink-secondary hover:border-brand-accent hover:text-brand-primary'
        "
        @click="selectResource(tab.key)"
      >
        {{ tab.label }}
      </button>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-4 md:items-end">
        <div
          v-if="paginated.resource === 'states' || paginated.resource === 'cities'"
        >
          <AtomsLabelAtom id="filterCountry" label="País" />
          <AtomsDynamicDropdown
            v-model="paginated.countryId"
            :options="countryOptions"
            :has-more="hasMoreCountries"
            :loading-more="countriesLoading"
            :searchable="true"
            search-placeholder="Buscar país..."
            default-label="Todos los países"
            rounded-class="rounded-xl"
            @change="handleFilterCountryChange"
            @load-more="catalogStore.loadMoreCountries()"
            @search="(q) => catalogStore.getCountries(q)"
          />
        </div>

        <div v-if="paginated.resource === 'cities'">
          <AtomsLabelAtom id="filterState" label="Estado" />
          <AtomsDynamicDropdown
            v-model="paginated.stateId"
            :options="stateOptions"
            :disabled="!paginated.countryId"
            :has-more="hasMoreStates"
            :loading-more="statesLoading"
            :searchable="true"
            search-placeholder="Buscar estado..."
            default-label="Todos los estados"
            rounded-class="rounded-xl"
            @change="changePage(1)"
            @load-more="catalogStore.loadMoreStates()"
            @search="(q) => catalogStore.getStates(paginated.countryId, q)"
          />
        </div>

        <div v-if="paginated.resource === 'careers'">
          <AtomsLabelAtom id="filterFaculty" label="Facultad" />
          <AtomsDynamicDropdown
            v-model="paginated.facultyId"
            :options="facultyOptions"
            default-label="Todas las facultades"
            rounded-class="rounded-xl"
            @change="changePage(1)"
          />
        </div>

        <MoleculesInputField
          v-if="paginated.resource === 'skills'"
          id="filterCategory"
          v-model="paginated.category"
          label="Categoría (opcional)"
          type="text"
          placeholder="language, framework..."
          @input="onSearchInput"
        />

        <MoleculesInputField
          v-if="isPaginatedResource"
          id="searchCatalog"
          v-model="paginated.search"
          label="Buscar"
          type="text"
          placeholder="Buscar por nombre..."
          @input="onSearchInput"
        />

        <label
          for="includeInactive"
          class="flex h-10 cursor-pointer items-center gap-2 px-1 text-xs font-medium text-ink-secondary"
        >
          <input
            id="includeInactive"
            v-model="paginated.includeInactive"
            type="checkbox"
            class="size-4 cursor-pointer rounded border-border accent-brand-primary"
            @change="changePage(1)"
          />
          <span>Mostrar inactivos</span>
        </label>
      </div>

      <div
        v-if="adminLoading"
        class="py-10 text-center text-xs text-ink-muted"
      >
        Cargando registros...
      </div>

      <div
        v-else-if="adminItems.length === 0"
        class="rounded-2xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
      >
        No se encontraron registros para este catálogo.
      </div>

      <div v-else class="space-y-3">
        <div class="hidden min-h-[26rem] max-h-[max(26rem,calc(100vh-18rem))] overflow-y-auto md:block">
          <table class="w-full text-left text-xs">
            <thead class="sticky top-0 z-10 bg-surface">
              <tr class="border-b border-border text-[11px] uppercase tracking-wider text-ink-muted">
                <th class="px-3 py-3 font-semibold">ID</th>
                <th class="px-3 py-3 font-semibold">Nombre</th>
                <th
                  v-if="paginated.resource === 'skills'"
                  class="px-3 py-3 font-semibold"
                >
                  Categoría
                </th>
                <th class="px-3 py-3 font-semibold">Estatus</th>
                <th class="px-3 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="item in adminItems"
                :key="item.id"
                class="transition-colors hover:bg-canvas/70"
              >
                <td class="px-3 py-3 font-mono text-ink-muted">#{{ item.id }}</td>
                <td class="px-3 py-3 font-semibold text-ink">{{ item.name }}</td>
                <td
                  v-if="paginated.resource === 'skills'"
                  class="px-3 py-3 text-ink-secondary"
                >
                  {{ item.category || "—" }}
                </td>
                <td class="px-3 py-3">
                  <span
                    class="inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                    :class="
                      item.active
                        ? 'border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg'
                        : 'border-tag-red-border bg-tag-red-bg text-tag-red-fg'
                    "
                  >
                    {{ item.active ? "Activo" : "Inactivo" }}
                  </span>
                </td>
                <td class="px-3 py-3">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      class="ui-btn-secondary h-8 px-3 text-xs"
                      @click="openEditModal(item)"
                    >
                      <Pencil class="size-3.5" :stroke-width="1.8" />
                      Editar
                    </button>
                    <button
                      type="button"
                      class="ui-btn-secondary h-8 px-3 text-xs"
                      :class="
                        item.active
                          ? 'border-tag-red-border text-tag-red-fg hover:bg-tag-red-bg'
                          : 'border-tag-emerald-border text-tag-emerald-fg hover:bg-tag-emerald-bg'
                      "
                      @click="toggleStatus(item)"
                    >
                      {{ item.active ? "Desactivar" : "Reactivar" }}
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid min-h-[22rem] max-h-[max(22rem,calc(100vh-18rem))] content-start grid-cols-1 gap-3 overflow-y-auto md:hidden">
          <div
            v-for="item in adminItems"
            :key="item.id"
            class="rounded-2xl border border-border bg-canvas p-4 space-y-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-ink">{{ item.name }}</p>
                <p class="mt-0.5 font-mono text-[11px] text-ink-muted">
                  #{{ item.id
                  }}{{
                    paginated.resource === "skills" && item.category
                      ? ` · ${item.category}`
                      : ""
                  }}
                </p>
              </div>
              <span
                class="shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                :class="
                  item.active
                    ? 'border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg'
                    : 'border-tag-red-border bg-tag-red-bg text-tag-red-fg'
                "
              >
                {{ item.active ? "Activo" : "Inactivo" }}
              </span>
            </div>

            <div class="flex items-center gap-2 pt-1">
              <button
                type="button"
                class="ui-btn-secondary h-9 flex-1 text-xs"
                @click="openEditModal(item)"
              >
                <Pencil class="size-3.5" :stroke-width="1.8" />
                Editar
              </button>
              <button
                type="button"
                class="ui-btn-secondary h-9 flex-1 text-xs"
                :class="
                  item.active
                    ? 'border-tag-red-border text-tag-red-fg hover:bg-tag-red-bg'
                    : 'border-tag-emerald-border text-tag-emerald-fg hover:bg-tag-emerald-bg'
                "
                @click="toggleStatus(item)"
              >
                {{ item.active ? "Desactivar" : "Reactivar" }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <MoleculesPageNavigator
        :total="paginated.total"
        :page="paginated.page"
        :total-pages="paginated.totalPages"
        :change-page="changePage"
      />
    </div>

    <MoleculesBaseModal
      :hidden="modalOpen"
      :title="editingId ? 'Editar registro' : 'Nuevo registro'"
      :confirm-label="editingId ? 'Guardar cambios' : 'Crear'"
      :disabled="adminLoading"
      @cancel="modalOpen = false"
      @confirm="handleSaveModal"
    >
      <div class="space-y-4">
        <div
          v-if="paginated.resource === 'states' || paginated.resource === 'cities'"
        >
          <AtomsLabelAtom id="modalCountry" label="País" />
          <AtomsDynamicDropdown
            v-model="modalCountryId"
            :options="countryOptions"
            :has-more="hasMoreCountries"
            :loading-more="countriesLoading"
            :searchable="true"
            search-placeholder="Buscar país..."
            default-label="Selecciona un país"
            rounded-class="rounded-xl"
            @change="handleModalCountryChange"
            @load-more="catalogStore.loadMoreCountries()"
            @search="(q) => catalogStore.getCountries(q)"
          />
        </div>

        <div v-if="paginated.resource === 'cities'">
          <AtomsLabelAtom id="modalState" label="Estado" />
          <AtomsDynamicDropdown
            v-model="modalStateId"
            :options="stateOptions"
            :disabled="!modalCountryId"
            :has-more="hasMoreStates"
            :loading-more="statesLoading"
            :searchable="true"
            search-placeholder="Buscar estado..."
            default-label="Selecciona un estado"
            rounded-class="rounded-xl"
            @load-more="catalogStore.loadMoreStates()"
            @search="(q) => catalogStore.getStates(modalCountryId, q)"
          />
        </div>

        <div v-if="paginated.resource === 'careers'">
          <AtomsLabelAtom id="modalFaculty" label="Facultad" />
          <AtomsDynamicDropdown
            v-model="modalFacultyId"
            :options="facultyOptions"
            default-label="Selecciona una facultad"
            rounded-class="rounded-xl"
          />
        </div>

        <MoleculesInputField
          id="modalName"
          v-model="modalName"
          label="Nombre"
          required
          type="text"
          placeholder="Nombre del registro"
        />

        <MoleculesInputField
          v-if="paginated.resource === 'skills'"
          id="modalCategory"
          v-model="modalCategory"
          label="Categoría"
          required
          type="text"
          placeholder="language, framework, tool..."
        />
      </div>
    </MoleculesBaseModal>
  </div>
</template>

<script setup lang="ts">
import { Pencil, Plus } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["admin", "manager"],
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const catalogStore = useCatalogStore();
const {
  adminItems,
  paginated,
  adminLoading,
  countries,
  states,
  faculties,
  hasMoreCountries,
  hasMoreStates,
  countriesLoading,
  statesLoading,
} = storeToRefs(catalogStore);

const resourceTabs: { key: CatalogResource; label: string }[] = [
  { key: "countries", label: "Países" },
  { key: "states", label: "Estados" },
  { key: "cities", label: "Ciudades" },
  { key: "campuses", label: "Campus" },
  { key: "faculties", label: "Facultades" },
  { key: "careers", label: "Carreras" },
  { key: "positions", label: "Puestos" },
  { key: "languages", label: "Idiomas" },
  { key: "skills", label: "Habilidades" },
];

const validResources = resourceTabs.map((t) => t.key);

let searchTimer: ReturnType<typeof setTimeout>;

const modalOpen = ref(false);
const editingId = ref<number | null>(null);
const modalName = ref("");
const modalCategory = ref("");
const modalCountryId = ref(0);
const modalStateId = ref(0);
const modalFacultyId = ref(0);

const isPaginatedResource = computed(() =>
  ["countries", "states", "cities", "skills"].includes(paginated.value.resource),
);

const countryOptions = computed(() =>
  transformToDropdownOptions(countries.value, "Selecciona un país"),
);

const stateOptions = computed(() =>
  transformToDropdownOptions(states.value, "Selecciona un estado"),
);

const facultyOptions = computed(() =>
  transformToDropdownOptions(faculties.value, "Selecciona una facultad"),
);

const changePage = (newPage: number) => {
  if (adminLoading.value) return;
  if (newPage < 1) return;
  if (newPage > paginated.value.totalPages && newPage !== 1) return;

  paginated.value.page = newPage;
  catalogStore.getAdminCatalog();
};

const onSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    paginated.value.page = 1;
    catalogStore.getAdminCatalog();
  }, 500);
};

watch(
  () => ({
    resource: paginated.value.resource,
    search: paginated.value.search,
    countryId: paginated.value.countryId,
    stateId: paginated.value.stateId,
    facultyId: paginated.value.facultyId,
    category: paginated.value.category,
    page: paginated.value.page,
  }),
  (val) => {
    const query: Record<string, string | number> = {};
    if (val.resource && val.resource !== "countries") query.resource = val.resource;
    if (val.search) query.search = val.search;
    if (val.countryId) query.countryId = val.countryId;
    if (val.stateId) query.stateId = val.stateId;
    if (val.facultyId) query.facultyId = val.facultyId;
    if (val.category) query.category = val.category;
    if (val.page > 1) query.page = val.page;
    router.replace({ query });
  },
  { deep: true },
);

const selectResource = async (resource: CatalogResource) => {
  paginated.value.resource = resource;
  paginated.value.search = "";
  paginated.value.category = "";
  paginated.value.page = 1;
  if (resource === "states" || resource === "cities") {
    await catalogStore.getCountries();
  }
  if (resource === "careers") {
    await catalogStore.getFaculties();
  }
  await catalogStore.getAdminCatalog();
};

const handleFilterCountryChange = async () => {
  paginated.value.stateId = 0;
  paginated.value.page = 1;
  if (paginated.value.resource === "cities") {
    await catalogStore.getStates(paginated.value.countryId);
  }
  await catalogStore.getAdminCatalog();
};

const handleModalCountryChange = async () => {
  modalStateId.value = 0;
  if (paginated.value.resource === "cities") {
    await catalogStore.getStates(modalCountryId.value);
  }
};

const openCreateModal = () => {
  editingId.value = null;
  modalName.value = "";
  modalCategory.value = "";
  modalCountryId.value = paginated.value.countryId;
  modalStateId.value = paginated.value.stateId;
  modalFacultyId.value = paginated.value.facultyId;
  modalOpen.value = true;
};

const openEditModal = async (item: CatalogAdminItem) => {
  editingId.value = item.id;
  modalName.value = item.name;
  modalCategory.value = item.category;
  modalCountryId.value = item.countryId ?? paginated.value.countryId;
  modalStateId.value = item.stateId ?? paginated.value.stateId;
  modalFacultyId.value = item.facultyId ?? paginated.value.facultyId;
  if (paginated.value.resource === "cities" && modalCountryId.value) {
    await catalogStore.getStates(modalCountryId.value);
  }
  modalOpen.value = true;
};

const handleSaveModal = async () => {
  if (!modalName.value.trim()) {
    toast.error("El nombre es obligatorio.");
    return;
  }

  const resource = paginated.value.resource;
  const payload: Record<string, unknown> = { name: modalName.value.trim() };

  if (resource === "states") {
    if (!modalCountryId.value) {
      toast.error("Selecciona un país.");
      return;
    }
    payload.country_id = modalCountryId.value;
  }

  if (resource === "cities") {
    if (!modalStateId.value) {
      toast.error("Selecciona un estado.");
      return;
    }
    payload.state_id = modalStateId.value;
  }

  if (resource === "careers") {
    if (!modalFacultyId.value) {
      toast.error("Selecciona una facultad.");
      return;
    }
    payload.faculty_id = modalFacultyId.value;
  }

  if (resource === "skills") {
    if (!modalCategory.value.trim()) {
      toast.error("La categoría es obligatoria.");
      return;
    }
    payload.category = modalCategory.value.trim().toLowerCase();
  }

  const result = editingId.value
    ? await catalogStore.updateCatalogItem(resource, editingId.value, payload)
    : await catalogStore.createCatalogItem(resource, payload);

  if (result.isSuccess) {
    modalOpen.value = false;
    toast.success(result.getMessage || "Operación exitosa.");
    await catalogStore.getAdminCatalog();
  } else {
    toast.error(result.getError?.msg || "No se pudo guardar el registro.");
  }
};

const toggleStatus = async (item: CatalogAdminItem) => {
  const result = await catalogStore.updateCatalogItemStatus(
    paginated.value.resource,
    item.id,
    !item.active,
  );
  if (result.isSuccess) {
    toast.success(result.getMessage || "Estatus actualizado.");
    await catalogStore.getAdminCatalog();
  } else {
    toast.error(result.getError?.msg || "No se pudo cambiar el estatus.");
  }
};

onMounted(async () => {
  const qResource = route.query.resource as CatalogResource | undefined;
  paginated.value.resource =
    qResource && validResources.includes(qResource) ? qResource : "countries";
  paginated.value.search =
    typeof route.query.search === "string" ? route.query.search : "";
  paginated.value.countryId = route.query.countryId
    ? Number(route.query.countryId)
    : 0;
  paginated.value.stateId = route.query.stateId
    ? Number(route.query.stateId)
    : 0;
  paginated.value.facultyId = route.query.facultyId
    ? Number(route.query.facultyId)
    : 0;
  paginated.value.category =
    typeof route.query.category === "string" ? route.query.category : "";
  paginated.value.page = route.query.page ? Number(route.query.page) : 1;

  if (
    paginated.value.resource === "states" ||
    paginated.value.resource === "cities"
  ) {
    await catalogStore.getCountries();
    if (paginated.value.resource === "cities" && paginated.value.countryId) {
      await catalogStore.getStates(paginated.value.countryId);
    }
  }
  if (paginated.value.resource === "careers") {
    await catalogStore.getFaculties();
  }

  await catalogStore.getAdminCatalog();
});
</script>
