<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="company?.commercialName || 'Detalle de empresa'"
    :hide-footer="true"
    width="760px"
    @cancel="emit('close')"
  >
    <div v-if="loading" class="py-10 text-center text-xs text-ink-muted">
      Cargando ficha completa de la empresa...
    </div>

    <div
      v-else-if="!company"
      class="rounded-xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
    >
      No se pudo cargar la información de la empresa.
    </div>

    <div v-else class="max-h-[72vh] space-y-5 overflow-y-auto pr-1 text-xs">
      <div class="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border bg-canvas p-4">
        <div class="flex items-center gap-3.5 min-w-0">
          <div class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface">
            <img
              v-if="company.logoUrl"
              :src="company.logoUrl"
              :alt="company.commercialName"
              class="size-full object-cover"
            />
            <Building2
              v-else
              class="size-6 text-brand-primary"
              :stroke-width="1.8"
            />
          </div>

          <div class="min-w-0">
            <h3 class="truncate text-base font-bold text-ink">
              {{ company.commercialName }}
            </h3>
            <p class="truncate text-xs text-ink-secondary">
              {{ company.legalName }}
            </p>
            <p class="mt-0.5 font-mono text-[11px] text-ink-muted">
              RFC: {{ company.taxId || "Sin registro" }}
            </p>
          </div>
        </div>

        <span
          class="shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold capitalize"
          :class="statusBadgeClass(company.status.name)"
        >
          {{ company.status.name || "pendiente" }}
        </span>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="rounded-2xl border border-border bg-surface p-4 space-y-2.5">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Información general
          </p>
          <div class="space-y-1.5 text-ink-secondary">
            <p>
              <span class="font-semibold text-ink">Sector:</span>
              {{ company.sector || "—" }}
            </p>
            <p>
              <span class="font-semibold text-ink">Tipo de organización:</span>
              {{ company.typeOrganization || "—" }}
            </p>
            <p>
              <span class="font-semibold text-ink">Cuenta propietaria:</span>
              {{ company.createdByEmail || "—" }}
            </p>
            <p>
              <span class="font-semibold text-ink">Fecha de registro:</span>
              {{ company.createdAt ? formatDateTime(company.createdAt) : "—" }}
            </p>
          </div>
        </div>

        <div class="rounded-2xl border border-border bg-surface p-4 space-y-2.5">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Contacto y enlaces
          </p>
          <div class="space-y-1.5 text-ink-secondary">
            <p class="truncate">
              <span class="font-semibold text-ink">Correo:</span>
              {{ company.email || "—" }}
            </p>
            <p>
              <span class="font-semibold text-ink">Teléfono:</span>
              {{ company.phone || "—" }}
            </p>
            <p class="truncate">
              <span class="font-semibold text-ink">Sitio web:</span>
              <a
                v-if="company.website"
                :href="company.website"
                target="_blank"
                rel="noopener noreferrer"
                class="text-brand-primary underline-offset-2 hover:underline"
              >
                {{ company.website }}
              </a>
              <span v-else>—</span>
            </p>
            <p class="truncate">
              <span class="font-semibold text-ink">LinkedIn:</span>
              <a
                v-if="company.linkedinUrl"
                :href="company.linkedinUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="text-brand-primary underline-offset-2 hover:underline"
              >
                {{ company.linkedinUrl }}
              </a>
              <span v-else>—</span>
            </p>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-border bg-surface p-4 space-y-2.5">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Ubicación
        </p>
        <div class="grid grid-cols-1 gap-2 text-ink-secondary sm:grid-cols-2">
          <p>
            <span class="font-semibold text-ink">Dirección:</span>
            {{ fullStreetAddress || "—" }}
          </p>
          <p>
            <span class="font-semibold text-ink">Ciudad / Estado / País:</span>
            {{ fullLocation || "—" }}
          </p>
        </div>
      </div>

      <div
        v-if="company.description || company.mission || company.vision"
        class="rounded-2xl border border-border bg-surface p-4 space-y-3"
      >
        <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Perfil institucional
        </p>
        <div v-if="company.description" class="space-y-1">
          <p class="font-semibold text-ink">Descripción</p>
          <p class="whitespace-pre-line leading-relaxed text-ink-secondary">
            {{ company.description }}
          </p>
        </div>
        <div v-if="company.mission" class="space-y-1">
          <p class="font-semibold text-ink">Misión</p>
          <p class="whitespace-pre-line leading-relaxed text-ink-secondary">
            {{ company.mission }}
          </p>
        </div>
        <div v-if="company.vision" class="space-y-1">
          <p class="font-semibold text-ink">Visión</p>
          <p class="whitespace-pre-line leading-relaxed text-ink-secondary">
            {{ company.vision }}
          </p>
        </div>
      </div>

      <div class="rounded-2xl border border-border bg-surface p-4 space-y-2.5">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Responsable de vinculación / RRHH
        </p>
        <div class="grid grid-cols-1 gap-2 text-ink-secondary sm:grid-cols-2">
          <p>
            <span class="font-semibold text-ink">Nombre:</span>
            {{ responsibleFullName || "—" }}
          </p>
          <p>
            <span class="font-semibold text-ink">Puesto:</span>
            {{ company.responsiblePosition || "—" }}
          </p>
          <p class="truncate">
            <span class="font-semibold text-ink">Correo:</span>
            {{ company.responsibleEmail || "—" }}
          </p>
          <p>
            <span class="font-semibold text-ink">Teléfono:</span>
            {{ company.responsiblePhone || "—" }}
          </p>
          <p v-if="company.responsibleLinkedin" class="truncate sm:col-span-2">
            <span class="font-semibold text-ink">LinkedIn:</span>
            <a
              :href="company.responsibleLinkedin"
              target="_blank"
              rel="noopener noreferrer"
              class="text-brand-primary underline-offset-2 hover:underline"
            >
              {{ company.responsibleLinkedin }}
            </a>
          </p>
        </div>
      </div>

      <div
        v-if="company.reviewedAt || company.reviewedByName || company.reviewNotes"
        class="rounded-2xl border border-border bg-canvas p-4 space-y-1.5"
      >
        <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Última revisión
        </p>
        <p class="text-ink-secondary">
          <span class="font-semibold text-ink">Revisado por:</span>
          {{ company.reviewedByName || "Sistema" }}
          <span v-if="company.reviewedAt" class="text-ink-muted">
            · {{ formatDateTime(company.reviewedAt) }}
          </span>
        </p>
        <p v-if="company.reviewNotes" class="whitespace-pre-line text-ink-secondary">
          <span class="font-semibold text-ink">Notas:</span>
          {{ company.reviewNotes }}
        </p>
      </div>

      <CompanyTransparencyCard
        v-if="company.id"
        :loading="transparencyLoading"
        :transparency="companyTransparency"
      />

      <div
        v-if="company.createdById && canManageOwner"
        class="rounded-2xl border border-border bg-surface p-4 space-y-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Gestión de cuenta propietaria
            </p>
            <p class="mt-0.5 text-xs text-ink-secondary">
              {{ company.createdByEmail || `Auth #${company.createdById}` }}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="w-44">
            <AtomsDynamicDropdown
              v-model="ownerStatus"
              :options="ownerStatusOptions"
              :disabled="subLoading"
              default-label="Cambiar estatus"
              rounded-class="rounded-xl"
              @change="handleOwnerStatusChange"
            />
          </div>

          <button
            type="button"
            class="ui-btn-secondary h-9 px-3 text-xs"
            @click="ownerActionMode = 'password'"
          >
            <KeyRound class="size-3.5 text-brand-primary" :stroke-width="2" />
            Cambiar contraseña
          </button>

          <button
            type="button"
            class="ui-btn-secondary h-9 px-3 text-xs"
            @click="ownerActionMode = 'email'"
          >
            <Mail class="size-3.5 text-brand-accent" :stroke-width="2" />
            Cambiar correo
          </button>
        </div>
      </div>
    </div>

    <StaffAccountActionsModals
      :mode="ownerActionMode"
      :auth-id="company?.createdById ?? 0"
      :target-label="company?.commercialName || 'Cuenta propietaria'"
      :current-email="company?.createdByEmail || ''"
      @close="ownerActionMode = null"
      @updated="handleOwnerUpdated"
    />
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
import { Building2, KeyRound, Mail } from "lucide-vue-next";
import { useToast } from "vue-toastification";

