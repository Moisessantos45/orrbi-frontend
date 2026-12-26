<template>
  <div class="space-y-3 rounded-2xl border border-border bg-surface p-4 text-xs">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <ShieldCheck class="size-4 text-brand-primary" :stroke-width="2" />
        <p class="font-bold text-ink">Transparencia de la empresa</p>
      </div>

      <span
        v-if="transparency && transparency.hasEnoughReviews"
        class="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-brand-primary"
      >
        <Star class="size-3 fill-brand-accent text-brand-accent" :stroke-width="2" />
        {{ transparency.overallRating.toFixed(1) }} / 5 ({{ transparency.totalReviews }})
      </span>
    </div>

    <div v-if="loading" class="py-3 text-ink-muted">
      Cargando indicadores de transparencia...
    </div>

    <div v-else-if="!transparency" class="py-2 text-ink-muted">
      Sin indicadores de transparencia disponibles aún.
    </div>

    <div v-else class="space-y-3">
      <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div class="rounded-xl border border-border bg-canvas p-3">
          <p class="text-[11px] text-ink-muted">Tasa de respuesta</p>
          <p class="mt-0.5 text-sm font-extrabold text-brand-primary">
            {{ transparency.responseRate.toFixed(1) }}%
          </p>
        </div>

        <div class="rounded-xl border border-border bg-canvas p-3">
          <p class="text-[11px] text-ink-muted">Tiempo promedio</p>
          <p class="mt-0.5 text-sm font-extrabold text-ink">
            {{ responseTimeLabel }}
          </p>
        </div>

        <div class="rounded-xl border border-border bg-canvas p-3">
          <p class="text-[11px] text-ink-muted">Procesos medidos</p>
          <p class="mt-0.5 text-sm font-extrabold text-ink">
            {{ transparency.totalPostulationsEvaluated }}
          </p>
        </div>
      </div>

      <div
        v-if="transparency.hasEnoughReviews"
        class="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        <div
          v-for="metric in ratingMetrics"
          :key="metric.label"
          class="space-y-1.5 rounded-xl border border-border bg-canvas p-2.5"
        >
          <div class="flex items-center justify-between gap-1 text-[11px]">
            <span class="text-ink-muted">{{ metric.label }}</span>
            <span class="font-bold text-ink">{{ metric.value.toFixed(1) }}</span>
          </div>
          <div class="h-1.5 w-full overflow-hidden rounded-full bg-surface">
            <div
              class="h-full rounded-full bg-brand-accent"
              :style="{ width: `${Math.min(100, (metric.value / 5) * 100)}%` }"
            />
          </div>
        </div>
      </div>

      <p v-else class="text-[11px] text-ink-muted">
        Las calificaciones detalladas de candidatos se muestran al acumular al menos 3 evaluaciones ({{ transparency.totalReviews }}/3).
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ShieldCheck, Star } from "lucide-vue-next";

const props = defineProps<{
  loading: boolean;
  transparency: CompanyTransparency | null;
}>();

const responseTimeLabel = computed(() => {
  const hours = props.transparency?.avgResponseHours ?? 0;
  if (hours <= 0) return "Sin datos";
  if (hours < 24) return `${Math.round(hours)} h`;
  const days = hours / 24;
  return `${days.toFixed(1)} días`;
});

const ratingMetrics = computed(() => {
  const t = props.transparency;
  if (!t) return [];
  return [
    { label: "Claridad", value: t.avgClarity },
    { label: "Transparencia", value: t.avgTransparency },
    { label: "Rapidez", value: t.avgResponseTime },
    { label: "Feedback", value: t.avgFeedback },
  ];
});
</script>
