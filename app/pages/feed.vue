<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Recomendadas para ti
        </h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          Vacantes ordenadas por afinidad según tu perfil, habilidades, idiomas
          y preferencias.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div v-if="hasGeoFilter" class="w-36">
          <AtomsDynamicDropdown
            v-model="feedPaginated.radiusKm"
            :options="radiusOptions"
            default-label="Radio"
            rounded-class="rounded-xl"
            @change="changePage(1)"
          />
        </div>

        <button
          v-if="!hasGeoFilter"
          type="button"
          class="ui-btn-secondary h-10 px-4 text-xs"
          :disabled="locating"
          @click="enableNearbyFilter"
        >
          <MapPin class="size-4 text-brand-accent" :stroke-width="2" />
          <span>{{ locating ? "Ubicando..." : "Cerca de mí" }}</span>
        </button>

        <button
          v-else
          type="button"
          class="ui-btn-secondary h-10 px-3.5 text-xs"
          @click="clearGeoFilter"
        >
          <X class="size-3.5" :stroke-width="2" />
          Quitar ubicación
        </button>
      </div>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <MoleculesListSkeleton
        v-if="loading && feed.length === 0"
        variant="cards"
        :count="4"
        :columns="2"
      />

      <div
        v-else-if="feed.length === 0"
        class="rounded-2xl border border-border bg-canvas py-14 text-center"
      >
        <Sparkles class="mx-auto size-8 text-brand-accent" :stroke-width="1.6" />
        <p class="mt-3 text-sm font-semibold text-ink">
          No hay recomendaciones nuevas por ahora
        </p>
        <p class="mt-1 text-xs text-ink-muted">
          Completa tus habilidades e idiomas en tu perfil o explora todas las
          vacantes públicas.
        </p>
        <div class="mt-4 flex justify-center gap-2">
          <NuxtLink to="/jobs" class="ui-btn-primary h-9 px-4 text-xs">
            Explorar vacantes
          </NuxtLink>
          <NuxtLink to="/profile" class="ui-btn-secondary h-9 px-4 text-xs">
            Mejorar perfil
          </NuxtLink>
        </div>
      </div>

      <div
        v-else
        class="grid min-h-[26rem] max-h-[max(26rem,calc(100vh-17rem))] content-start grid-cols-1 gap-4 overflow-y-auto pr-1 lg:grid-cols-2"
      >
        <article
          v-for="item in feed"
          :key="item.id"
          class="flex flex-col justify-between rounded-2xl border border-border bg-canvas p-5 transition-colors hover:border-brand-accent/70"
        >
          <div>
            <div class="flex items-start justify-between gap-3">
              <div class="flex min-w-0 items-center gap-3">
                <div
                  class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface text-xs font-bold text-brand-primary"
                >
                  <img
                    v-if="item.companyLogoUrl"
                    :src="item.companyLogoUrl"
                    :alt="item.companyName"
                    loading="lazy"
                    decoding="async"
                    class="size-full object-cover"
                  />
                  <span v-else>
                    {{ item.companyName.slice(0, 2).toUpperCase() }}
                  </span>
                </div>
                <div class="min-w-0">
                  <NuxtLink
                    :to="`/jobs/${item.id}`"
                    class="block truncate text-sm font-bold text-ink hover:text-brand-primary"
                  >
                    {{ item.title }}
                  </NuxtLink>
                  <p class="truncate text-xs text-ink-muted">
                    {{ item.companyName }}
                  </p>
                </div>
              </div>

              <button
                type="button"
                class="flex shrink-0 flex-col items-center rounded-2xl border border-brand-accent/40 bg-accent-soft px-3 py-1.5 text-center transition-colors hover:border-brand-primary"
                title="Ver por qué tienes este porcentaje de compatibilidad"
                @click="openExplainModal(item)"
              >
                <span class="text-sm font-extrabold leading-none text-brand-primary">
                  {{ scoreToPercent(item.matchScore) }}%
                </span>
                <span class="mt-0.5 text-[10px] font-semibold text-brand-accent">
                  ¿Por qué?
                </span>
              </button>
            </div>

            <p class="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
              {{ item.description }}
            </p>

            <div class="mt-3 flex flex-wrap gap-1.5">
              <span
                class="rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-brand-primary"
              >
                {{ item.modalityName }}
              </span>
              <span
                class="rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-secondary"
              >
                {{ item.jobTypeName }}
              </span>
              <span
                class="rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink"
              >
                {{ formatSalary(item) }}
              </span>
              <span
                v-if="item.isSaved"
                class="inline-flex items-center gap-1 rounded-full border border-tag-sky-border bg-tag-sky-bg px-2.5 py-1 text-[11px] font-semibold text-tag-sky-fg"
              >
                <BookmarkCheck class="size-3" :stroke-width="2" />
                Guardada
              </span>
            </div>

            <div class="mt-4 grid grid-cols-4 gap-2 rounded-xl border border-border bg-surface p-2.5 text-center">
              <div>
                <p class="text-[10px] text-ink-muted">Perfil</p>
                <p class="text-xs font-bold text-ink">
                  {{ scoreToPercent(item.vectorScore) }}%
                </p>
              </div>
              <div>
                <p class="text-[10px] text-ink-muted">Skills</p>
                <p class="text-xs font-bold text-brand-primary">
                  {{ scoreToPercent(item.skillsScore) }}%
                </p>
              </div>
              <div>
                <p class="text-[10px] text-ink-muted">Idiomas</p>
                <p class="text-xs font-bold text-ink">
                  {{ scoreToPercent(item.languageScore) }}%
                </p>
              </div>
              <div>
                <p class="text-[10px] text-ink-muted">Prefs</p>
                <p class="text-xs font-bold text-brand-accent">
                  {{ scoreToPercent(item.preferenceScore) }}%
                </p>
              </div>
            </div>
          </div>

          <div class="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3.5">
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="ui-btn-secondary h-9 px-3 text-xs"
                :class="
                  item.isSaved
                    ? 'border-tag-sky-border bg-tag-sky-bg text-tag-sky-fg'
                    : ''
                "
                :disabled="actionLoading || item.isSaved"
                @click="handleSave(item.id)"
              >
                <BookmarkCheck
                  v-if="item.isSaved"
                  class="size-3.5"
                  :stroke-width="2"
                />
                <Bookmark
                  v-else
                  class="size-3.5 text-brand-primary"
                  :stroke-width="2"
                />
                {{ item.isSaved ? "Guardada" : "Guardar" }}
              </button>
              <button
                type="button"
                class="ui-btn-secondary h-9 px-3 text-xs text-ink-muted hover:border-tag-red-border hover:text-tag-red-fg"
                :disabled="actionLoading"
                @click="handleDismiss(item.id)"
              >
                <ThumbsDown class="size-3.5" :stroke-width="2" />
                Descartar
              </button>
            </div>

            <div class="flex items-center gap-2">
              <NuxtLink
                :to="`/jobs/${item.id}`"
                class="ui-btn-secondary h-9 px-3.5 text-xs"
              >
                Detalle
              </NuxtLink>
              <button
                type="button"
                class="ui-btn-primary h-9 px-4 text-xs"
                @click="openApplyModal(item)"
              >
                Postularme
              </button>
            </div>
          </div>
        </article>
      </div>

      <MoleculesPageNavigator
        :total="feedPaginated.total"
        :page="feedPaginated.page"
        :total-pages="feedPaginated.totalPages"
        :change-page="changePage"
      />
    </div>

    <PostulationApplyModal
      :open="applyModalOpen"
      :job-offer-id="applyTarget.id"
      :job-title="applyTarget.title"
      @close="applyModalOpen = false"
      @applied="handleApplied"
    />

    <MatchExplainModal
      :open="explainModalOpen"
      :job-title="explainTargetTitle"
      :loading="explainLoading"
      :explanation="explanation"
      @close="explainModalOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import {
  Bookmark,
  BookmarkCheck,
  MapPin,
  Sparkles,
  ThumbsDown,
  X,
} from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["student", "graduate", "external"],
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const matchStore = useMatchStore();
const {
  feed,
  feedPaginated,
  explanation,
  loading,
  actionLoading,
  explainLoading,
} = storeToRefs(matchStore);

