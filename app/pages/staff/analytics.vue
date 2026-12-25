<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Analíticas Universitarias
        </h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          Indicadores globales de empresas, vacantes, talento, brecha curricular, salarios y cobertura geográfica.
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
          <span class="text-xs font-semibold text-ink-muted">Empresas</span>
          <span class="flex size-8 items-center justify-center rounded-xl bg-accent-soft text-brand-primary">
            <Building2 class="size-4" :stroke-width="2" />
          </span>
        </div>
        <p class="text-2xl font-extrabold tracking-tight text-ink">
          {{ staffOverview.totalCompanies }}
        </p>
        <p class="text-[11px] text-ink-muted">
          <strong class="text-tag-emerald-fg">{{ staffOverview.approvedCompanies }}</strong>
          aprobadas ·
          <strong class="text-tag-yellow-fg">{{ staffOverview.pendingCompanies }}</strong>
          pendientes
        </p>
      </div>

      <div class="ui-workspace-card p-5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-ink-muted">Vacantes</span>
          <span class="flex size-8 items-center justify-center rounded-xl bg-accent-soft text-brand-primary">
            <Briefcase class="size-4" :stroke-width="2" />
          </span>
        </div>
        <p class="text-2xl font-extrabold tracking-tight text-ink">
          {{ staffOverview.totalJobOffers }}
        </p>
        <p class="text-[11px] text-ink-muted">
          <strong class="text-tag-emerald-fg">{{ staffOverview.publishedJobOffers }}</strong>
          publicadas ·
          <strong class="text-tag-yellow-fg">{{ staffOverview.pendingJobOffers }}</strong>
          pendientes
        </p>
      </div>

      <div class="ui-workspace-card p-5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-ink-muted">Candidatos</span>
          <span class="flex size-8 items-center justify-center rounded-xl bg-accent-soft text-brand-primary">
            <Users class="size-4" :stroke-width="2" />
          </span>
        </div>
        <p class="text-2xl font-extrabold tracking-tight text-ink">
          {{ staffOverview.totalCandidates }}
        </p>
        <p class="text-[11px] text-ink-muted">
          {{ staffOverview.studentsCount }} est. ·
          {{ staffOverview.graduatesCount }} egr. ·
          {{ staffOverview.externalsCount }} ext.
        </p>
      </div>

      <div class="ui-workspace-card p-5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-ink-muted">Postulaciones</span>
          <span class="flex size-8 items-center justify-center rounded-xl bg-accent-soft text-brand-primary">
            <TrendingUp class="size-4" :stroke-width="2" />
          </span>
        </div>
        <p class="text-2xl font-extrabold tracking-tight text-ink">
          {{ staffOverview.totalPostulations }}
        </p>
        <p class="text-[11px] text-ink-muted">
          <strong class="text-tag-emerald-fg">{{ staffOverview.acceptedPostulations }}</strong>
          aceptadas ·
          <strong class="text-brand-primary">{{ formatPercent(staffOverview.acceptanceRate) }}</strong>
          tasa
        </p>
      </div>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 class="text-sm font-bold text-ink">Tendencias temporales</h3>
          <p class="text-xs text-ink-muted">
            Evolución de vacantes, postulaciones, candidatos y empresas registradas.
          </p>
        </div>

        <div class="flex flex-wrap items-end gap-2.5">
          <MoleculesInputField
            id="staffTrendsFrom"
            v-model="trendsFrom"
            label="Desde"
            type="date"
            class-name="w-36"
          />
          <MoleculesInputField
            id="staffTrendsTo"
            v-model="trendsTo"
            label="Hasta"
            type="date"
            class-name="w-36"
          />
          <div class="w-36">
            <AtomsLabelAtom id="staffTrendsGranularity" label="Agrupación" />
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
        No hay datos en el rango de fechas seleccionado.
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

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div class="ui-workspace-card space-y-3 p-5">
        <h3 class="text-sm font-bold text-ink">Empresas por estatus</h3>
        <div
          v-if="staffOverview.companiesByStatus.length === 0"
          class="py-12 text-center text-xs text-ink-muted"
        >
          Sin datos registrados.
        </div>
        <ClientOnly v-else>
          <apexchart
            type="donut"
            height="270"
            :options="buildDonutOptions(staffOverview.companiesByStatus)"
            :series="staffOverview.companiesByStatus.map((i) => i.count)"
          />
        </ClientOnly>
      </div>

      <div class="ui-workspace-card space-y-3 p-5">
        <h3 class="text-sm font-bold text-ink">Vacantes por estatus</h3>
        <div
          v-if="staffOverview.offersByStatus.length === 0"
          class="py-12 text-center text-xs text-ink-muted"
        >
          Sin datos registrados.
        </div>
        <ClientOnly v-else>
          <apexchart
            type="donut"
            height="270"
            :options="buildDonutOptions(staffOverview.offersByStatus)"
            :series="staffOverview.offersByStatus.map((i) => i.count)"
          />
        </ClientOnly>
      </div>

      <div class="ui-workspace-card space-y-3 p-5">
        <h3 class="text-sm font-bold text-ink">Postulaciones por estatus</h3>
        <div
          v-if="staffOverview.postulationsByStatus.length === 0"
          class="py-12 text-center text-xs text-ink-muted"
        >
          Sin datos registrados.
        </div>
        <ClientOnly v-else>
          <apexchart
            type="donut"
            height="270"
            :options="buildDonutOptions(staffOverview.postulationsByStatus)"
            :series="staffOverview.postulationsByStatus.map((i) => i.count)"
          />
        </ClientOnly>
      </div>

      <div class="ui-workspace-card space-y-3 p-5">
        <h3 class="text-sm font-bold text-ink">Candidatos por tipo</h3>
        <div
          v-if="staffOverview.candidatesByType.length === 0"
          class="py-12 text-center text-xs text-ink-muted"
        >
          Sin datos registrados.
        </div>
        <ClientOnly v-else>
          <apexchart
            type="donut"
            height="270"
            :options="buildDonutOptions(staffOverview.candidatesByType)"
            :series="staffOverview.candidatesByType.map((i) => i.count)"
          />
        </ClientOnly>
      </div>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 class="text-sm font-bold text-ink">
            Brecha curricular de habilidades (Skills Gap)
          </h3>
          <p class="text-xs text-ink-muted">
            Comparación entre habilidades más demandadas en vacantes vs oferta disponible en candidatos.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div class="w-48">
            <AtomsLabelAtom id="gapFaculty" label="Facultad" />
            <AtomsDynamicDropdown
              v-model="gapFacultyId"
              :options="facultyOptions"
              default-label="Todas las facultades"
              rounded-class="rounded-xl"
              @change="handleFacultyChange"
            />
          </div>

          <div class="w-48">
            <AtomsLabelAtom id="gapCareer" label="Carrera" />
            <AtomsDynamicDropdown
              v-model="gapCareerId"
              :options="careerOptions"
              :disabled="!gapFacultyId"
              default-label="Todas las carreras"
              rounded-class="rounded-xl"
              @change="fetchSkillsGap"
            />
          </div>

          <div class="w-32">
            <AtomsLabelAtom id="gapLimit" label="Límite" />
            <AtomsDynamicDropdown
              v-model="gapLimit"
              :options="gapLimitOptions"
              default-label="Top 15"
              rounded-class="rounded-xl"
              @change="fetchSkillsGap"
            />
          </div>
        </div>
      </div>

      <div
        v-if="skillsGapLoading"
        class="py-14 text-center text-xs text-ink-muted"
      >
        Analizando brecha de habilidades...
      </div>
      <div
        v-else-if="staffSkillsGap.length === 0"
        class="rounded-2xl border border-border bg-canvas py-14 text-center text-xs text-ink-muted"
      >
        No se encontraron habilidades registradas para estos filtros.
      </div>
      <ClientOnly v-else>
        <apexchart
          type="bar"
          height="360"
          :options="skillsGapChartOptions"
          :series="skillsGapSeries"
        />
      </ClientOnly>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 class="text-sm font-bold text-ink">Estadísticas salariales</h3>
          <p class="text-xs text-ink-muted">
            Promedio mínimo y máximo de vacantes publicadas con salario capturado.
          </p>
        </div>

        <div class="w-48">
          <AtomsLabelAtom id="salaryGroupBy" label="Agrupar por" />
          <AtomsDynamicDropdown
            v-model="salaryGroupBy"
            :options="salaryGroupOptions"
            default-label="Modalidad"
            rounded-class="rounded-xl"
            @change="fetchSalaries"
          />
        </div>
      </div>

      <div
        v-if="salariesLoading"
        class="py-14 text-center text-xs text-ink-muted"
      >
        Cargando estadísticas salariales...
      </div>
      <div
        v-else-if="staffSalaries.length === 0"
        class="rounded-2xl border border-border bg-canvas py-14 text-center text-xs text-ink-muted"
      >
        No hay vacantes con información salarial suficiente.
      </div>
      <ClientOnly v-else>
        <apexchart
          type="bar"
          height="320"
          :options="salariesChartOptions"
          :series="salariesSeries"
        />
      </ClientOnly>
    </div>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div class="ui-workspace-card space-y-3 p-5">
        <h3 class="text-sm font-bold text-ink">
          Vacantes por región (Top ciudades)
        </h3>
        <div
          v-if="geoLoading"
          class="py-14 text-center text-xs text-ink-muted"
        >
          Cargando distribución geográfica...
        </div>
        <div
          v-else-if="staffGeo.byRegion.length === 0"
          class="rounded-2xl border border-border bg-canvas py-14 text-center text-xs text-ink-muted"
        >
          Sin registros geográficos disponibles.
        </div>
        <ClientOnly v-else>
          <apexchart
            type="bar"
            height="340"
            :options="geoChartOptions"
            :series="geoSeries"
          />
        </ClientOnly>
      </div>

      <div class="ui-workspace-card space-y-3 p-5">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-ink">Mapa de vacantes</h3>
          <span class="text-[11px] text-ink-muted">
            {{ staffGeo.points.length }} punto(s)
          </span>
        </div>

        <div
          v-if="geoLoading && staffGeo.points.length === 0"
          class="py-14 text-center text-xs text-ink-muted"
        >
          Cargando puntos en el mapa...
        </div>
        <div
          v-else-if="staffGeo.points.length === 0"
          class="rounded-2xl border border-border bg-canvas py-14 text-center text-xs text-ink-muted"
        >
          No hay vacantes geolocalizadas aún.
        </div>
        <div
          v-else
          class="h-85 w-full overflow-hidden rounded-2xl border border-border"
        >
          <ClientOnly>
            <LMap
              v-if="mapReady"
              :zoom="6"
              :center="mapCenter"
              :use-global-leaflet="false"
              class="h-full w-full"
            >
              <LTileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap contributors"
              />
              <LMarker
                v-for="pt in staffGeo.points"
                :key="pt.jobOfferId"
                :lat-lng="[pt.latitude, pt.longitude]"
              >
                <LPopup>
                  <div class="space-y-0.5 text-xs">
                    <p class="font-bold text-ink">{{ pt.title }}</p>
                    <p class="text-ink-muted">{{ pt.companyName }}</p>
                  </div>
                </LPopup>
              </LMarker>
            </LMap>
          </ClientOnly>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Briefcase,
  Building2,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-vue-next";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["admin", "manager", "coordinator"],
});

