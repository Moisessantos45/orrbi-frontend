<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Empresas y Aprobaciones
        </h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          Revisa solicitudes de empresas, consulta su historial y registra
          convenios directos.
        </p>
      </div>

      <button
        type="button"
        class="ui-btn-primary h-10 px-4 text-xs"
        @click="openCreateModal"
      >
        <Building2 class="size-4" :stroke-width="2" />
        Registrar empresa
      </button>
    </div>

    <div class="ui-workspace-card p-5 space-y-4">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
        <MoleculesInputField
          id="searchCompanies"
          v-model="paginated.search"
          label="Buscar empresa"
          type="text"
          placeholder="Nombre comercial, razón social o RFC..."
          @input="onSearchInput"
        />

        <div>
          <AtomsLabelAtom id="filterCompanyStatus" label="Filtrar por estatus" />
          <AtomsDynamicDropdown
            v-model="paginated.statusId"
            :options="statusFilterOptions"
            default-label="Todos los estatus"
            rounded-class="rounded-xl"
            @change="changePage(1)"
          />
        </div>
      </div>

      <MoleculesListSkeleton
        v-if="loading && companies.length === 0"
        variant="table"
        :count="5"
      />

      <div
        v-else-if="companies.length === 0"
        class="rounded-2xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
      >
        No se encontraron empresas con los filtros seleccionados.
      </div>

      <div v-else class="space-y-3">
        <div class="hidden min-h-104 max-h-[max(26rem,calc(100vh-17rem))] overflow-y-auto md:block">
          <table class="w-full text-left text-xs">
            <thead class="sticky top-0 z-10 bg-surface">
              <tr class="border-b border-border text-[11px] uppercase tracking-wider text-ink-muted">
                <th class="px-3 py-3 font-semibold">Empresa</th>
                <th class="px-3 py-3 font-semibold">RFC / Sector</th>
                <th class="px-3 py-3 font-semibold">Estatus</th>
                <th class="px-3 py-3 font-semibold">Registro</th>
                <th class="px-3 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="company in companies"
                :key="company.id"
                class="transition-colors hover:bg-canvas/70"
              >
                <td class="px-3 py-3">
                  <p class="font-semibold text-ink">
                    {{ company.commercialName }}
                  </p>
                  <p class="text-[11px] text-ink-muted">
                    {{ company.legalName }} · {{ company.email }}
                  </p>
                </td>
                <td class="px-3 py-3 text-ink-secondary">
                  <p class="font-mono text-[11px]">{{ company.taxId }}</p>
                  <p class="text-[11px] text-ink-muted">{{ company.sector }}</p>
                </td>
                <td class="px-3 py-3">
                  <span
                    class="inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                    :class="statusBadgeClass(company.statusName)"
                  >
                    {{ company.statusName }}
                  </span>
                </td>
                <td class="px-3 py-3 text-ink-muted">
                  {{ formatDateTime(company.createdAt) }}
                </td>
                <td class="px-3 py-3">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      class="ui-btn-secondary h-8 px-3 text-xs"
                      @click="openDetailModal(company)"
                    >
                      <Eye class="size-3.5" :stroke-width="1.8" />
                      Ver detalles
                    </button>
                    <button
                      type="button"
                      class="ui-btn-secondary h-8 px-3 text-xs"
                      @click="openEditModal(company)"
                    >
                      <Pencil class="size-3.5" :stroke-width="1.8" />
                      Editar
                    </button>
                    <button
                      type="button"
                      class="ui-btn-secondary h-8 px-3 text-xs"
                      @click="openLogsModal(company)"
                    >
                      <History class="size-3.5" :stroke-width="1.8" />
                      Historial
                    </button>
                    <button
                      type="button"
                      class="ui-btn-primary h-8 px-3 text-xs"
                      @click="openReviewModal(company)"
                    >
                      Revisar
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid min-h-88 max-h-[max(22rem,calc(100vh-17rem))] content-start grid-cols-1 gap-3 overflow-y-auto md:hidden">
          <div
            v-for="company in companies"
            :key="company.id"
            class="rounded-2xl border border-border bg-canvas p-4 space-y-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-ink">
                  {{ company.commercialName }}
                </p>
                <p class="truncate text-xs text-ink-muted">
                  {{ company.legalName }}
                </p>
              </div>
              <span
                class="shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                :class="statusBadgeClass(company.statusName)"
              >
                {{ company.statusName }}
              </span>
            </div>

            <div class="space-y-1 text-xs text-ink-secondary">
              <p class="truncate">{{ company.email }}</p>
              <p class="font-mono text-[11px] text-ink-muted">
                {{ company.taxId }} · {{ company.sector }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                class="ui-btn-secondary h-9 flex-1 text-xs"
                @click="openDetailModal(company)"
              >
                <Eye class="size-3.5" :stroke-width="1.8" />
                Detalles
              </button>
              <button
                type="button"
                class="ui-btn-secondary h-9 flex-1 text-xs"
                @click="openEditModal(company)"
              >
                <Pencil class="size-3.5" :stroke-width="1.8" />
                Editar
              </button>
              <button
                type="button"
                class="ui-btn-secondary h-9 flex-1 text-xs"
                @click="openLogsModal(company)"
              >
                <History class="size-3.5" :stroke-width="1.8" />
                Historial
              </button>
              <button
                type="button"
                class="ui-btn-primary h-9 flex-1 text-xs"
                @click="openReviewModal(company)"
              >
                Revisar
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

    <StaffCompanyDetailModal
      :open="detailModalOpen"
      :loading="detailLoading"
      :company="companyDetail"
      @close="detailModalOpen = false"
    />

    <StaffEditCompanyModal
      :open="editModalOpen"
      :loading-detail="detailLoading"
      :company="companyDetail"
      @close="editModalOpen = false"
      @saved="staffStore.getCompanies()"
    />

    <MoleculesBaseModal
      :hidden="reviewModalOpen"
      :title="`Revisar empresa: ${selectedCompany?.commercialName || ''}`"
      confirm-label="Guardar revisión"
      width="500px"
      :disabled="subLoading"
      @cancel="reviewModalOpen = false"
      @confirm="handleSubmitReview"
    >
      <div class="space-y-4">
        <div>
          <AtomsLabelAtom id="reviewStatus" label="Nuevo estatus" />
          <AtomsDynamicDropdown
            v-model="reviewStatus"
            :options="reviewStatusOptions"
            default-label="Selecciona estatus"
            rounded-class="rounded-xl"
          />
        </div>

        <div>
          <AtomsLabelAtom
            id="reviewComment"
            :label="
              isCommentRequired
                ? 'Comentario (obligatorio)'
                : 'Comentario (opcional)'
            "
          />
          <textarea
            id="reviewComment"
            v-model="reviewComment"
            rows="3"
            placeholder="Describe el motivo o las correcciones solicitadas..."
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>
      </div>
    </MoleculesBaseModal>

    <MoleculesBaseModal
      :hidden="logsModalOpen"
      :title="`Historial: ${selectedCompany?.commercialName || ''}`"
      :hide-footer="true"
      width="620px"
      @cancel="logsModalOpen = false"
    >
      <div v-if="subLoading" class="py-8 text-center text-xs text-ink-muted">
        Cargando historial...
      </div>

      <div
        v-else-if="companyApprovalLogs.length === 0"
        class="py-8 text-center text-xs text-ink-muted"
      >
        Sin movimientos registrados aún.
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="log in companyApprovalLogs"
          :key="log.id"
          class="rounded-xl border border-border bg-canvas p-4 text-xs"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-semibold text-brand-primary capitalize">
              {{ log.fromStatusName || "inicio" }} → {{ log.toStatusName }}
            </span>
            <span class="text-[11px] text-ink-muted">
              {{ formatDateTime(log.createdAt) }}
            </span>
          </div>
          <p v-if="log.comment" class="mt-1.5 text-ink-secondary">
            {{ log.comment }}
          </p>
          <p class="mt-1 text-[11px] text-ink-muted">
            Revisado por: {{ log.reviewedByName || log.reviewedByEmail || "Sistema" }}
          </p>
        </div>

        <MoleculesPageNavigator
          :total="approvalLogsPagination.total"
          :page="approvalLogsPagination.page"
          :total-pages="approvalLogsPagination.totalPages"
          :change-page="changeLogsPage"
        />
      </div>
    </MoleculesBaseModal>

    <MoleculesBaseModal
      :hidden="createModalOpen"
      title="Registrar empresa directamente (Aprobada)"
      confirm-label="Registrar empresa"
      width="760px"
      :disabled="subLoading"
      @cancel="createModalOpen = false"
      @confirm="handleRegisterCompany"
    >
      <div class="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MoleculesInputField
          id="directEmail"
          v-model="createForm.email"
          label="Correo de acceso (owner)"
          required
          type="email"
          placeholder="empresa@dominio.mx"
        />

        <MoleculesInputField
          id="directPassword"
          v-model="createForm.password"
          label="Contraseña temporal"
          required
          type="password"
          placeholder="6 a 72 caracteres"
        />

        <MoleculesInputField
          id="directCommercial"
          v-model="createForm.commercialName"
          label="Nombre comercial"
          required
          type="text"
          placeholder="Empresa Demo"
        />

        <MoleculesInputField
          id="directLegal"
          v-model="createForm.legalName"
          label="Razón social"
          required
          type="text"
          placeholder="Empresa Demo S.A. de C.V."
        />

        <MoleculesInputField
          id="directTax"
          v-model="createForm.taxId"
          label="RFC / Tax ID"
          required
          type="text"
          placeholder="EDM200101XYZ"
        />

        <MoleculesInputField
          id="directPhone"
          v-model="createForm.phone"
          label="Teléfono"
          required
          type="tel"
          placeholder="6671234567"
        />

        <MoleculesInputField
          id="directCompanyEmail"
          v-model="createForm.companyEmail"
          label="Correo de contacto"
          required
          type="email"
          placeholder="contacto@dominio.mx"
        />

        <MoleculesInputField
          id="directWebsite"
          v-model="createForm.website"
          label="Sitio web"
          type="url"
          placeholder="https://dominio.mx"
        />

        <MoleculesInputField
          id="directSector"
          v-model="createForm.sector"
          label="Sector"
          required
          type="text"
          placeholder="Tecnología"
        />

        <MoleculesInputField
          id="directTypeOrg"
          v-model="createForm.typeOrganization"
          label="Tipo de organización"
          required
          type="text"
          placeholder="Privada"
        />

        <div>
          <AtomsLabelAtom id="directCountry" label="País" />
          <AtomsDynamicDropdown
            v-model="createForm.countryId"
            :options="countryOptions"
            :has-more="hasMoreCountries"
            :loading-more="countriesLoading"
            :searchable="true"
            search-placeholder="Buscar país..."
            default-label="Selecciona un país"
            rounded-class="rounded-xl"
            @change="handleCreateCountryChange"
            @load-more="catalogStore.loadMoreCountries()"
            @search="(q) => catalogStore.getCountries(q)"
          />
        </div>

        <div>
          <AtomsLabelAtom id="directState" label="Estado" />
          <AtomsDynamicDropdown
            v-model="createForm.stateId"
            :options="stateOptions"
            :disabled="!createForm.countryId"
            :has-more="hasMoreStates"
            :loading-more="statesLoading"
            :searchable="true"
            search-placeholder="Buscar estado..."
            default-label="Selecciona un estado"
            rounded-class="rounded-xl"
            @change="handleCreateStateChange"
            @load-more="catalogStore.loadMoreStates()"
            @search="(q) => catalogStore.getStates(createForm.countryId, q)"
          />
        </div>

        <div>
          <AtomsLabelAtom id="directCity" label="Ciudad" />
          <AtomsDynamicDropdown
            v-model="createForm.cityId"
            :options="cityOptions"
            :disabled="!createForm.stateId"
            :has-more="hasMoreCities"
            :loading-more="citiesLoading"
            :searchable="true"
            search-placeholder="Buscar ciudad..."
            default-label="Selecciona una ciudad"
            rounded-class="rounded-xl"
            @load-more="catalogStore.loadMoreCities()"
            @search="(q) => catalogStore.getCities(createForm.stateId, q)"
          />
        </div>

        <MoleculesInputField
          id="directStreet"
          v-model="createForm.street"
          label="Calle"
          required
          type="text"
          placeholder="Blvd. Universidad"
        />

        <MoleculesInputField
          id="directExtNum"
          v-model="createForm.externalNumber"
          label="Número exterior"
          required
          type="text"
          placeholder="10"
        />

        <MoleculesInputField
          id="directComment"
          v-model="createForm.approvalComment"
          label="Comentario de aprobación"
          type="text"
          placeholder="Alta directa por convenio universitario"
        />

        <div class="sm:col-span-2">
          <AtomsLabelAtom id="directDesc" label="Descripción" />
          <textarea
            id="directDesc"
            v-model="createForm.description"
            rows="2"
            placeholder="Descripción de la empresa"
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>

        <MoleculesInputField
          id="directLinkedin"
          v-model="createForm.linkedinUrl"
          label="LinkedIn de la empresa (opcional)"
          type="url"
          placeholder="https://linkedin.com/company/..."
          class-name="sm:col-span-2"
        />

        <div>
          <AtomsLabelAtom id="directMission" label="Misión (opcional)" />
          <textarea
            id="directMission"
            v-model="createForm.mission"
            rows="2"
            placeholder="Misión de la empresa"
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>

        <div>
          <AtomsLabelAtom id="directVision" label="Visión (opcional)" />
          <textarea
            id="directVision"
            v-model="createForm.vision"
            rows="2"
            placeholder="Visión de la empresa"
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>
        </div>

        <div class="space-y-3 border-t border-border pt-4">
          <p class="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Responsable de vinculación / RRHH (opcional)
          </p>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MoleculesInputField
              id="directRespFirst"
              v-model="createForm.responsibleFirstName"
              label="Nombre"
              type="text"
              placeholder="Carlos"
            />
            <MoleculesInputField
              id="directRespLast"
              v-model="createForm.responsibleLastName"
              label="Apellido"
              type="text"
              placeholder="Ruiz"
            />
            <MoleculesInputField
              id="directRespPos"
              v-model="createForm.responsiblePosition"
              label="Puesto"
              type="text"
              placeholder="Gerente de RRHH"
            />
            <MoleculesInputField
              id="directRespPhone"
              v-model="createForm.responsiblePhone"
              label="Teléfono"
              type="tel"
              placeholder="6679998877"
            />
            <MoleculesInputField
              id="directRespEmail"
              v-model="createForm.responsibleEmail"
              label="Correo"
              type="email"
              placeholder="rh@dominio.mx"
            />
            <MoleculesInputField
              id="directRespLinkedin"
              v-model="createForm.responsibleLinkedin"
              label="LinkedIn"
              type="url"
              placeholder="https://linkedin.com/in/..."
            />
          </div>
        </div>
      </div>
    </MoleculesBaseModal>
  </div>
</template>

<script setup lang="ts">
import { Building2, Eye, History, Pencil } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["admin", "manager", "coordinator"],
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const staffStore = useStaffStore();
const catalogStore = useCatalogStore();

const {
  companies,
  companyDetail,
  paginated,
  companyApprovalLogs,
  approvalLogsPagination,
  loading,
  subLoading,
  detailLoading,
} = storeToRefs(staffStore);
const {
  countries,
  states,
  cities,
  hasMoreCountries,
  hasMoreStates,
  hasMoreCities,
  countriesLoading,
  statesLoading,
  citiesLoading,
} = storeToRefs(catalogStore);

let searchTimer: ReturnType<typeof setTimeout>;

const selectedCompany = ref<StaffCompanyListItem | null>(null);
const reviewModalOpen = ref(false);
const reviewStatus = ref("en_revision");
const reviewComment = ref("");

const detailModalOpen = ref(false);
const editModalOpen = ref(false);
const logsModalOpen = ref(false);
const createModalOpen = ref(false);
const createForm = reactive<RegisterStaffCompanyPayload>(
  structuredClone(initialRegisterStaffCompanyState),
);

const statusFilterOptions: DropdownOption[] = [
  { id: 0, label: "Todos los estatus" },
  { id: 1, label: "Pendiente" },
  { id: 2, label: "En revisión" },
  { id: 3, label: "Correcciones" },
  { id: 4, label: "Aprobada" },
  { id: 5, label: "Rechazada" },
  { id: 6, label: "Suspendida" },
];

const reviewStatusOptions: DropdownOption[] = [
  { id: "en_revision", label: "En revisión" },
  { id: "correcciones", label: "Solicitar correcciones" },
  { id: "aprobada", label: "Aprobada" },
  { id: "rechazada", label: "Rechazada" },
  { id: "suspendida", label: "Suspendida" },
];

const countryOptions = computed(() =>
  transformToDropdownOptions(countries.value, "Selecciona un país"),
);

const stateOptions = computed(() =>
  transformToDropdownOptions(states.value, "Selecciona un estado"),
);

const cityOptions = computed(() =>
  transformToDropdownOptions(cities.value, "Selecciona una ciudad"),
);

const isCommentRequired = computed(() =>
  ["correcciones", "rechazada", "suspendida"].includes(reviewStatus.value),
);

const statusBadgeClass = (statusName: string) => {
  const s = statusName.toLowerCase();
  if (s === "aprobada") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  if (s === "pendiente" || s === "en_revision" || s === "correcciones") {
    return "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg";
  }
  return "border-tag-red-border bg-tag-red-bg text-tag-red-fg";
};

const changePage = (newPage: number) => {
  if (loading.value) return;
  if (newPage < 1) return;
  if (newPage > paginated.value.totalPages && newPage !== 1) return;

  paginated.value.page = newPage;
  staffStore.getCompanies();
};

const onSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    paginated.value.page = 1;
    staffStore.getCompanies();
  }, 500);
};

