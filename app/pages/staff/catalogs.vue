<template>
  <div class="space-y-6">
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
          activeResource === tab.key
            ? 'bg-brand-primary text-white shadow-ui-xs'
            : 'border border-border bg-surface text-ink-secondary hover:border-brand-accent hover:text-brand-primary'
        "
        @click="selectResource(tab.key)"
      >
        {{ tab.label }}
      </button>
    </div>

    <div class="ui-workspace-card p-5 space-y-4">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-4 md:items-end">
        <div v-if="activeResource === 'states' || activeResource === 'cities'">
          <AtomsLabelAtom id="filterCountry" label="País" />
          <AtomsDynamicDropdown
            v-model="filterCountryId"
            :options="countryOptions"
            default-label="Todos los países"
            rounded-class="rounded-xl"
            @change="handleFilterCountryChange"
          />
        </div>

        <div v-if="activeResource === 'cities'">
          <AtomsLabelAtom id="filterState" label="Estado" />
          <AtomsDynamicDropdown
            v-model="filterStateId"
            :options="stateOptions"
            :disabled="!filterCountryId"
            default-label="Todos los estados"
            rounded-class="rounded-xl"
            @change="loadItems"
          />
        </div>

        <div v-if="activeResource === 'careers'">
          <AtomsLabelAtom id="filterFaculty" label="Facultad" />
          <AtomsDynamicDropdown
            v-model="filterFacultyId"
            :options="facultyOptions"
            default-label="Todas las facultades"
            rounded-class="rounded-xl"
            @change="loadItems"
          />
        </div>

        <MoleculesInputField
          v-if="activeResource === 'skills'"
          id="filterCategory"
          v-model="filterCategory"
          label="Categoría (opcional)"
          type="text"
          placeholder="language, framework..."
          @change="loadItems"
        />

        <MoleculesInputField
          id="searchCatalog"
          v-model="searchText"
          label="Buscar"
          type="text"
          placeholder="Filtrar por nombre..."
        />

        <label
          for="includeInactive"
          class="flex h-10 cursor-pointer items-center gap-2 px-1 text-xs font-medium text-ink-secondary"
        >
          <input
            id="includeInactive"
            v-model="includeInactive"
            type="checkbox"
            class="size-4 cursor-pointer rounded border-border accent-brand-primary"
            @change="loadItems"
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
        v-else-if="filteredItems.length === 0"
        class="rounded-2xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
      >
        No se encontraron registros para este catálogo.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="border-b border-border text-[11px] uppercase tracking-wider text-ink-muted">
              <th class="px-3 py-3 font-semibold">ID</th>
              <th class="px-3 py-3 font-semibold">Nombre</th>
              <th
                v-if="activeResource === 'skills'"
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
              v-for="item in filteredItems"
              :key="item.id"
              class="transition-colors hover:bg-canvas/70"
            >
              <td class="px-3 py-3 font-mono text-ink-muted">#{{ item.id }}</td>
              <td class="px-3 py-3 font-semibold text-ink">{{ item.name }}</td>
              <td
                v-if="activeResource === 'skills'"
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
        <div v-if="activeResource === 'states' || activeResource === 'cities'">
          <AtomsLabelAtom id="modalCountry" label="País" />
          <AtomsDynamicDropdown
            v-model="modalCountryId"
            :options="countryOptions"
            default-label="Selecciona un país"
            rounded-class="rounded-xl"
            @change="handleModalCountryChange"
          />
        </div>

        <div v-if="activeResource === 'cities'">
          <AtomsLabelAtom id="modalState" label="Estado" />
          <AtomsDynamicDropdown
            v-model="modalStateId"
            :options="stateOptions"
            :disabled="!modalCountryId"
            default-label="Selecciona un estado"
            rounded-class="rounded-xl"
          />
        </div>

        <div v-if="activeResource === 'careers'">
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
          v-if="activeResource === 'skills'"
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

const toast = useToast();
const catalogStore = useCatalogStore();
const { adminItems, adminLoading, countries, states, faculties } =
  storeToRefs(catalogStore);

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

const activeResource = ref<CatalogResource>("countries");
const includeInactive = ref(true);
const searchText = ref("");
const filterCountryId = ref(0);
const filterStateId = ref(0);
const filterFacultyId = ref(0);
const filterCategory = ref("");

const modalOpen = ref(false);
const editingId = ref<number | null>(null);
const modalName = ref("");
const modalCategory = ref("");
const modalCountryId = ref(0);
const modalStateId = ref(0);
const modalFacultyId = ref(0);

