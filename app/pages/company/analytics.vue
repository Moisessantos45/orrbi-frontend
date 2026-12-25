<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Analíticas de mi Empresa
        </h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          Rendimiento de tus vacantes, embudo de postulaciones e interacciones de candidatos.
        </p>
      </div>

      <button
        type="button"
        class="ui-btn-secondary h-10 px-4 text-xs"
        :disabled="overviewLoading"
        @click="loadAll"
      >
        <RefreshCw
          class="size-3.5"
          :class="overviewLoading ? 'animate-spin' : ''"
          :stroke-width="2"
        />
        <span>Actualizar</span>
      </button>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="ui-workspace-card p-5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-ink-muted">Vacantes</span>
          <span class="flex size-8 items-center justify-center rounded-xl bg-accent-soft text-brand-primary">
            <Briefcase class="size-4" :stroke-width="2" />
          </span>
        </div>
        <p class="text-2xl font-extrabold tracking-tight text-ink">
          {{ companyOverview.totalOffers }}
        </p>
        <p class="text-[11px] text-ink-muted">
          <strong class="text-tag-emerald-fg">{{ companyOverview.publishedOffers }}</strong>
          publicadas ·
          <strong class="text-tag-yellow-fg">{{ companyOverview.pendingOffers }}</strong>
          pendientes ·
          {{ companyOverview.closedOffers }} cerradas
        </p>
      </div>

      <div class="ui-workspace-card p-5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-ink-muted">Postulaciones</span>
          <span class="flex size-8 items-center justify-center rounded-xl bg-accent-soft text-brand-primary">
            <ClipboardList class="size-4" :stroke-width="2" />
          </span>
        </div>
        <p class="text-2xl font-extrabold tracking-tight text-ink">
          {{ companyOverview.totalPostulations }}
        </p>
        <p class="text-[11px] text-ink-muted">
          <strong class="text-tag-emerald-fg">{{ companyOverview.acceptedPostulations }}</strong>
          aceptadas ·
          <strong class="text-brand-primary">{{ formatPercent(companyOverview.conversionRate) }}</strong>
          conversión
        </p>
      </div>

      <div class="ui-workspace-card p-5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-ink-muted">Vistas</span>
          <span class="flex size-8 items-center justify-center rounded-xl bg-accent-soft text-brand-primary">
            <Eye class="size-4" :stroke-width="2" />
          </span>
        </div>
        <p class="text-2xl font-extrabold tracking-tight text-ink">
          {{ companyOverview.totalViews }}
        </p>
        <p class="text-[11px] text-ink-muted">
          Visualizaciones en el portal
        </p>
      </div>

      <div class="ui-workspace-card p-5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-ink-muted">Interés</span>
          <span class="flex size-8 items-center justify-center rounded-xl bg-accent-soft text-brand-primary">
            <Bookmark class="size-4" :stroke-width="2" />
          </span>
        </div>
        <p class="text-2xl font-extrabold tracking-tight text-ink">
          {{ companyOverview.totalSaves }}
        </p>
        <p class="text-[11px] text-ink-muted">
          guardadas · {{ companyOverview.totalDismisses }} descartadas
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div class="ui-workspace-card space-y-4 p-5 lg:col-span-2">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 class="text-sm font-bold text-ink">
              Embudo de postulaciones
            </h3>
            <p class="text-xs text-ink-muted">
              Total en embudo: <strong>{{ companyFunnel.total }}</strong>
            </p>
          </div>

          <div class="w-60">
            <AtomsLabelAtom id="funnelJobOffer" label="Filtrar por vacante" />
            <AtomsDynamicDropdown
              v-model="selectedJobOfferId"
              :options="offerFilterOptions"
              default-label="Todas mis vacantes"
              rounded-class="rounded-xl"
              @change="fetchFunnel"
            />
          </div>
        </div>

        <div
          v-if="funnelLoading"
          class="py-14 text-center text-xs text-ink-muted"
        >
          Cargando embudo...
        </div>
        <div
          v-else-if="companyFunnel.stages.length === 0"
          class="rounded-2xl border border-border bg-canvas py-14 text-center text-xs text-ink-muted"
        >
          Sin postulaciones en el embudo todavía.
        </div>
        <ClientOnly v-else>
          <apexchart
            type="bar"
            height="300"
            :options="funnelChartOptions"
            :series="funnelSeries"
          />
        </ClientOnly>
      </div>

      <div class="ui-workspace-card space-y-3 p-5">
        <h3 class="text-sm font-bold text-ink">Vacantes por estatus</h3>
        <div
          v-if="companyOverview.offersByStatus.length === 0"
          class="py-14 text-center text-xs text-ink-muted"
        >
          Sin vacantes registradas aún.
        </div>
        <ClientOnly v-else>
          <apexchart
            type="donut"
            height="300"
            :options="offersStatusDonutOptions"
            :series="companyOverview.offersByStatus.map((i) => i.count)"
          />
        </ClientOnly>
      </div>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 class="text-sm font-bold text-ink">Tendencias de actividad</h3>
          <p class="text-xs text-ink-muted">
            Evolución de postulaciones, vistas y guardados en el periodo.
          </p>
        </div>

        <div class="flex flex-wrap items-end gap-2.5">
          <MoleculesInputField
            id="companyTrendsFrom"
            v-model="trendsFrom"
            label="Desde"
            type="date"
            class-name="w-36"
          />
          <MoleculesInputField
            id="companyTrendsTo"
            v-model="trendsTo"
            label="Hasta"
            type="date"
            class-name="w-36"
          />
          <div class="w-36">
            <AtomsLabelAtom id="companyTrendsGranularity" label="Agrupación" />
            <AtomsDynamicDropdown
              v-model="trendsGranularity"
              :options="granularityOptions"
              default-label="Mensual"
              rounded-class="rounded-xl"
              @change="fetchTrends"
            />
          </div>
          <button
            type="button"
            class="ui-btn-primary h-10 px-4 text-xs"
            :disabled="trendsLoading"
            @click="fetchTrends"
          >
            Aplicar
          </button>
        </div>
      </div>

      <div v-if="trendsLoading" class="py-16 text-center text-xs text-ink-muted">
        Cargando tendencias...
      </div>
      <div
        v-else-if="trendCategories.length === 0"
        class="rounded-2xl border border-border bg-canvas py-14 text-center text-xs text-ink-muted"
      >
        No hay datos en el rango seleccionado.
      </div>
      <ClientOnly v-else>
        <apexchart
          type="area"
          height="320"
          :options="trendsChartOptions"
          :series="trendsSeries"
        />
      </ClientOnly>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Bookmark,
  Briefcase,
  ClipboardList,
  Eye,
  RefreshCw,
} from "lucide-vue-next";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["company"],
});