watch(
  () => ({
    search: paginated.value.search,
    statusId: paginated.value.statusId,
    page: paginated.value.page,
  }),
  (val) => {
    const query: Record<string, string | number> = {};
    if (val.search) query.search = val.search;
    if (val.statusId) query.statusId = val.statusId;
    if (val.page > 1) query.page = val.page;
    router.replace({ query });
  },
  { deep: true },
);

const openReviewModal = (company: StaffCompanyListItem) => {
  selectedCompany.value = company;
  reviewStatus.value = "en_revision";
  reviewComment.value = "";
  reviewModalOpen.value = true;
};

const handleSubmitReview = async () => {
  if (!selectedCompany.value) return;

  if (isCommentRequired.value && !reviewComment.value.trim()) {
    toast.error(
      "El comentario es obligatorio para correcciones, rechazada o suspendida.",
    );
    return;
  }

  const result = await staffStore.reviewCompany(
    selectedCompany.value.id,
    reviewStatus.value,
    reviewComment.value,
  );

  if (result.isSuccess) {
    reviewModalOpen.value = false;
    toast.success(result.getMessage || "Revisión registrada exitosamente.");
    await staffStore.getCompanies();
  } else {
    toast.error(result.getError?.msg || "No se pudo registrar la revisión.");
  }
};

