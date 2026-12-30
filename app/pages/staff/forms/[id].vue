<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <NuxtLink
          to="/staff/forms"
          class="ui-btn-secondary px-3 py-1.5 text-xs"
        >
          <ArrowLeft class="size-3.5" :stroke-width="2" />
          Formularios
        </NuxtLink>

        <div>
          <h2 class="text-lg font-bold tracking-tight text-ink">
            {{ analytics?.title || currentForm?.title || "Resultados de formulario" }}
          </h2>
          <p class="text-xs text-ink-muted">
            {{ analytics?.formTypeName || currentForm?.formTypeName || "" }}
            <span v-if="analytics?.statusName || currentForm?.statusName">
              · Estatus: {{ analytics?.statusName || currentForm?.statusName }}
            </span>
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="ui-btn-secondary px-3 py-2 text-xs"
          @click="openEditModal"
        >
          <Pencil class="size-3.5" :stroke-width="2" />
          Editar
        </button>

        <button
          v-if="(analytics?.statusName || currentForm?.statusName) === 'activo'"
          type="button"
          class="ui-btn-secondary px-3 py-2 text-xs"
          @click="assignModalOpen = true"
        >
          <UserPlus class="size-3.5" :stroke-width="2" />
          Asignar
        </button>

        <button
          type="button"
          class="ui-btn-secondary px-3 py-2 text-xs"
          :disabled="analyticsLoading || submissionsLoading"
          @click="refreshAll"
        >
          <RefreshCw
            class="size-3.5"
            :class="analyticsLoading || submissionsLoading ? 'animate-spin' : ''"
            :stroke-width="2"
          />
          Actualizar
        </button>
      </div>
    </div>

    <div class="flex items-center gap-2 border-b border-border">
      <button
        type="button"
        class="border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors"
        :class="
          activeTab === 'analytics'
            ? 'border-brand-primary text-brand-primary'
            : 'border-transparent text-ink-muted hover:text-ink'
        "
        @click="activeTab = 'analytics'"
      >
        Estadísticas agregadas
      </button>
      <button
        type="button"
        class="border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors"
        :class="
          activeTab === 'submissions'
            ? 'border-brand-primary text-brand-primary'
            : 'border-transparent text-ink-muted hover:text-ink'
        "
        @click="switchToSubmissions"
      >
        Respuestas ({{ analytics?.totalSubmissions ?? submissionsPagination.total }})
      </button>
    </div>

    <div v-if="activeTab === 'analytics'" class="space-y-5">
      <div
        v-if="analyticsLoading && !analytics"
        class="rounded-2xl border border-border bg-surface py-14 text-center text-xs text-ink-muted"
      >
        Calculando estadísticas del formulario...
      </div>

      <template v-else-if="analytics">
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div class="rounded-2xl border border-border bg-surface p-4">
            <p class="text-[11px] font-medium text-ink-muted">Total envíos</p>
            <p class="mt-1 text-2xl font-bold tabular-nums text-brand-primary">
              {{ analytics.totalSubmissions }}
            </p>
          </div>

          <div class="rounded-2xl border border-border bg-surface p-4">
            <p class="text-[11px] font-medium text-ink-muted">
              Respondientes únicos
            </p>
            <p class="mt-1 text-2xl font-bold tabular-nums text-ink">
              {{ analytics.uniqueRespondents }}
            </p>
          </div>

          <div class="rounded-2xl border border-border bg-surface p-4">
            <p class="text-[11px] font-medium text-ink-muted">
              Asignaciones completadas
            </p>
            <p class="mt-1 text-2xl font-bold tabular-nums text-ink">
              {{ analytics.assignedCompleted }} / {{ analytics.assignedTotal }}
            </p>
          </div>

          <div class="rounded-2xl border border-border bg-surface p-4">
            <p class="text-[11px] font-medium text-ink-muted">
              Tasa de completado
            </p>
            <p class="mt-1 text-2xl font-bold tabular-nums text-brand-accent">
              {{ analytics.completionRate.toFixed(1) }}%
            </p>
          </div>
        </div>

        <div
          v-if="analytics.questions.length === 0"
          class="rounded-2xl border border-border bg-surface py-12 text-center text-xs text-ink-muted"
        >
          No hay preguntas disponibles para graficar.
        </div>

        <div v-else class="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div
            v-for="q in analytics.questions"
            :key="q.questionId"
            class="space-y-3 rounded-2xl border border-border bg-surface p-5"
          >
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="text-sm font-bold text-ink">
                  {{ q.order }}. {{ q.prompt }}
                </p>
                <p class="mt-0.5 text-[11px] text-ink-muted">
                  {{ q.questionTypeName }} · {{ q.totalAnswers }} respuestas
                  <span v-if="!q.active"> · Inactiva</span>
                </p>
              </div>
            </div>

            <div
              v-if="q.totalAnswers === 0"
              class="rounded-xl border border-border bg-canvas py-6 text-center text-xs text-ink-muted"
            >
              Aún sin respuestas en esta pregunta.
            </div>

            <template v-else-if="q.options.length > 0">
              <AtomsLazyApexChart
                type="bar"
                :height="Math.max(180, q.options.length * 42)"
                :options="optionChartOptions(q)"
                :series="optionChartSeries(q)"
              />
            </template>

            <template v-else-if="q.booleanStats">
              <AtomsLazyApexChart
                type="donut"
                :height="220"
                :options="booleanChartOptions"
                :series="[q.booleanStats.trueCount, q.booleanStats.falseCount]"
              />
            </template>

            <template v-else-if="q.numericStats">
              <div class="grid grid-cols-3 gap-2">
                <div class="rounded-xl border border-border bg-canvas p-2.5 text-center">
                  <span class="block text-[10px] text-ink-muted">Promedio</span>
                  <span class="text-base font-bold text-brand-primary">
                    {{ q.numericStats.average.toFixed(2) }}
                  </span>
                </div>
                <div class="rounded-xl border border-border bg-canvas p-2.5 text-center">
                  <span class="block text-[10px] text-ink-muted">Mínimo</span>
                  <span class="text-base font-bold text-ink">
                    {{ q.numericStats.min }}
                  </span>
                </div>
                <div class="rounded-xl border border-border bg-canvas p-2.5 text-center">
                  <span class="block text-[10px] text-ink-muted">Máximo</span>
                  <span class="text-base font-bold text-ink">
                    {{ q.numericStats.max }}
                  </span>
                </div>
              </div>

              <AtomsLazyApexChart
                v-if="q.questionTypeCode === 'rating'"
                type="bar"
                :height="190"
                :options="ratingChartOptions"
                :series="ratingChartSeries(q.numericStats.distribution)"
              />
            </template>

            <template v-else-if="q.sampleTexts.length > 0">
              <div class="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                <div
                  v-for="(sample, idx) in q.sampleTexts"
                  :key="idx"
                  class="rounded-xl border border-border bg-canvas px-3 py-2 text-xs text-ink-secondary"
                >
                  {{ sample }}
                </div>
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>

    <div v-else class="space-y-4">
      <MoleculesListSkeleton
        v-if="submissionsLoading && submissions.length === 0"
        :count="4"
      />

      <div
        v-else-if="submissions.length === 0"
        class="rounded-2xl border border-border bg-surface py-12 text-center text-xs text-ink-muted"
      >
        Aún no se han recibido respuestas para este formulario.
      </div>

      <template v-else>
        <div class="space-y-3">
          <div
            v-for="sub in submissions"
            :key="sub.id"
            class="space-y-3 rounded-2xl border border-border bg-surface p-4 text-xs"
          >
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
              <div>
                <p class="font-bold text-ink">
                  {{ sub.respondentName || sub.respondentEmail }}
                </p>
                <p class="text-[11px] text-ink-muted">
                  {{ sub.respondentEmail }} · Rol: {{ sub.respondentRole }}
                  <span v-if="sub.contextType"> · {{ sub.contextType }}</span>
                </p>
              </div>
              <span class="text-[11px] text-ink-muted">
                {{ sub.submittedAt ? formatDateTime(sub.submittedAt) : "—" }}
              </span>
            </div>

            <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div
                v-for="(ans, aIdx) in sub.answers"
                :key="`${sub.id}-${ans.questionId}-${aIdx}`"
                class="rounded-xl border border-border bg-canvas p-2.5"
              >
                <p class="text-[11px] font-semibold text-ink">
                  {{ ans.prompt }}
                </p>
                <p class="mt-0.5 text-xs text-ink-secondary">
                  {{ formatAnswerValue(ans) }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <MoleculesPageNavigator
          :page="submissionsPagination.page"
          :total-pages="submissionsPagination.totalPages"
          :total="submissionsPagination.total"
          :change-page="changeSubmissionsPage"
        />
      </template>
    </div>

    <StaffFormEditorModal
      :open="editorModalOpen"
      :form-detail="currentForm"
      @close="editorModalOpen = false"
      @saved="refreshAll"
    />

    <StaffAssignFormModal
      :open="assignModalOpen"
      :form-id="formId"
      :form-title="analytics?.title || currentForm?.title || ''"
      @close="assignModalOpen = false"
      @assigned="refreshAll"
    />
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, Pencil, RefreshCw, UserPlus } from "lucide-vue-next";