const analyticsStore = useAnalyticsStore();
const catalogStore = useCatalogStore();

const {
  staffOverview,
  staffTrends,
  staffSkillsGap,
  staffSalaries,
  staffGeo,
  overviewLoading,
  trendsLoading,
  skillsGapLoading,
  salariesLoading,
  geoLoading,
} = storeToRefs(analyticsStore);
const { faculties, careers } = storeToRefs(catalogStore);

const trendsFrom = ref("");
const trendsTo = ref("");
const trendsGranularity = ref<AnalyticsGranularity>("month");
const gapFacultyId = ref(0);
const gapCareerId = ref(0);
const gapLimit = ref(15);
const salaryGroupBy = ref<AnalyticsSalaryGroupBy>("modality");
const mapReady = ref(false);

const brandPalette = [
  "#003a99",
  "#00b2e3",
  "#10b981",
  "#f59e0b",
  "#6366f1",
  "#ef4444",
  "#64748b",
];

const granularityOptions: DropdownOption[] = [
  { id: "month", label: "Mensual" },
  { id: "week", label: "Semanal" },
];

const gapLimitOptions: DropdownOption[] = [
  { id: 10, label: "Top 10" },
  { id: 15, label: "Top 15" },
  { id: 25, label: "Top 25" },
];

const salaryGroupOptions: DropdownOption[] = [
  { id: "modality", label: "Modalidad" },
  { id: "job_type", label: "Tipo de empleo" },
  { id: "sector", label: "Sector" },
];

