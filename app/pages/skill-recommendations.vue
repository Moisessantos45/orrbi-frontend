<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Qué aprender
        </h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          Habilidades con mayor impacto para desbloquear vacantes compatibles con tu perfil.
        </p>
      </div>

      <div class="flex flex-wrap items-end gap-2.5">
        <div class="w-40">
          <AtomsLabelAtom id="recSampleSize" label="Vacantes a analizar" />
          <AtomsDynamicDropdown
            v-model="sampleSize"
            :options="sampleSizeOptions"
            default-label="25 vacantes"
            rounded-class="rounded-xl"
            @change="fetchRecommendations"
          />
        </div>

        <div class="w-36">
          <AtomsLabelAtom id="recLimit" label="Mostrar" />
          <AtomsDynamicDropdown
            v-model="limit"
            :options="limitOptions"
            default-label="Top 10"
            rounded-class="rounded-xl"
            @change="fetchRecommendations"
          />
        </div>
      </div>
    </div>

    <div
      v-if="skillRecsLoading"
      class="ui-workspace-card py-16 text-center text-xs text-ink-muted"
    >
      Analizando vacantes compatibles con tu perfil...
    </div>

    <div
      v-else-if="skillRecommendations.recommendations.length === 0"
      class="ui-workspace-card py-16 text-center"
    >
      <GraduationCap
        class="mx-auto size-9 text-brand-accent"
        :stroke-width="1.6"
      />
      <p class="mt-3 text-sm font-semibold text-ink">
        No hay recomendaciones de habilidades disponibles por ahora
      </p>
      <p class="mt-1 text-xs text-ink-muted">
        Completa tu perfil, CV y habilidades actuales para recibir sugerencias personalizadas.
      </p>
      <NuxtLink
        to="/profile"
        class="ui-btn-primary mt-4 inline-flex h-9 px-4 text-xs"
      >
        Ir a mi perfil
      </NuxtLink>
    </div>

    <template v-else>
      <div class="ui-workspace-card space-y-3 p-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold text-ink">
              Impacto por habilidad
            </h3>
            <p class="text-xs text-ink-muted">
              Basado en las
              <strong>{{ skillRecommendations.analyzedOffers }}</strong>
              vacantes activas más cercanas a tu perfil.
            </p>
          </div>
        </div>

        <ClientOnly>
          <apexchart
            type="bar"
            height="320"
            :options="chartOptions"
            :series="chartSeries"
          />
        </ClientOnly>
      </div>

      <div class="ui-workspace-card space-y-4 p-5">
        <h3 class="text-sm font-bold text-ink">
          Habilidades recomendadas ({{ skillRecommendations.recommendations.length }})
        </h3>

        <div
          class="grid min-h-[24rem] max-h-[max(24rem,calc(100vh-20rem))] content-start grid-cols-1 gap-4 overflow-y-auto pr-1 md:grid-cols-2 lg:grid-cols-3"
        >
          <article
            v-for="(rec, idx) in skillRecommendations.recommendations"
            :key="rec.skillId"
            class="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-canvas p-4"
          >
            <div class="space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <span class="text-[11px] font-bold text-brand-accent">
                    #{{ idx + 1 }}
                  </span>
                  <h4 class="truncate text-sm font-bold text-ink">
                    {{ rec.skillName }}
                  </h4>
                  <p class="text-[11px] capitalize text-ink-muted">
                    {{ rec.category || "Habilidad" }}
                  </p>
                </div>

                <span
                  class="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-bold text-brand-primary"
                >
                  Impacto {{ rec.impactScore.toFixed(1) }}
                </span>
              </div>

              <div class="grid grid-cols-3 gap-2 rounded-xl border border-border bg-surface p-2.5 text-center text-[11px]">
                <div>
                  <p class="text-ink-muted">Vacantes</p>
                  <p class="font-bold text-ink">{{ rec.offersUnlocked }}</p>
                </div>
                <div>
                  <p class="text-ink-muted">Oblig.</p>
                  <p class="font-bold text-brand-primary">
                    {{ rec.mandatoryInOffers }}
                  </p>
                </div>
                <div>
                  <p class="text-ink-muted">Deseable</p>
                  <p class="font-bold text-ink-secondary">
                    {{ rec.niceToHaveInOffers }}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              class="ui-btn-secondary h-8 w-full text-xs disabled:opacity-50"
              :disabled="addingSkillId === rec.skillId"
              @click="handleAddSkillToProfile(rec)"
            >
              <Plus class="size-3.5 text-brand-primary" :stroke-width="2" />
              <span>{{
                addingSkillId === rec.skillId
                  ? "Agregando..."
                  : "Ya la domino · Agregar a mi perfil"
              }}</span>
            </button>
          </article>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { GraduationCap, Plus } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["student", "graduate", "external"],
});

const toast = useToast();
const matchStore = useMatchStore();
const candidateStore = useCandidateStore();

const { skillRecommendations, skillRecsLoading } = storeToRefs(matchStore);

const limit = ref(10);
const sampleSize = ref(25);
const addingSkillId = ref<number | null>(null);

const sampleSizeOptions: DropdownOption[] = [
  { id: 15, label: "15 vacantes" },
  { id: 25, label: "25 vacantes" },
  { id: 50, label: "50 vacantes" },
];

const limitOptions: DropdownOption[] = [
  { id: 5, label: "Top 5" },
  { id: 10, label: "Top 10" },
  { id: 20, label: "Top 20" },
  { id: 30, label: "Top 30" },
];

const chartSeries = computed(() => [
  {
    name: "Obligatoria en vacantes",
    data: skillRecommendations.value.recommendations.map(
      (r) => r.mandatoryInOffers,
    ),
  },
  {
    name: "Deseable en vacantes",
    data: skillRecommendations.value.recommendations.map(
      (r) => r.niceToHaveInOffers,
    ),
  },
]);

const chartOptions = computed(() => ({
  chart: {
    stacked: true,
    toolbar: { show: false },
    fontFamily: "inherit",
  },
  colors: ["#003a99", "#00b2e3"],
  plotOptions: {
    bar: { horizontal: true, borderRadius: 5, barHeight: "60%" },
  },
  dataLabels: { enabled: false },
  xaxis: {
    categories: skillRecommendations.value.recommendations.map(
      (r) => r.skillName,
    ),
    labels: { style: { colors: "#969696", fontSize: "11px" } },
  },
  yaxis: {
    labels: { style: { colors: "#969696", fontSize: "11px" } },
  },
  grid: { borderColor: "#e5e7eb", strokeDashArray: 4 },
  legend: { position: "top", horizontalAlign: "left", fontSize: "12px" },
}));

const fetchRecommendations = async () => {
  await matchStore.getSkillRecommendations(
    Number(limit.value) || 10,
    Number(sampleSize.value) || 25,
  );
};

const handleAddSkillToProfile = async (rec: SkillRecommendationItem) => {
  addingSkillId.value = rec.skillId;
  const res = await candidateStore.addSkill(rec.skillId, 3);
  addingSkillId.value = null;

  if (res.isSuccess) {
    toast.success(`"${rec.skillName}" agregada a tu perfil.`);
    await fetchRecommendations();
  } else {
    toast.error(res.getError?.msg || "No se pudo agregar la habilidad.");
  }
};

onMounted(() => {
  fetchRecommendations();
});
</script>