definePageMeta({
  layout: "dashboard",
  roles: ["admin", "manager", "coordinator"],
  title: "Resultados de formulario",
});

const route = useRoute();
const formStore = useFormStore();

const {
  currentForm,
  analytics,
  submissions,
  submissionsPagination,
  analyticsLoading,
  submissionsLoading,
} = storeToRefs(formStore);

const activeTab = ref<"analytics" | "submissions">("analytics");
const editorModalOpen = ref(false);
const assignModalOpen = ref(false);

const formId = computed(() => Number(route.params.id) || 0);

const booleanChartOptions = {
  labels: ["Sí", "No"],
  colors: ["#003a99", "#969696"],
  legend: { position: "bottom" },
  dataLabels: { enabled: true },
};

const ratingChartOptions = {
  chart: { toolbar: { show: false } },
  colors: ["#00b2e3"],
  plotOptions: { bar: { borderRadius: 6, columnWidth: "52%" } },
  xaxis: { categories: ["1", "2", "3", "4", "5"] },
  dataLabels: { enabled: false },
};

const ratingChartSeries = (dist: Record<string, number>) => [
  {
    name: "Respuestas",
    data: [1, 2, 3, 4, 5].map((k) => dist[String(k)] ?? 0),
  },
];

const optionChartOptions = (q: FormQuestionAnalytics) => ({
  chart: { toolbar: { show: false } },
  colors: ["#003a99"],
  plotOptions: {
    bar: { horizontal: true, borderRadius: 6, barHeight: "60%" },
  },
  xaxis: {
    categories: q.options.map((o) => o.optionText),
  },
  dataLabels: {
    enabled: true,
    formatter: (_val: number, opts: { dataPointIndex: number }) => {
      const opt = q.options[opts.dataPointIndex];
      return opt ? `${opt.count} (${opt.percentage.toFixed(0)}%)` : "";
    },
  },
});

