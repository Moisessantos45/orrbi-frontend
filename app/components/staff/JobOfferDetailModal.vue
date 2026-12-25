<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="offer?.title || 'Detalle de vacante'"
    :hide-footer="true"
    width="760px"
    @cancel="emit('close')"
  >
    <div v-if="loading" class="py-10 text-center text-xs text-ink-muted">
      Cargando detalle de la vacante...
    </div>

    <div
      v-else-if="!offer || !offer.id"
      class="rounded-xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
    >
      No se pudo cargar la información de la vacante.
    </div>

    <div v-else class="max-h-[72vh] space-y-5 overflow-y-auto pr-1 text-xs">
      <div class="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border bg-canvas p-4">
        <div class="flex min-w-0 items-center gap-3.5">
          <div class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface text-xs font-bold text-brand-primary">
            <img
              v-if="offer.company.logoUrl"
              :src="offer.company.logoUrl"
              :alt="offer.company.commercialName"
              class="size-full object-cover"
            />
            <Briefcase v-else class="size-5" :stroke-width="1.8" />
          </div>

          <div class="min-w-0">
            <h3 class="truncate text-base font-bold text-ink">
              {{ offer.title }}
            </h3>
            <p class="truncate text-xs text-ink-secondary">
              {{ offer.company.commercialName || "Empresa" }}
            </p>
          </div>
        </div>

        <span
          class="shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold capitalize"
          :class="statusBadgeClass(offer.status.name)"
        >
          {{ offer.status.name || "pendiente" }}
        </span>
      </div>

      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div class="rounded-2xl border border-border bg-surface p-3.5">
          <p class="text-[11px] text-ink-muted">Modalidad</p>
          <p class="mt-0.5 font-semibold capitalize text-ink">
            {{ offer.modality.name || "—" }}
          </p>
        </div>
        <div class="rounded-2xl border border-border bg-surface p-3.5">
          <p class="text-[11px] text-ink-muted">Tipo de empleo</p>
          <p class="mt-0.5 font-semibold capitalize text-ink">
            {{ offer.jobType.name || "—" }}
          </p>
        </div>
        <div class="rounded-2xl border border-border bg-surface p-3.5">
          <p class="text-[11px] text-ink-muted">Salario</p>
          <p class="mt-0.5 font-semibold text-brand-primary">
            {{ salaryLabel }}
          </p>
        </div>
        <div class="rounded-2xl border border-border bg-surface p-3.5">
          <p class="text-[11px] text-ink-muted">Plazas</p>
          <p class="mt-0.5 font-semibold text-ink">
            {{ offer.vacancies }} plaza(s)
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-2">
        <p class="text-ink-secondary">
          <span class="font-semibold text-ink">Publicación:</span>
          {{ offer.publicationDate || "—" }}
        </p>
        <p class="text-ink-secondary">
          <span class="font-semibold text-ink">Expiración:</span>
          {{ offer.expirationDate || "—" }}
        </p>
        <p class="text-ink-secondary">
          <span class="font-semibold text-ink">Horario:</span>
          {{
            offer.startTime || offer.endTime
              ? `${offer.startTime || "—"} a ${offer.endTime || "—"}`
              : "—"
          }}
        </p>
        <p class="text-ink-secondary">
          <span class="font-semibold text-ink">Audiencia:</span>
          {{ audienceLabel || "—" }}
        </p>
        <p
          v-if="offer.latitude !== null && offer.longitude !== null"
          class="text-ink-secondary sm:col-span-2"
        >
          <span class="font-semibold text-ink">Coordenadas:</span>
          {{ offer.latitude.toFixed(5) }}, {{ offer.longitude.toFixed(5) }}
        </p>
      </div>

      <div class="space-y-3 rounded-2xl border border-border bg-surface p-4">
        <div class="space-y-1">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Descripción
          </p>
          <p class="whitespace-pre-line leading-relaxed text-ink-secondary">
            {{ offer.description || "—" }}
          </p>
        </div>

        <div v-if="offer.responsibilities" class="space-y-1 border-t border-border pt-3">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Responsabilidades
          </p>
          <p class="whitespace-pre-line leading-relaxed text-ink-secondary">
            {{ offer.responsibilities }}
          </p>
        </div>

        <div v-if="offer.skillsRequired" class="space-y-1 border-t border-border pt-3">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Resumen de habilidades
          </p>
          <p class="whitespace-pre-line leading-relaxed text-ink-secondary">
            {{ offer.skillsRequired }}
          </p>
        </div>

        <div v-if="offer.benefits" class="space-y-1 border-t border-border pt-3">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Beneficios
          </p>
          <p class="whitespace-pre-line leading-relaxed text-ink-secondary">
            {{ offer.benefits }}
          </p>
        </div>
      </div>

      <div
        v-if="skills.length > 0 || languages.length > 0"
        class="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div
          v-if="skills.length > 0"
          class="space-y-2 rounded-2xl border border-border bg-surface p-4"
        >
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Habilidades etiquetadas
          </p>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="s in skills"
              :key="s.id"
              class="inline-flex items-center gap-1.5 rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px]"
            >
              <span class="font-medium text-ink">{{ s.skillName }}</span>
              <span
                class="text-[10px] font-semibold"
                :class="s.isMandatory ? 'text-brand-primary' : 'text-ink-muted'"
              >
                {{ s.isMandatory ? "Oblig." : "Deseable" }}
              </span>
            </span>
          </div>
        </div>

        <div
          v-if="languages.length > 0"
          class="space-y-2 rounded-2xl border border-border bg-surface p-4"
        >
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Idiomas requeridos
          </p>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="l in languages"
              :key="l.id"
              class="inline-flex items-center gap-1.5 rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px]"
            >
              <span class="font-medium text-ink">{{ l.languageName }}</span>
              <span class="font-semibold text-brand-primary">{{
                l.minLevel
              }}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
import { Briefcase } from "lucide-vue-next";

const props = defineProps<{
  open: boolean;
  loading: boolean;
  offer: JobOfferDetail | null;
  skills: JobOfferSkill[];
  languages: JobOfferLanguage[];
}>();

const emit = defineEmits<{
  close: [];
}>();

const salaryLabel = computed(() => {
  const o = props.offer;
  if (!o) return "—";
  const visibility = o.showSalary ? "" : " (oculto)";
  if (o.salaryMin && o.salaryMax) {
    return `$${o.salaryMin.toLocaleString()} - $${o.salaryMax.toLocaleString()} ${o.salaryCurrency}${visibility}`;
  }
  if (o.salaryMin) {
    return `Desde $${o.salaryMin.toLocaleString()} ${o.salaryCurrency}${visibility}`;
  }
  return o.showSalary ? "A convenir" : "Confidencial";
});

const audienceLabel = computed(() => {
  const o = props.offer;
  if (!o) return "";
  const list: string[] = [];
  if (o.forStudents) list.push("Estudiantes");
  if (o.forGraduates) list.push("Egresados");
  if (o.forExternals) list.push("Externos");
  return list.join(", ");
});

const statusBadgeClass = (statusName: string) => {
  const s = (statusName || "").toLowerCase();
  if (s === "publicada") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  if (s === "pendiente" || s === "en_revision") {
    return "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg";
  }
  return "border-tag-red-border bg-tag-red-bg text-tag-red-fg";
};
</script>