const facultyOptions = computed(() =>
  transformToDropdownOptions(faculties.value, "Todas las facultades"),
);

const careerOptions = computed(() =>
  transformToDropdownOptions(careers.value, "Todas las carreras"),
);

const formatPercent = (val: number) => `${Number(val || 0).toFixed(1)}%`;

const trendCategories = computed(() => {
  const set = new Set<string>();
  for (const item of staffTrends.value.jobOffers) set.add(item.period);
  for (const item of staffTrends.value.postulations) set.add(item.period);
  for (const item of staffTrends.value.candidates) set.add(item.period);
  for (const item of staffTrends.value.companies) set.add(item.period);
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
      name: "Vacantes",
      data: mapSeriesByPeriod(staffTrends.value.jobOffers, periods),
    },
    {
      name: "Postulaciones",
      data: mapSeriesByPeriod(staffTrends.value.postulations, periods),
    },
    {
      name: "Candidatos",
      data: mapSeriesByPeriod(staffTrends.value.candidates, periods),
    },
    {
      name: "Empresas",
      data: mapSeriesByPeriod(staffTrends.value.companies, periods),
    },
  ];
});

const trendsChartOptions = computed(() => ({
  chart: {
    toolbar: { show: false },
    fontFamily: "inherit",
    zoom: { enabled: false },
  },
  colors: ["#003a99", "#00b2e3", "#10b981", "#f59e0b"],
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

const buildDonutOptions = (items: AnalyticsLabelCount[]) => ({
  chart: { fontFamily: "inherit" },
  labels: items.map((i) => i.label || "Sin especificar"),
  colors: brandPalette,
  legend: { position: "bottom", fontSize: "12px" },
  dataLabels: { enabled: true, dropShadow: { enabled: false } },
  plotOptions: {
    pie: {
      donut: { size: "62%" },
    },
  },
});

const skillsGapSeries = computed(() => [
  {
    name: "Demanda (Vacantes)",
    data: staffSkillsGap.value.map((i) => i.demandCount),
  },
  {
    name: "Oferta (Candidatos)",
    data: staffSkillsGap.value.map((i) => i.supplyCount),
  },
]);

const skillsGapChartOptions = computed(() => ({
  chart: { toolbar: { show: false }, fontFamily: "inherit" },
  colors: ["#003a99", "#00b2e3"],
  plotOptions: {
    bar: { borderRadius: 6, columnWidth: "56%" },
  },
  dataLabels: { enabled: false },
  xaxis: {
    categories: staffSkillsGap.value.map((i) => i.skillName),
    labels: {
      rotate: -30,
      style: { colors: "#969696", fontSize: "11px" },
    },
  },
  yaxis: {
    labels: { style: { colors: "#969696", fontSize: "11px" } },
  },
  grid: { borderColor: "#e5e7eb", strokeDashArray: 4 },
  legend: { position: "top", horizontalAlign: "left", fontSize: "12px" },
}));

const salariesSeries = computed(() => [
  {
    name: "Promedio mínimo",
    data: staffSalaries.value.map((i) => Math.round(i.avgMin)),
  },
  {
    name: "Promedio máximo",
    data: staffSalaries.value.map((i) => Math.round(i.avgMax)),
  },
]);

const salariesChartOptions = computed(() => ({
  chart: { toolbar: { show: false }, fontFamily: "inherit" },
  colors: ["#00b2e3", "#003a99"],
  plotOptions: {
    bar: { borderRadius: 6, columnWidth: "50%" },
  },
  dataLabels: { enabled: false },
  xaxis: {
    categories: staffSalaries.value.map((i) => i.label || "Otro"),
    labels: { style: { colors: "#969696", fontSize: "11px" } },
  },
  yaxis: {
    labels: {
      style: { colors: "#969696", fontSize: "11px" },
      formatter: (val: number) => `$${Math.round(val).toLocaleString("es-MX")}`,
    },
  },
  tooltip: {
    y: {
      formatter: (val: number) => `$${Math.round(val).toLocaleString("es-MX")}`,
    },
  },
  grid: { borderColor: "#e5e7eb", strokeDashArray: 4 },
  legend: { position: "top", horizontalAlign: "left", fontSize: "12px" },
}));

const topRegions = computed(() => staffGeo.value.byRegion.slice(0, 10));

const geoSeries = computed(() => [
  {
    name: "Vacantes",
    data: topRegions.value.map((r) => r.offerCount),
  },
]);

const geoChartOptions = computed(() => ({
  chart: { toolbar: { show: false }, fontFamily: "inherit" },
  colors: ["#003a99"],
  plotOptions: {
    bar: { horizontal: true, borderRadius: 6, barHeight: "60%" },
  },
  dataLabels: { enabled: true },
  xaxis: {
    categories: topRegions.value.map((r) =>
      [r.cityName, r.stateName].filter(Boolean).join(", "),
    ),
    labels: { style: { colors: "#969696", fontSize: "11px" } },
  },
  yaxis: {
    labels: { style: { colors: "#969696", fontSize: "11px" } },
  },
  grid: { borderColor: "#e5e7eb", strokeDashArray: 4 },
}));

const mapCenter = computed<[number, number]>(() => {
  const first = staffGeo.value.points[0];
  if (first) return [first.latitude, first.longitude];
  return [24.8091, -107.394];
});

const fetchTrends = async () => {
  await analyticsStore.getStaffTrends({
    from: trendsFrom.value || undefined,
    to: trendsTo.value || undefined,
    granularity: trendsGranularity.value,
  });
};

const handleFacultyChange = async () => {
  gapCareerId.value = 0;
  if (gapFacultyId.value) {
    await catalogStore.getCareers(gapFacultyId.value);
  }
  await fetchSkillsGap();
};

const fetchSkillsGap = async () => {
  await analyticsStore.getStaffSkillsGap({
    facultyId: gapFacultyId.value || undefined,
    careerId: gapCareerId.value || undefined,
    limit: Number(gapLimit.value) || 15,
  });
};

const fetchSalaries = async () => {
  await analyticsStore.getStaffSalaries(salaryGroupBy.value);
};

const loadAll = async () => {
  await Promise.allSettled([
    analyticsStore.getStaffOverview(),
    fetchTrends(),
    fetchSkillsGap(),
    fetchSalaries(),
    analyticsStore.getStaffGeo(100),
  ]);
};

onMounted(async () => {
  await catalogStore.getFaculties();
  await loadAll();
  await nextTick();
  mapReady.value = true;
});
</script>
