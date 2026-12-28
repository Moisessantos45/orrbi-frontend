<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="`Editar empresa: ${company?.commercialName || ''}`"
    confirm-label="Guardar cambios"
    width="760px"
    :disabled="subLoading || loadingDetail"
    @cancel="emit('close')"
    @confirm="handleSubmit"
  >
    <div v-if="loadingDetail" class="py-10 text-center text-xs text-ink-muted">
      Cargando datos de la empresa...
    </div>

    <div
      v-else
      class="max-h-[70vh] space-y-5 overflow-y-auto pr-1"
    >
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MoleculesInputField
          id="editCompCommercial"
          v-model="form.commercialName"
          label="Nombre comercial"
          required
          type="text"
        />

        <MoleculesInputField
          id="editCompLegal"
          v-model="form.legalName"
          label="Razón social"
          required
          type="text"
        />

        <MoleculesInputField
          id="editCompTax"
          v-model="form.taxId"
          label="RFC / Tax ID"
          required
          type="text"
        />

        <MoleculesInputField
          id="editCompPhone"
          v-model="form.phone"
          label="Teléfono"
          type="tel"
        />

        <MoleculesInputField
          id="editCompEmail"
          v-model="form.companyEmail"
          label="Correo de contacto"
          type="email"
        />

        <MoleculesInputField
          id="editCompWebsite"
          v-model="form.website"
          label="Sitio web"
          type="url"
        />

        <MoleculesInputField
          id="editCompSector"
          v-model="form.sector"
          label="Sector"
          type="text"
        />

        <MoleculesInputField
          id="editCompTypeOrg"
          v-model="form.typeOrganization"
          label="Tipo de organización"
          type="text"
        />

        <MoleculesInputField
          id="editCompLinkedin"
          v-model="form.linkedinUrl"
          label="LinkedIn de la empresa"
          type="url"
          class-name="sm:col-span-2"
        />

        <div>
          <AtomsLabelAtom id="editCompCountry" label="País" />
          <AtomsDynamicDropdown
            v-model="form.countryId"
            :options="countryOptions"
            :has-more="hasMoreCountries"
            :loading-more="countriesLoading"
            :searchable="true"
            search-placeholder="Buscar país..."
            default-label="Selecciona un país"
            rounded-class="rounded-xl"
            @change="handleCountryChange"
            @load-more="catalogStore.loadMoreCountries()"
            @search="(q) => catalogStore.getCountries(q)"
          />
        </div>

        <div>
          <AtomsLabelAtom id="editCompState" label="Estado" />
          <AtomsDynamicDropdown
            v-model="form.stateId"
            :options="stateOptions"
            :disabled="!form.countryId"
            :has-more="hasMoreStates"
            :loading-more="statesLoading"
            :searchable="true"
            search-placeholder="Buscar estado..."
            default-label="Selecciona un estado"
            rounded-class="rounded-xl"
            @change="handleStateChange"
            @load-more="catalogStore.loadMoreStates()"
            @search="(q) => catalogStore.getStates(form.countryId, q)"
          />
        </div>

        <div>
          <AtomsLabelAtom id="editCompCity" label="Ciudad" />
          <AtomsDynamicDropdown
            v-model="form.cityId"
            :options="cityOptions"
            :disabled="!form.stateId"
            :has-more="hasMoreCities"
            :loading-more="citiesLoading"
            :searchable="true"
            search-placeholder="Buscar ciudad..."
            default-label="Selecciona una ciudad"
            rounded-class="rounded-xl"
            @load-more="catalogStore.loadMoreCities()"
            @search="(q) => catalogStore.getCities(form.stateId, q)"
          />
        </div>

        <MoleculesInputField
          id="editCompStreet"
          v-model="form.street"
          label="Calle"
          type="text"
        />

        <MoleculesInputField
          id="editCompExtNum"
          v-model="form.externalNumber"
          label="Número exterior"
          type="text"
        />

        <div class="sm:col-span-2">
          <AtomsLabelAtom id="editCompDesc" label="Descripción" />
          <textarea
            id="editCompDesc"
            v-model="form.description"
            rows="2"
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>

        <div>
          <AtomsLabelAtom id="editCompMission" label="Misión" />
          <textarea
            id="editCompMission"
            v-model="form.mission"
            rows="2"
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>

        <div>
          <AtomsLabelAtom id="editCompVision" label="Visión" />
          <textarea
            id="editCompVision"
            v-model="form.vision"
            rows="2"
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>
      </div>

      <div class="space-y-3 border-t border-border pt-4">
        <p class="text-xs font-bold uppercase tracking-wider text-ink-muted">
          Responsable de vinculación / RRHH
        </p>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MoleculesInputField
            id="editRespFirst"
            v-model="form.responsibleFirstName"
            label="Nombre"
            type="text"
          />
          <MoleculesInputField
            id="editRespLast"
            v-model="form.responsibleLastName"
            label="Apellido"
            type="text"
          />
          <MoleculesInputField
            id="editRespPos"
            v-model="form.responsiblePosition"
            label="Puesto"
            type="text"
          />
          <MoleculesInputField
            id="editRespPhone"
            v-model="form.responsiblePhone"
            label="Teléfono"
            type="tel"
          />
          <MoleculesInputField
            id="editRespEmail"
            v-model="form.responsibleEmail"
            label="Correo"
            type="email"
          />
          <MoleculesInputField
            id="editRespLinkedin"
            v-model="form.responsibleLinkedin"
            label="LinkedIn"
            type="url"
          />
        </div>
      </div>
    </div>
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";