const openDetailModal = async (company: StaffCompanyListItem) => {
  selectedCompany.value = company;
  detailModalOpen.value = true;
  const result = await staffStore.getCompanyById(company.id);
  if (!result.isSuccess) {
    toast.error(
      result.getError?.msg || "No se pudo cargar el detalle de la empresa.",
    );
  }
};

const openEditModal = async (company: StaffCompanyListItem) => {
  selectedCompany.value = company;
  editModalOpen.value = true;
  const result = await staffStore.getCompanyById(company.id);
  if (!result.isSuccess) {
    toast.error(
      result.getError?.msg || "No se pudo cargar la información de la empresa.",
    );
  }
};

const openLogsModal = async (company: StaffCompanyListItem) => {
  selectedCompany.value = company;
  logsModalOpen.value = true;
  await staffStore.getCompanyApprovalLogs(company.id, 1, 10);
};

const changeLogsPage = async (page: number) => {
  if (!selectedCompany.value) return;
  await staffStore.getCompanyApprovalLogs(selectedCompany.value.id, page, 10);
};

const openCreateModal = async () => {
  Object.assign(createForm, structuredClone(initialRegisterStaffCompanyState));
  await catalogStore.getCountries();
  createModalOpen.value = true;
};

const handleCreateCountryChange = async () => {
  createForm.stateId = 0;
  createForm.cityId = 0;
  await catalogStore.getStates(createForm.countryId);
};