const locating = ref(false);
const applyModalOpen = ref(false);
const applyTarget = reactive({ id: 0, title: "" });
const explainModalOpen = ref(false);
const explainTargetTitle = ref("");

const openExplainModal = async (item: MatchFeedItem) => {
  explainTargetTitle.value = item.title;
  explainModalOpen.value = true;
  const res = await matchStore.getMatchExplanation(item.id);
  if (!res.isSuccess) {
    toast.error(
      res.getError?.msg || "No se pudo cargar el desglose de afinidad.",
    );
  }
};

const openApplyModal = (item: MatchFeedItem) => {
  applyTarget.id = item.id;
  applyTarget.title = item.title;
  applyModalOpen.value = true;
};

const handleApplied = (jobOfferId: number) => {
  feed.value = feed.value.filter((item) => item.id !== jobOfferId);
};

const radiusOptions: DropdownOption[] = [
  { id: 10, label: "10 km" },
  { id: 25, label: "25 km" },
  { id: 50, label: "50 km" },
  { id: 100, label: "100 km" },
];

const hasGeoFilter = computed(
  () => feedPaginated.value.lat !== null && feedPaginated.value.lng !== null,
);

const formatSalary = (item: MatchFeedItem) => {
  if (!item.showSalary) return "Confidencial";
  if (item.salaryMin && item.salaryMax) {
    return `$${item.salaryMin.toLocaleString()} - $${item.salaryMax.toLocaleString()} ${item.salaryCurrency}`;
  }
  if (item.salaryMin) {
    return `Desde $${item.salaryMin.toLocaleString()} ${item.salaryCurrency}`;
  }
  return "A convenir";
};

