<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="`Compatibilidad: ${jobTitle || 'Vacante'}`"
    :hide-footer="true"
    width="680px"
    @cancel="emit('close')"
  >
    <div v-if="loading" class="py-12 text-center text-xs text-ink-muted">
      Analizando tu compatibilidad con esta vacante...
    </div>

    <div
      v-else-if="!explanation"
      class="rounded-xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
    >
      No se pudo obtener el desglose de afinidad.
    </div>

    <div v-else class="max-h-[72vh] space-y-5 overflow-y-auto pr-1 text-xs">
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-canvas p-4">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Afinidad total
          </p>
          <p class="mt-1 text-3xl font-extrabold tracking-tight text-brand-primary">
            {{ scoreToPercent(explanation.matchScore) }}%
          </p>
        </div>

        <span
          class="rounded-full border px-3 py-1 text-[11px] font-semibold"
          :class="
            explanation.audienceEligible
              ? 'border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg'
              : 'border-tag-red-border bg-tag-red-bg text-tag-red-fg'
          "
        >
          {{
            explanation.audienceEligible
              ? "Audiencia elegible"
              : "Fuera de la audiencia objetivo"
          }}
        </span>
      </div>

      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div
          v-for="bar in scoreBars"
          :key="bar.label"
          class="space-y-2 rounded-2xl border border-border bg-surface p-3.5"
        >
          <div class="flex items-center justify-between gap-1">
            <span class="text-[11px] text-ink-muted">{{ bar.label }}</span>
            <span class="font-bold text-ink">{{ bar.pct }}%</span>
          </div>
          <div class="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
            <div
              class="h-full rounded-full transition-all duration-300"
              :class="bar.colorClass"
              :style="{ width: `${bar.pct}%` }"
            />
          </div>
          <p class="text-[10px] text-ink-muted">Peso: {{ bar.weight }}</p>
        </div>
      </div>

      <div
        v-if="explanation.highlights.length > 0 || explanation.gaps.length > 0"
        class="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        <div
          v-if="explanation.highlights.length > 0"
          class="space-y-2 rounded-2xl border border-tag-emerald-border bg-tag-emerald-bg/40 p-4"
        >
          <p class="flex items-center gap-1.5 font-bold text-tag-emerald-fg">
            <CheckCircle2 class="size-4" :stroke-width="2" />
            Puntos fuertes
          </p>
          <ul class="space-y-1.5 text-ink-secondary">
            <li
              v-for="(item, idx) in explanation.highlights"
              :key="idx"
              class="leading-relaxed"
            >
              • {{ item }}
            </li>
          </ul>
        </div>

        <div
          v-if="explanation.gaps.length > 0"
          class="space-y-2 rounded-2xl border border-tag-yellow-border bg-tag-yellow-bg/40 p-4"
        >
          <p class="flex items-center gap-1.5 font-bold text-tag-yellow-fg">
            <AlertCircle class="size-4" :stroke-width="2" />
            Requisitos por mejorar
          </p>
          <ul class="space-y-1.5 text-ink-secondary">
            <li
              v-for="(item, idx) in explanation.gaps"
              :key="idx"
              class="leading-relaxed"
            >
              • {{ item }}
            </li>
          </ul>
        </div>
      </div>

      <div v-if="hasAnySkills" class="space-y-3 rounded-2xl border border-border bg-surface p-4">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Habilidades
        </p>

        <div v-if="explanation.skills.matchedMandatory.length > 0" class="space-y-1.5">
          <p class="text-[11px] font-semibold text-tag-emerald-fg">
            Obligatorias cumplidas ({{ explanation.skills.matchedMandatory.length }})
          </p>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="s in explanation.skills.matchedMandatory"
              :key="s"
              class="rounded-full border border-tag-emerald-border bg-tag-emerald-bg px-2.5 py-0.5 text-[11px] font-semibold text-tag-emerald-fg"
            >
              {{ s }}
            </span>
          </div>
        </div>

        <div v-if="explanation.skills.missingMandatory.length > 0" class="space-y-1.5">
          <p class="text-[11px] font-semibold text-tag-red-fg">
            Obligatorias faltantes ({{ explanation.skills.missingMandatory.length }})
          </p>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="s in explanation.skills.missingMandatory"
              :key="s"
              class="rounded-full border border-tag-red-border bg-tag-red-bg px-2.5 py-0.5 text-[11px] font-semibold text-tag-red-fg"
            >
              {{ s }}
            </span>
          </div>
        </div>

        <div v-if="explanation.skills.matchedNiceToHave.length > 0" class="space-y-1.5">
          <p class="text-[11px] font-semibold text-brand-primary">
            Deseables cumplidas ({{ explanation.skills.matchedNiceToHave.length }})
          </p>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="s in explanation.skills.matchedNiceToHave"
              :key="s"
              class="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary"
            >
              {{ s }}
            </span>
          </div>
        </div>

        <div v-if="explanation.skills.missingNiceToHave.length > 0" class="space-y-1.5">
          <p class="text-[11px] font-semibold text-ink-muted">
            Deseables faltantes ({{ explanation.skills.missingNiceToHave.length }})
          </p>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="s in explanation.skills.missingNiceToHave"
              :key="s"
              class="rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px] text-ink-secondary"
            >
              {{ s }}
            </span>
          </div>
        </div>
      </div>

      <div
        v-if="explanation.languages.length > 0"
        class="space-y-2.5 rounded-2xl border border-border bg-surface p-4"
      >
        <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Idiomas
        </p>
        <div class="space-y-2">
          <div
            v-for="lang in explanation.languages"
            :key="lang.languageName"
            class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-canvas px-3 py-2"
          >
            <div>
              <span class="font-semibold text-ink">{{ lang.languageName }}</span>
              <span class="ml-2 text-[11px] text-ink-muted">
                Requerido: {{ lang.requiredLevel || "—" }} · Tuyo:
                {{ lang.candidateLevel || "No registrado" }}
              </span>
            </div>
            <span
              class="rounded-full border px-2 py-0.5 text-[10px] font-semibold"
              :class="
                lang.meetsRequirement
                  ? 'border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg'
                  : 'border-tag-red-border bg-tag-red-bg text-tag-red-fg'
              "
            >
              {{ lang.meetsRequirement ? "Cumple" : "Falta nivel" }}
            </span>
          </div>
        </div>
      </div>

      <div class="space-y-2.5 rounded-2xl border border-border bg-surface p-4">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Preferencias
        </p>
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div class="flex items-center justify-between rounded-xl border border-border bg-canvas px-3 py-2">
            <span class="text-ink-secondary">Modalidad</span>
            <span
              class="font-bold"
              :class="
                explanation.preferences.modalityMatch
                  ? 'text-tag-emerald-fg'
                  : 'text-ink-muted'
              "
            >
              {{ explanation.preferences.modalityMatch ? "Coincide" : "Distinta" }}
            </span>
          </div>
          <div class="flex items-center justify-between rounded-xl border border-border bg-canvas px-3 py-2">
            <span class="text-ink-secondary">Tipo de empleo</span>
            <span
              class="font-bold"
              :class="
                explanation.preferences.jobTypeMatch
                  ? 'text-tag-emerald-fg'
                  : 'text-ink-muted'
              "
            >
              {{ explanation.preferences.jobTypeMatch ? "Coincide" : "Distinto" }}
            </span>
          </div>
          <div class="flex items-center justify-between rounded-xl border border-border bg-canvas px-3 py-2">
            <span class="text-ink-secondary">Salario</span>
            <span
              class="font-bold"
              :class="
                explanation.preferences.salaryMatch
                  ? 'text-tag-emerald-fg'
                  : 'text-ink-muted'
              "
            >
              {{ explanation.preferences.salaryMatch ? "En rango" : "Fuera de rango" }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
import { AlertCircle, CheckCircle2 } from "lucide-vue-next";

const props = defineProps<{
  open: boolean;
  jobTitle: string;
  loading: boolean;
  explanation: MatchExplanation | null;
}>();

const emit = defineEmits<{
  close: [];
}>();

const scoreBars = computed(() => {
  if (!props.explanation) return [];
  return [
    {
      label: "Perfil",
      pct: scoreToPercent(props.explanation.vectorScore),
      weight: "45%",
      colorClass: "bg-brand-primary",
    },
    {
      label: "Skills",
      pct: scoreToPercent(props.explanation.skillsScore),
      weight: "30%",
      colorClass: "bg-brand-accent",
    },
    {
      label: "Idiomas",
      pct: scoreToPercent(props.explanation.languageScore),
      weight: "10%",
      colorClass: "bg-tag-emerald-fg",
    },
    {
      label: "Preferencias",
      pct: scoreToPercent(props.explanation.preferenceScore),
      weight: "15%",
      colorClass: "bg-brand-primary/80",
    },
  ];
});

const hasAnySkills = computed(() => {
  if (!props.explanation) return false;
  const s = props.explanation.skills;
  return (
    s.matchedMandatory.length > 0 ||
    s.missingMandatory.length > 0 ||
    s.matchedNiceToHave.length > 0 ||
    s.missingNiceToHave.length > 0
  );
});
</script>