const handleCreateStateChange = async () => {
  createForm.cityId = 0;
  await catalogStore.getCities(createForm.stateId);
};

const handleRegisterCompany = async () => {
  if (
    !createForm.email.trim() ||
    !createForm.commercialName.trim() ||
    !createForm.legalName.trim() ||
    !createForm.taxId.trim()
  ) {
    toast.error("Completa los datos obligatorios de la empresa.");
    return;
  }

  if (createForm.password.length < 6 || createForm.password.length > 72) {
    toast.error("La contraseña debe tener entre 6 y 72 caracteres.");
    return;
  }

  if (!createForm.countryId || !createForm.stateId || !createForm.cityId) {
    toast.error("Selecciona país, estado y ciudad.");
    return;
  }

  const payload = JSON.parse(
    JSON.stringify(toRaw(createForm)),
  ) as RegisterStaffCompanyPayload;

  const result = await staffStore.registerCompany(payload);
  if (result.isSuccess) {
    createModalOpen.value = false;
    toast.success(result.getMessage || "Empresa registrada exitosamente.");
    paginated.value.page = 1;
    await staffStore.getCompanies();
  } else {
    toast.error(result.getError?.msg || "No se pudo registrar la empresa.");
  }
};

onMounted(() => {
  paginated.value.search =
    typeof route.query.search === "string" ? route.query.search : "";
  paginated.value.statusId = route.query.statusId
    ? Number(route.query.statusId)
    : 0;
  paginated.value.page = route.query.page ? Number(route.query.page) : 1;
  staffStore.getCompanies();
});
</script>