const analyticsStore = useAnalyticsStore();
const jobOfferStore = useJobOfferStore();

const {
  companyOverview,
  companyFunnel,
  companyTrends,
  overviewLoading,
  funnelLoading,
  trendsLoading,
} = storeToRefs(analyticsStore);
const { myOffers } = storeToRefs(jobOfferStore);

const selectedJobOfferId = ref(0);
const trendsFrom = ref("");
const trendsTo = ref("");
const trendsGranularity = ref<AnalyticsGranularity>("month");

const granularityOptions: DropdownOption[] = [
  { id: "month", label: "Mensual" },
  { id: "week", label: "Semanal" },
];

const offerFilterOptions = computed<DropdownOption[]>(() => [
  { id: 0, label: "Todas mis vacantes" },
  ...myOffers.value.map((o) => ({
    id: o.id,
    label: o.title,
  })),
]);

const formatPercent = (val: number) => `${Number(val || 0).toFixed(1)}%`;

const funnelSeries = computed(() => [
  {
    name: "Postulaciones",
    data: companyFunnel.value.stages.map((s) => s.count),
  },
]);

const funnelChartOptions = computed(() => ({
  chart: { toolbar: { show: false }, fontFamily: "inherit" },
  colors: ["#003a99"],
  plotOptions: {
    bar: {
      horizontal: true,
      borderRadius: 6,
      barHeight: "58%",
      distributed: true,
    },
  },
  dataLabels: { enabled: true },
  legend: { show: false },
  xaxis: {
    categories: companyFunnel.value.stages.map((s) => s.label),
    labels: { style: { colors: "#969696", fontSize: "11px" } },
  },
  yaxis: {
    labels: { style: { colors: "#969696", fontSize: "11px" } },
  },
  grid: { borderColor: "#e5e7eb", strokeDashArray: 4 },
}));

