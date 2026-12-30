<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="modalTitle"
    :hide-footer="true"
    width="760px"
    @cancel="emit('close')"
  >
    <div v-if="loading" class="py-10 text-center text-xs text-ink-muted">
      Cargando ficha completa del candidato...
    </div>

    <div
      v-else-if="!candidate"
      class="rounded-xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
    >
      No se pudo cargar la información del candidato.
    </div>

    <div v-else class="max-h-[74vh] space-y-5 overflow-y-auto pr-1 text-xs">
      <div
        class="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border bg-canvas p-4"
      >
        <div class="flex min-w-0 items-center gap-3.5">
          <div
            class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface"
          >
            <img
              v-if="candidate.avatarUrl"
              :src="candidate.avatarUrl"
              :alt="fullName"
              class="size-full object-cover"
            />
            <span
              v-else
              class="text-base font-bold text-brand-primary"
            >
              {{ initials }}
            </span>
          </div>

          <div class="min-w-0">
            <h3 class="truncate text-base font-bold text-ink">
              {{ fullName }}
            </h3>
            <p class="truncate text-xs text-ink-secondary">
              {{ candidate.email }}
            </p>
            <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span
                class="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold"
                :class="typeBadgeClass(candidate.candidateType)"
              >
                {{ candidateTypeLabel(candidate.candidateType) }}
              </span>
              <span
                class="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize"
                :class="statusBadgeClass(candidate.status.name)"
              >
                {{ candidate.status.name || "sin estatus" }}
              </span>
              <span
                class="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold"
                :class="
                  candidate.fullProfile
                    ? 'border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg'
                    : 'border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg'
                "
              >
                {{ candidate.fullProfile ? "Perfil completo" : "Perfil incompleto" }}
              </span>
              <span
                class="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold"
                :class="
                  candidate.emailConfirmed
                    ? 'border-tag-blue-border bg-tag-blue-bg text-tag-blue-fg'
                    : 'border-tag-red-border bg-tag-red-bg text-tag-red-fg'
                "
              >
                {{ candidate.emailConfirmed ? "Correo verificado" : "Correo sin verificar" }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="!candidate.fullProfile"
        class="rounded-xl border border-tag-yellow-border bg-tag-yellow-bg/60 p-3 text-tag-yellow-fg"
      >
        Este candidato aún no completa su perfil. Debe finalizar su registro antes de poder cambiar su tipo de cuenta.
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="space-y-2.5 rounded-2xl border border-border bg-surface p-4">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Datos personales y contacto
          </p>
          <div class="space-y-1.5 text-ink-secondary">
            <p>
              <span class="font-semibold text-ink">Teléfono:</span>
              {{ candidate.phone || "—" }}
            </p>
            <p>
              <span class="font-semibold text-ink">Celular:</span>
              {{ candidate.cellPhone || "—" }}
            </p>
            <p>
              <span class="font-semibold text-ink">CURP:</span>
              {{ candidate.curp || "—" }}
            </p>
            <p v-if="candidate.immigrationNumber">
              <span class="font-semibold text-ink">No. migratorio:</span>
              {{ candidate.immigrationNumber }}
            </p>
            <p>
              <span class="font-semibold text-ink">Sexo:</span>
              {{ candidate.sex || "—" }}
            </p>
            <p>
              <span class="font-semibold text-ink">Nacimiento:</span>
              {{ candidate.birthDate ? formatDate(candidate.birthDate) : "—" }}
            </p>
            <p>
              <span class="font-semibold text-ink">Ubicación:</span>
              {{ locationSummary }}
            </p>
          </div>
        </div>

        <div class="space-y-2.5 rounded-2xl border border-border bg-surface p-4">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Perfil académico y documentos
          </p>
          <div v-if="candidate.academicProfile" class="space-y-1.5 text-ink-secondary">
            <p>
              <span class="font-semibold text-ink">Matrícula / Clave:</span>
              <span class="font-mono">{{ candidate.academicProfile.keyUnique || "—" }}</span>
            </p>
            <p>
              <span class="font-semibold text-ink">Campus:</span>
              {{ candidate.academicProfile.campusName || "—" }}
            </p>
            <p>
              <span class="font-semibold text-ink">Facultad:</span>
              {{ candidate.academicProfile.facultyName || "—" }}
            </p>
            <p>
              <span class="font-semibold text-ink">Carrera:</span>
              {{ candidate.academicProfile.careerName || "—" }}
            </p>
            <p v-if="candidate.academicProfile.semester">
              <span class="font-semibold text-ink">Semestre:</span>
              {{ candidate.academicProfile.semester }}°
            </p>
            <p v-if="candidate.academicProfile.graduationYear">
              <span class="font-semibold text-ink">Año de egreso:</span>
              {{ candidate.academicProfile.graduationYear }}
            </p>
          </div>
          <p v-else class="text-ink-muted">
            Sin perfil académico registrado.
          </p>

          <div class="flex flex-wrap gap-2 pt-2">
            <a
              v-if="candidate.curriculumVitaeUrl"
              :href="candidate.curriculumVitaeUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="ui-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
            >
              <FileText class="size-3.5" :stroke-width="2" />
              Ver CV
            </a>
            <a
              v-if="candidate.linkedinUrl"
              :href="candidate.linkedinUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="ui-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
            >
              <ExternalLink class="size-3.5" :stroke-width="2" />
              LinkedIn
            </a>
          </div>
        </div>
      </div>

      <div
        v-if="candidate.description"
        class="space-y-1.5 rounded-2xl border border-border bg-surface p-4"
      >
        <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Acerca del candidato
        </p>
        <p class="whitespace-pre-line text-ink-secondary">
          {{ candidate.description }}
        </p>
      </div>

      <div class="space-y-3 rounded-2xl border border-border bg-canvas p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Gestión de cuenta y tipo de candidato
          </p>
          <span class="text-[11px] text-ink-muted">
            Registro: {{ candidate.createdAt ? formatDateTime(candidate.createdAt) : "—" }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="ui-btn-primary px-3.5 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="!candidate.fullProfile || subLoading"
            @click="emit('change-type')"
          >
            <ArrowLeftRight class="size-3.5" :stroke-width="2" />
            Cambiar tipo
          </button>

          <button
            v-if="canViewLogs"
            type="button"
            class="ui-btn-secondary px-3.5 py-2 text-xs"
            @click="emit('view-logs')"
          >
            <History class="size-3.5" :stroke-width="2" />
            Bitácora de cambios
          </button>

          <div class="w-40">
            <AtomsDynamicDropdown
              :model-value="candidate.status.name"
              :options="userStatusOptions"
              placeholder="Estatus"
              :disabled="subLoading"
              @update:model-value="handleStatusSelect"
            />
          </div>

          <button
            type="button"
            class="ui-btn-secondary px-3 py-2 text-xs"
            :disabled="subLoading"
            @click="emit('account-action', 'password')"
          >
            <KeyRound class="size-3.5" :stroke-width="2" />
            Contraseña
          </button>

          <button
            type="button"
            class="ui-btn-secondary px-3 py-2 text-xs"
            :disabled="subLoading"
            @click="emit('account-action', 'email')"
          >
            <Mail class="size-3.5" :stroke-width="2" />
            Correo
          </button>
        </div>
      </div>
    </div>
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
import {
  ArrowLeftRight,
  ExternalLink,
  FileText,
  History,
  KeyRound,
  Mail,
} from "lucide-vue-next";

const props = defineProps<{
  open: boolean;
  candidate: StaffCandidateDetail | null;
  loading: boolean;
  subLoading: boolean;
  canViewLogs: boolean;
}>();

const emit = defineEmits<{
  close: [];
  "change-type": [];
  "view-logs": [];
  "change-status": [statusName: string];
  "account-action": [mode: "password" | "email"];
}>();

const userStatusOptions: DropdownOption[] = [
  { id: "habilitado", label: "Habilitado" },
  { id: "inhabilitado", label: "Inhabilitado" },
  { id: "pausado", label: "Pausado" },
  { id: "pendiente", label: "Pendiente" },
  { id: "en_proceso", label: "En proceso" },
];

const fullName = computed(() => {
  if (!props.candidate) return "Candidato";
  const name = `${props.candidate.firstName} ${props.candidate.lastName}`.trim();
  return name || props.candidate.email;
});

const modalTitle = computed(() =>
  props.candidate ? `Ficha: ${fullName.value}` : "Detalle de candidato",
);

const initials = computed(() => {
  const parts = fullName.value.split(" ").filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "C"
  );
});

const locationSummary = computed(() => {
  if (!props.candidate) return "—";
  const parts = [
    props.candidate.cityName,
    props.candidate.stateName,
    props.candidate.countryName,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "—";
});

const typeBadgeClass = (type: string) => {
  const normalized = (type || "").toLowerCase();
  if (normalized === "student") {
    return "border-tag-blue-border bg-tag-blue-bg text-tag-blue-fg";
  }
  if (normalized === "graduate") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  return "border-border bg-surface text-ink-secondary";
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

const handleStatusSelect = (value: string | number | null) => {
  const next = String(value || "").trim();
  if (!next || !props.candidate || next === props.candidate.status.name) return;
  emit("change-status", next);
};
</script>