const countryOptions = computed(() =>
  transformToDropdownOptions(countries.value, "Selecciona un país"),
);

const stateOptions = computed(() =>
  transformToDropdownOptions(states.value, "Selecciona un estado"),
);

const facultyOptions = computed(() =>
  transformToDropdownOptions(faculties.value, "Selecciona una facultad"),
);

const filteredItems = computed(() => {
  const q = searchText.value.trim().toLowerCase();
  if (!q) return adminItems.value;
  return adminItems.value.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q),
  );
});

const loadItems = async () => {
  await catalogStore.getAdminCatalog(activeResource.value, {
    includeInactive: includeInactive.value,
    countryId:
      activeResource.value === "states" && filterCountryId.value
        ? filterCountryId.value
        : undefined,
    stateId:
      activeResource.value === "cities" && filterStateId.value
        ? filterStateId.value
        : undefined,
    facultyId:
      activeResource.value === "careers" && filterFacultyId.value
        ? filterFacultyId.value
        : undefined,
    category:
      activeResource.value === "skills" ? filterCategory.value : undefined,
  });
};

const selectResource = async (resource: CatalogResource) => {
  activeResource.value = resource;
  searchText.value = "";
  if (resource === "states" || resource === "cities") {
    await catalogStore.getCountries();
  }
  if (resource === "careers") {
    await catalogStore.getFaculties();
  }
  await loadItems();
};

const handleFilterCountryChange = async () => {
  filterStateId.value = 0;
  if (activeResource.value === "cities") {
    await catalogStore.getStates(filterCountryId.value);
  }
  await loadItems();
};

const handleModalCountryChange = async () => {
  modalStateId.value = 0;
  if (activeResource.value === "cities") {
    await catalogStore.getStates(modalCountryId.value);
  }
};

const openCreateModal = () => {
  editingId.value = null;
  modalName.value = "";
  modalCategory.value = "";
  modalCountryId.value = filterCountryId.value;
  modalStateId.value = filterStateId.value;
  modalFacultyId.value = filterFacultyId.value;
  modalOpen.value = true;
};

const openEditModal = async (item: CatalogAdminItem) => {
  editingId.value = item.id;
  modalName.value = item.name;
  modalCategory.value = item.category;
  modalCountryId.value = item.countryId ?? filterCountryId.value;
  modalStateId.value = item.stateId ?? filterStateId.value;
  modalFacultyId.value = item.facultyId ?? filterFacultyId.value;
  if (activeResource.value === "cities" && modalCountryId.value) {
    await catalogStore.getStates(modalCountryId.value);
  }
  modalOpen.value = true;
};

const handleSaveModal = async () => {
  if (!modalName.value.trim()) {
    toast.error("El nombre es obligatorio.");
    return;
  }

  const payload: Record<string, unknown> = { name: modalName.value.trim() };

  if (activeResource.value === "states") {
    if (!modalCountryId.value) {
      toast.error("Selecciona un país.");
      return;
    }
    payload.country_id = modalCountryId.value;
  }

  if (activeResource.value === "cities") {
    if (!modalStateId.value) {
      toast.error("Selecciona un estado.");
      return;
    }
    payload.state_id = modalStateId.value;
  }

  if (activeResource.value === "careers") {
    if (!modalFacultyId.value) {
      toast.error("Selecciona una facultad.");
      return;
    }
    payload.faculty_id = modalFacultyId.value;
  }

  if (activeResource.value === "skills") {
    if (!modalCategory.value.trim()) {
      toast.error("La categoría es obligatoria.");
      return;
    }
    payload.category = modalCategory.value.trim().toLowerCase();
  }

  const result = editingId.value
    ? await catalogStore.updateCatalogItem(
        activeResource.value,
        editingId.value,
        payload,
      )
    : await catalogStore.createCatalogItem(activeResource.value, payload);

  if (result.isSuccess) {
    modalOpen.value = false;
    toast.success(result.getMessage || "Operación exitosa.");
    await loadItems();
  } else {
    toast.error(result.getError?.msg || "No se pudo guardar el registro.");
  }
};

const toggleStatus = async (item: CatalogAdminItem) => {
  const result = await catalogStore.updateCatalogItemStatus(
    activeResource.value,
    item.id,
    !item.active,
  );
  if (result.isSuccess) {
    toast.success(result.getMessage || "Estatus actualizado.");
    await loadItems();
  } else {
    toast.error(result.getError?.msg || "No se pudo cambiar el estatus.");
  }
};

onMounted(() => {
  loadItems();
});
</script>