const offersStatusDonutOptions = computed(() => ({
  chart: { fontFamily: "inherit" },
  labels: companyOverview.value.offersByStatus.map((i) => i.label),
  colors: ["#003a99", "#00b2e3", "#10b981", "#f59e0b", "#ef4444", "#64748b"],
  legend: { position: "bottom", fontSize: "12px" },
  dataLabels: { enabled: true, dropShadow: { enabled: false } },
  plotOptions: {
    pie: {
      donut: { size: "62%" },
    },
  },
}));

const trendCategories = computed(() => {
  const set = new Set<string>();
  for (const item of companyTrends.value.postulations) set.add(item.period);
  for (const item of companyTrends.value.views) set.add(item.period);
  for (const item of companyTrends.value.saves) set.add(item.period);
  return Array.from(set).sort();
});

const mapSeriesByPeriod = (
  items: AnalyticsPeriodCount[],
  periods: string[],
) => {
  const map = new Map(items.map((i) => [i.period, i.count]));
  return periods.map((p) => map.get(p) ?? 0);
};

const trendsSeries = computed(() => {
  const periods = trendCategories.value;
  return [
    {
      name: "Postulaciones",
      data: mapSeriesByPeriod(companyTrends.value.postulations, periods),
    },
    {
      name: "Vistas",
      data: mapSeriesByPeriod(companyTrends.value.views, periods),
    },
    {
      name: "Guardadas",
      data: mapSeriesByPeriod(companyTrends.value.saves, periods),
    },
  ];
});

const trendsChartOptions = computed(() => ({
  chart: {
    toolbar: { show: false },
    fontFamily: "inherit",
    zoom: { enabled: false },
  },
  colors: ["#003a99", "#00b2e3", "#10b981"],
  dataLabels: { enabled: false },
  stroke: { curve: "smooth", width: 2.5 },
  fill: {
    type: "gradient",
    gradient: { opacityFrom: 0.25, opacityTo: 0.02 },
  },
  xaxis: {
    categories: trendCategories.value,
    labels: { style: { colors: "#969696", fontSize: "11px" } },
  },
  yaxis: {
    labels: { style: { colors: "#969696", fontSize: "11px" } },
  },
  grid: { borderColor: "#e5e7eb", strokeDashArray: 4 },
  legend: { position: "top", horizontalAlign: "left", fontSize: "12px" },
}));

const fetchFunnel = async () => {
  await analyticsStore.getCompanyFunnel(
    selectedJobOfferId.value > 0 ? selectedJobOfferId.value : undefined,
  );
};

const fetchTrends = async () => {
  await analyticsStore.getCompanyTrends({
    from: trendsFrom.value || undefined,
    to: trendsTo.value || undefined,
    granularity: trendsGranularity.value,
  });
};

const loadAll = async () => {
  await Promise.allSettled([
    analyticsStore.getCompanyOverview(),
    fetchFunnel(),
    fetchTrends(),
  ]);
};

onMounted(async () => {
  await Promise.allSettled([jobOfferStore.getMyJobOffers(), loadAll()]);
});
</script>