const optionChartSeries = (q: FormQuestionAnalytics) => [
  {
    name: "Selecciones",
    data: q.options.map((o) => o.count),
  },
];

const formatAnswerValue = (ans: SubmissionAnswerDetail) => {
  if (ans.optionText) return ans.optionText;
  if (ans.boolValue !== null) return ans.boolValue ? "Sí" : "No";
  if (ans.numberValue !== null) return String(ans.numberValue);
  if (ans.dateValue) return formatDate(ans.dateValue);
  if (ans.textValue) return ans.textValue;
  return "—";
};

const switchToSubmissions = async () => {
  activeTab.value = "submissions";
  if (formId.value > 0 && submissions.value.length === 0) {
    await formStore.getFormSubmissions(formId.value, 1, 10);
  }
};

const changeSubmissionsPage = async (page: number) => {
  if (
    formId.value <= 0 ||
    submissionsLoading.value ||
    page < 1 ||
    page > submissionsPagination.value.totalPages
  ) {
    return;
  }
  await formStore.getFormSubmissions(formId.value, page, 10);
};

const openEditModal = async () => {
  if (formId.value <= 0) return;
  await formStore.getStaffFormById(formId.value);
  editorModalOpen.value = true;
};

const refreshAll = async () => {
  if (formId.value <= 0) return;
  await Promise.all([
    formStore.getStaffFormById(formId.value),
    formStore.getFormAnalytics(formId.value),
    formStore.getFormSubmissions(
      formId.value,
      submissionsPagination.value.page || 1,
      10,
    ),
  ]);
};

onMounted(async () => {
  if (formId.value > 0) {
    await Promise.all([
      formStore.getCatalogs(),
      formStore.getStaffFormById(formId.value),
      formStore.getFormAnalytics(formId.value),
    ]);
  }
});
</script>
