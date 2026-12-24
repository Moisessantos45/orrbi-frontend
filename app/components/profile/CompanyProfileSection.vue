<template>
  <div class="space-y-6">
    <div
      v-if="isFirstSetup"
      class="flex items-start gap-3 rounded-2xl border border-brand-accent/30 bg-accent-soft p-4"
    >
      <span
        class="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface text-brand-primary"
      >
        <Building2 class="size-4" :stroke-width="2" />
      </span>
      <div>
        <p class="text-xs font-semibold text-brand-primary">
          Completa el registro de tu empresa
        </p>
        <p class="mt-0.5 text-xs leading-relaxed text-ink-secondary">
          Tu empresa quedará en estatus pendiente de revisión por la universidad
          y tú quedarás asignado como propietario (owner).
        </p>
      </div>
    </div>

    <div
      v-if="!isFirstSetup"
      class="flex flex-col items-center rounded-2xl border border-border bg-canvas p-6 text-center"
    >
      <div class="relative">
        <div
          class="flex size-24 items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface text-ink-muted"
        >
          <Building2
            v-if="!profile.logoUrl"
            class="size-10 text-ink-muted"
            :stroke-width="1.5"
          />
          <img
            v-else
            :src="profile.logoUrl"
            alt="Logotipo"
            class="size-full object-cover"
          />
        </div>

        <label
          v-if="isOwner"
          class="ui-btn-primary absolute -bottom-1 -right-1 size-8 p-0"
          :class="{
            'pointer-events-none cursor-not-allowed opacity-50':
              subLoading || !hasProfileId,
          }"
          :title="
            !hasProfileId
              ? 'Completa el perfil de tu empresa para subir un logotipo'
              : 'Cambiar logotipo'
          "
        >
          <Camera class="size-3.5" :stroke-width="1.75" />
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="hidden"
            :disabled="subLoading || !hasProfileId"
            @change="handleLogoChange"
          />
        </label>
      </div>

      <h2 class="mt-4 text-base font-bold text-ink">
        {{ profile.commercialName || "Mi Empresa" }}
      </h2>
      <p class="mt-0.5 text-xs text-ink-muted">{{ profile.legalName }}</p>

      <div class="mt-3 flex flex-wrap items-center justify-center gap-2">
        <span
          class="rounded-full bg-accent-soft px-3 py-1 text-[11px] font-semibold capitalize text-brand-primary"
        >
          {{ profile.memberRole || "company" }}
        </span>
        <span
          v-if="profile.status.name"
          class="rounded-full border px-3 py-1 text-[11px] font-semibold capitalize"
          :class="statusBadgeClass"
        >
          {{ profile.status.name }}
        </span>
      </div>

      <p
        v-if="profile.reviewNotes"
        class="mt-3 max-w-lg rounded-xl border border-tag-yellow-border bg-tag-yellow-bg px-4 py-2.5 text-xs text-tag-yellow-fg"
      >
        Nota de revisión: {{ profile.reviewNotes }}
      </p>
    </div>

    <form
      v-if="!isFirstSetup && isOwner && isCorrectionsStatus"
      class="space-y-3 rounded-2xl border border-tag-yellow-border bg-tag-yellow-bg p-5"
      @submit.prevent="handleResubmit"
    >
      <p class="text-xs font-semibold text-tag-yellow-fg">
        Tu empresa requiere correcciones antes de ser aprobada
      </p>
      <MoleculesInputField
        id="resubmitComment"
        v-model="resubmitComment"
        label="Comentario de correcciones realizadas (opcional)"
        type="text"
        placeholder="Se actualizó el RFC y la dirección fiscal"
      />
      <div class="flex justify-end">
        <button
          type="submit"
          class="ui-btn-primary h-9 px-5 text-xs disabled:opacity-60"
          :disabled="subLoading"
        >
          {{ subLoading ? "Reenviando..." : "Reenviar a revisión" }}
        </button>
      </div>
    </form>

    <form
      class="space-y-6 rounded-2xl border border-border bg-canvas p-6"
      @submit.prevent="handleSave"
    >
      <div class="border-b border-border pb-3">
        <h2 class="text-sm font-semibold text-ink">Información de la empresa</h2>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MoleculesInputField
          id="commercialName"
          v-model="form.commercialName"
          label="Nombre comercial"
          required
          :disabled="!canEdit"
          type="text"
          placeholder="Tech Sinaloa"
        />

        <MoleculesInputField
          id="legalName"
          v-model="form.legalName"
          label="Razón social"
          required
          :disabled="!canEdit"
          type="text"
          placeholder="Tech Sinaloa S.A. de C.V."
        />

        <MoleculesInputField
          id="taxId"
          v-model="form.taxId"
          label="RFC / Tax ID"
          required
          :disabled="!canEdit"
          type="text"
          placeholder="TSI200101ABC"
        />

        <MoleculesInputField
          id="sector"
          v-model="form.sector"
          label="Sector"
          required
          :disabled="!canEdit"
          type="text"
          placeholder="Tecnología"
        />

        <MoleculesInputField
          id="typeOrganization"
          v-model="form.typeOrganization"
          label="Tipo de organización"
          required
          :disabled="!canEdit"
          type="text"
          placeholder="Privada"
        />

        <MoleculesInputField
          id="companyPhone"
          v-model="form.phone"
          label="Teléfono"
          required
          :disabled="!canEdit"
          type="tel"
          placeholder="6671112233"
        />

        <MoleculesInputField
          id="companyEmail"
          v-model="form.email"
          label="Correo de contacto"
          required
          :disabled="!canEdit"
          type="email"
          placeholder="contacto@empresa.mx"
        />

        <MoleculesInputField
          id="companyWebsite"
          v-model="form.website"
          label="Sitio web"
          :disabled="!canEdit"
          type="url"
          placeholder="https://empresa.mx"
        />

        <MoleculesInputField
          id="companyLinkedin"
          v-model="form.linkedinUrl"
          label="LinkedIn"
          :disabled="!canEdit"
          type="url"
          placeholder="https://linkedin.com/company/..."
        />

        <div>
          <AtomsLabelAtom id="companyCountry" label="País" />
          <AtomsDynamicDropdown
            v-model="form.countryId"
            :options="countryOptions"
            :disabled="!canEdit"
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
          <AtomsLabelAtom id="companyState" label="Estado" />
          <AtomsDynamicDropdown
            v-model="form.stateId"
            :options="stateOptions"
            :disabled="!canEdit || !form.countryId"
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
          <AtomsLabelAtom id="companyCity" label="Ciudad" />
          <AtomsDynamicDropdown
            v-model="form.cityId"
            :options="cityOptions"
            :disabled="!canEdit || !form.stateId"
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
          id="companyStreet"
          v-model="form.street"
          label="Calle"
          required
          :disabled="!canEdit"
          type="text"
          placeholder="Blvd. Pedro Infante"
        />

        <MoleculesInputField
          id="companyExtNum"
          v-model="form.externalNumber"
          label="Número exterior"
          required
          :disabled="!canEdit"
          type="text"
          placeholder="2500"
        />

        <div class="sm:col-span-2">
          <label
            for="companyDescription"
            class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
          >
            Descripción
          </label>
          <textarea
            id="companyDescription"
            v-model="form.description"
            rows="3"
            required
            :disabled="!canEdit"
            placeholder="Describe brevemente a tu empresa"
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>

        <MoleculesInputField
          id="companyMission"
          v-model="form.mission"
          label="Misión"
          :disabled="!canEdit"
          type="text"
          placeholder="Misión de la empresa"
        />

        <MoleculesInputField
          id="companyVision"
          v-model="form.vision"
          label="Visión"
          :disabled="!canEdit"
          type="text"
          placeholder="Visión de la empresa"
        />
      </div>

      <div class="border-b border-border pb-3 pt-2">
        <h3 class="text-sm font-semibold text-ink">Responsable de contacto</h3>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MoleculesInputField
          id="respFirstName"
          v-model="form.responsibleFirstName"
          label="Nombre del responsable"
          required
          :disabled="!canEdit"
          type="text"
          placeholder="Carlos"
        />

        <MoleculesInputField
          id="respLastName"
          v-model="form.responsibleLastName"
          label="Apellido del responsable"
          required
          :disabled="!canEdit"
          type="text"
          placeholder="Ruiz"
        />

        <MoleculesInputField
          id="respPhone"
          v-model="form.responsiblePhone"
          label="Teléfono del responsable"
          required
          :disabled="!canEdit"
          type="tel"
          placeholder="6679998877"
        />

        <MoleculesInputField
          id="respEmail"
          v-model="form.responsibleEmail"
          label="Correo del responsable"
          required
          :disabled="!canEdit"
          type="email"
          placeholder="rh@empresa.mx"
        />

        <MoleculesInputField
          id="respPosition"
          v-model="form.responsiblePosition"
          label="Cargo"
          required
          :disabled="!canEdit"
          type="text"
          placeholder="Gerente de RRHH"
        />

        <MoleculesInputField
          id="respLinkedin"
          v-model="form.responsibleLinkedin"
          label="LinkedIn del responsable"
          :disabled="!canEdit"
          type="url"
          placeholder="https://linkedin.com/in/..."
        />
      </div>

      <div v-if="canEdit" class="flex justify-end pt-2">
        <button
          type="submit"
          class="ui-btn-primary h-10 px-6 text-xs disabled:opacity-60"
          :disabled="loading"
        >
          {{
            loading
              ? "Guardando..."
              : isFirstSetup
                ? "Completar perfil de empresa"
                : "Guardar cambios"
          }}
        </button>
      </div>
    </form>

    <div
      v-if="!isFirstSetup"
      class="space-y-4 rounded-2xl border border-border bg-canvas p-6"
    >
      <div class="border-b border-border pb-3">
        <h2 class="text-sm font-semibold text-ink">Equipo de reclutadores</h2>
      </div>

      <form
        v-if="isOwner"
        class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end"
        @submit.prevent="handleAddMember"
      >
        <MoleculesInputField
          id="recruiterEmail"
          v-model="newMemberEmail"
          label="Correo del reclutador"
          required
          type="email"
          placeholder="reclutador@empresa.mx"
        />
        <MoleculesInputField
          id="recruiterPassword"
          v-model="newMemberPassword"
          label="Contraseña temporal"
          required
          type="password"
          placeholder="6 a 72 caracteres"
        />
        <button
          type="submit"
          class="ui-btn-primary h-11 px-4 text-xs disabled:opacity-60"
          :disabled="subLoading"
        >
          Agregar reclutador
        </button>
      </form>

      <div v-if="members.length === 0" class="text-xs text-ink-muted">
        No hay miembros registrados aún.
      </div>

      <div v-else class="divide-y divide-border rounded-xl border border-border bg-surface">
        <div
          v-for="member in members"
          :key="member.id"
          class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
        >
          <div>
            <p class="font-semibold text-ink">{{ member.email }}</p>
            <p class="text-[11px] capitalize text-ink-muted">
              {{ member.role }} · {{ member.active ? "Activo" : "Inactivo" }}
            </p>
          </div>
          <button
            v-if="isOwner && member.role !== 'owner'"
            type="button"
            class="ui-btn-secondary h-8 px-3 text-xs"
            :disabled="subLoading"
            @click="toggleMemberStatus(member)"
          >
            {{ member.active ? "Desactivar" : "Reactivar" }}
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="!isFirstSetup"
      class="space-y-4 rounded-2xl border border-border bg-canvas p-6"
    >
      <div class="border-b border-border pb-3">
        <h2 class="text-sm font-semibold text-ink">
          Historial de aprobaciones
        </h2>
      </div>

      <div v-if="approvalLogs.length === 0" class="text-xs text-ink-muted">
        Sin movimientos de revisión registrados aún.
      </div>

      <div v-else class="space-y-2.5">
        <div
          v-for="log in approvalLogs"
          :key="log.id"
          class="rounded-xl border border-border bg-surface p-4 text-xs"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-semibold capitalize text-brand-primary">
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
          :total="logsPagination.total"
          :page="logsPagination.page"
          :total-pages="logsPagination.totalPages"
          :change-page="changeApprovalLogsPage"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Building2, Camera } from "lucide-vue-next";