const changePage = (newPage: number) => {
  if (loading.value) return;
  if (newPage < 1) return;
  if (newPage > feedPaginated.value.totalPages && newPage !== 1) return;

  feedPaginated.value.page = newPage;
  matchStore.getFeed();
};

watch(
  () => ({
    page: feedPaginated.value.page,
    radiusKm: feedPaginated.value.radiusKm,
    lat: feedPaginated.value.lat,
    lng: feedPaginated.value.lng,
  }),
  (val) => {
    const query: Record<string, string | number> = {};
    if (val.page > 1) query.page = val.page;
    if (val.lat !== null && val.lng !== null) {
      query.lat = val.lat;
      query.lng = val.lng;
      query.radiusKm = val.radiusKm;
    }
    router.replace({ query });
  },
  { deep: true },
);

const enableNearbyFilter = () => {
  if (!navigator.geolocation) {
    toast.error("Tu navegador no soporta geolocalización.");
    return;
  }

  locating.value = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      locating.value = false;
      feedPaginated.value.lat = Number(pos.coords.latitude.toFixed(5));
      feedPaginated.value.lng = Number(pos.coords.longitude.toFixed(5));
      feedPaginated.value.page = 1;
      matchStore.getFeed();
    },
    () => {
      locating.value = false;
      toast.error("No se pudo obtener tu ubicación.");
    },
  );
};

const clearGeoFilter = () => {
  feedPaginated.value.lat = null;
  feedPaginated.value.lng = null;
  feedPaginated.value.page = 1;
  matchStore.getFeed();
};

const handleSave = async (jobOfferId: number) => {
  const res = await matchStore.registerInteraction(jobOfferId, "save");
  if (res.isSuccess) {
    toast.success("Vacante guardada.");
  } else {
    toast.error(res.getError?.msg || "No se pudo guardar la vacante.");
  }
};

const handleDismiss = async (jobOfferId: number) => {
  const res = await matchStore.registerInteraction(jobOfferId, "dismiss");
  if (res.isSuccess) {
    toast.info("Vacante descartada de tus recomendaciones.");
  } else {
    toast.error(res.getError?.msg || "No se pudo descartar la vacante.");
  }
};

onMounted(() => {
  feedPaginated.value.page = route.query.page ? Number(route.query.page) : 1;
  feedPaginated.value.lat = route.query.lat ? Number(route.query.lat) : null;
  feedPaginated.value.lng = route.query.lng ? Number(route.query.lng) : null;
  feedPaginated.value.radiusKm = route.query.radiusKm
    ? Number(route.query.radiusKm)
    : 25;
  matchStore.getFeed();
});
</script>