const props = defineProps<{
  open: boolean;
  loading: boolean;
  company: StaffCompanyDetail | null;
}>();

const emit = defineEmits<{
  close: [];
}>();

const toast = useToast();
const authStore = useAuthStore();
const staffStore = useStaffStore();
const postulationStore = usePostulationStore();
const { currentRoleName } = storeToRefs(authStore);
const { subLoading } = storeToRefs(staffStore);
const { companyTransparency, transparencyLoading } =
  storeToRefs(postulationStore);

const ownerActionMode = ref<"password" | "email" | null>(null);
const ownerStatus = ref("");

const ownerStatusOptions: DropdownOption[] = [
  { id: "habilitado", label: "Habilitado" },
  { id: "inhabilitado", label: "Inhabilitado" },
  { id: "pausado", label: "Pausado" },
  { id: "pendiente", label: "Pendiente" },
  { id: "en_proceso", label: "En proceso" },
];

const canManageOwner = computed(() =>
  canManageUserAccount(currentRoleName.value, "company"),
);

const handleOwnerStatusChange = async () => {
  if (!props.company?.createdById || !ownerStatus.value) return;
  const res = await staffStore.updateUserStatus(
    props.company.createdById,
    ownerStatus.value,
  );
  if (res.isSuccess) {
    toast.success(res.getMessage || "Estatus de cuenta actualizado.");
  } else {
    toast.error(res.getError?.msg || "No se pudo actualizar el estatus.");
  }
};

const handleOwnerUpdated = async (payload: {
  mode: "password" | "email";
  newEmail?: string;
}) => {
  if (payload.mode === "email" && props.company?.id) {
    await staffStore.getCompanyById(props.company.id);
  }
};

watch(
  () => [props.open, props.company?.id] as const,
  ([isOpen, companyId]) => {
    if (isOpen && companyId) {
      ownerStatus.value = "";
      postulationStore.getCompanyTransparency(companyId);
    }
  },
);

const fullStreetAddress = computed(() => {
  if (!props.company) return "";
  return [props.company.street, props.company.externalNumber]
    .filter(Boolean)
    .join(" #");
});

const fullLocation = computed(() => {
  if (!props.company) return "";
  return [
    props.company.cityName,
    props.company.stateName,
    props.company.countryName,
  ]
    .filter(Boolean)
    .join(", ");
});

const responsibleFullName = computed(() => {
  if (!props.company) return "";
  return [
    props.company.responsibleFirstName,
    props.company.responsibleLastName,
  ]
    .filter(Boolean)
    .join(" ");
});

const statusBadgeClass = (statusName: string) => {
  const s = (statusName || "").toLowerCase();
  if (s === "aprobada") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  if (s === "pendiente" || s === "en_revision" || s === "correcciones") {
    return "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg";
  }
  return "border-tag-red-border bg-tag-red-bg text-tag-red-fg";
};
</script>