import { useToast } from "vue-toastification";

const toast = useToast();
const authStore = useAuthStore();
const companyStore = useCompanyStore();
const catalogStore = useCatalogStore();

const { authData } = storeToRefs(authStore);
const { profile, members, approvalLogs, logsPagination, loading, subLoading } =
  storeToRefs(companyStore);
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

const form = reactive<CompanyProfile>(structuredClone(initialCompanyProfileState));
const resubmitComment = ref("");
const newMemberEmail = ref("");
const newMemberPassword = ref("");

const hasProfileId = computed(() => profile.value.id !== undefined);

const countryOptions = computed(() =>
  transformToDropdownOptions(countries.value, "Selecciona un país"),
);

const stateOptions = computed(() =>
  transformToDropdownOptions(states.value, "Selecciona un estado"),
);

const cityOptions = computed(() =>
  transformToDropdownOptions(cities.value, "Selecciona una ciudad"),
);

const isFirstSetup = computed(
  () => authData.value.fullProfile === false || !hasProfileId.value,
);

const isOwner = computed(
  () => isFirstSetup.value || profile.value.memberRole === "owner",
);

const canEdit = computed(() => isOwner.value);

const isCorrectionsStatus = computed(
  () => profile.value.status.name.toLowerCase() === "correcciones",
);