const props = defineProps<{
  open: boolean;
  loadingDetail: boolean;
  company: StaffCompanyDetail | null;
}>();

const emit = defineEmits<{
  close: [];
  saved: [];
}>();

const toast = useToast();
const staffStore = useStaffStore();
const catalogStore = useCatalogStore();

const { subLoading } = storeToRefs(staffStore);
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

const form = reactive<UpdateStaffCompanyPayload>(
  structuredClone(initialUpdateStaffCompanyState),
);

const countryOptions = computed(() =>
  transformToDropdownOptions(countries.value, "Selecciona un país"),
);

const stateOptions = computed(() =>
  transformToDropdownOptions(states.value, "Selecciona un estado"),
);

const cityOptions = computed(() =>
  transformToDropdownOptions(cities.value, "Selecciona una ciudad"),
);

const syncFromCompany = async (detail: StaffCompanyDetail | null) => {
  if (!detail) return;
  Object.assign(form, {
    commercialName: detail.commercialName,
    legalName: detail.legalName,
    taxId: detail.taxId,
    description: detail.description,
    phone: detail.phone,
    companyEmail: detail.email,
    website: detail.website,
    countryId: detail.countryId,
    stateId: detail.stateId,
    cityId: detail.cityId,
    street: detail.street,
    externalNumber: detail.externalNumber,
    sector: detail.sector,
    typeOrganization: detail.typeOrganization,
    mission: detail.mission,
    vision: detail.vision,
    linkedinUrl: detail.linkedinUrl,
    responsibleFirstName: detail.responsibleFirstName,
    responsibleLastName: detail.responsibleLastName,
    responsiblePhone: detail.responsiblePhone,
    responsibleEmail: detail.responsibleEmail,
    responsiblePosition: detail.responsiblePosition,
    responsibleLinkedin: detail.responsibleLinkedin,
  });

  await catalogStore.getCountries();
  if (detail.countryId) {
    await catalogStore.getStates(detail.countryId);
  }
  if (detail.stateId) {
    await catalogStore.getCities(detail.stateId);
  }
};

watch(
  () => [props.open, props.company] as const,
  ([isOpen, detail]) => {
    if (isOpen && detail) {
      syncFromCompany(detail);
    }
  },
);

const handleCountryChange = async () => {
  form.stateId = 0;
  form.cityId = 0;
  await catalogStore.getStates(form.countryId);
};

const handleStateChange = async () => {
  form.cityId = 0;
  await catalogStore.getCities(form.stateId);
};

const handleSubmit = async () => {
  if (!props.company?.id) return;
  if (!form.commercialName.trim() || !form.legalName.trim() || !form.taxId.trim()) {
    toast.error("Nombre comercial, razón social y RFC son obligatorios.");
    return;
  }

  const payload = JSON.parse(
    JSON.stringify(toRaw(form)),
  ) as UpdateStaffCompanyPayload;

  const res = await staffStore.updateCompany(props.company.id, payload);
  if (res.isSuccess) {
    toast.success(res.getMessage || "Empresa actualizada exitosamente.");
    emit("saved");
    emit("close");
  } else {
    toast.error(res.getError?.msg || "No se pudo actualizar la empresa.");
  }
};
</script>