const statusBadgeClass = computed(() => {
  const status = profile.value.status.name.toLowerCase();
  if (status === "aprobada") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  if (status === "correcciones" || status === "pendiente" || status === "en_revision") {
    return "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg";
  }
  return "border-tag-red-border bg-tag-red-bg text-tag-red-fg";
});

const syncForm = () => {
  Object.assign(form, JSON.parse(JSON.stringify(toRaw(profile.value))));
};

const handleCountryChange = async () => {
  form.stateId = 0;
  form.cityId = 0;
  await catalogStore.getStates(form.countryId);
};

const handleStateChange = async () => {
  form.cityId = 0;
  await catalogStore.getCities(form.stateId);
};

onMounted(async () => {
  await catalogStore.getCountries();
  if (authData.value.fullProfile) {
    const res = await companyStore.getProfile();
    if (res.isSuccess) {
      syncForm();
      if (form.countryId) await catalogStore.getStates(form.countryId);
      if (form.stateId) await catalogStore.getCities(form.stateId);
      await Promise.allSettled([
        companyStore.getMembers(),
        companyStore.getApprovalLogs(1, 10),
      ]);
    }
  }
});

const changeApprovalLogsPage = async (page: number) => {
  await companyStore.getApprovalLogs(page, 10);
};

const handleSave = async () => {
  if (!form.countryId || !form.stateId || !form.cityId) {
    toast.error("Selecciona país, estado y ciudad.");
    return;
  }

  const result = isFirstSetup.value
    ? await companyStore.completeProfile(form)
    : await companyStore.updateProfile(form);

  if (result.isSuccess) {
    syncForm();
    toast.success(
      isFirstSetup.value
        ? "Perfil de empresa completado exitosamente."
        : "Perfil de empresa actualizado exitosamente.",
    );
    await companyStore.getMembers();
  } else {
    toast.error(result.getError?.msg || "Error al guardar el perfil de empresa.");
  }
};

const handleLogoChange = async (event: Event) => {
  if (!hasProfileId.value) return;
  if (!(event.target instanceof HTMLInputElement)) return;
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    toast.error("La imagen no debe superar los 5 MB.");
    return;
  }

  const result = await companyStore.uploadLogo(file);
  if (result.isSuccess) {
    toast.success(result.getMessage || "Logotipo actualizado exitosamente.");
  } else {
    toast.error(result.getError?.msg || "Error al subir el logotipo.");
  }
};

const handleResubmit = async () => {
  const result = await companyStore.resubmit(resubmitComment.value);
  if (result.isSuccess) {
    resubmitComment.value = "";
    toast.success(result.getMessage || "Empresa reenviada a revisión.");
  } else {
    toast.error(result.getError?.msg || "No se pudo reenviar a revisión.");
  }
};

const handleAddMember = async () => {
  if (newMemberPassword.value.length < 6 || newMemberPassword.value.length > 72) {
    toast.error("La contraseña debe tener entre 6 y 72 caracteres.");
    return;
  }

  const result = await companyStore.addMember(
    newMemberEmail.value.trim(),
    newMemberPassword.value,
  );
  if (result.isSuccess) {
    newMemberEmail.value = "";
    newMemberPassword.value = "";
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
</script>
