<template>
  <div class="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span class="text-xs font-semibold uppercase tracking-wider text-brand-accent">
          Bolsa de trabajo
        </span>
        <h1 class="mt-1 text-3xl font-extrabold tracking-tight text-ink">
          Explorar vacantes
        </h1>
        <p class="mt-1 text-sm text-ink-muted">
          Vacantes vigentes y validadas por la universidad.
        </p>
      </div>

      <NuxtLink
        v-if="authenticated"
        to="/profile"
        class="ui-btn-secondary h-9 px-4 text-xs"
      >
        Ir a mi panel
      </NuxtLink>
    </div>

    <div class="ui-workspace-card mb-6 space-y-3 p-5">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
        <MoleculesInputField
          id="publicJobsSearch"
          v-model="publicPaginated.search"
          label="Buscar"
          type="text"
          placeholder="Puesto, tecnología..."
          class-name="lg:col-span-2"
          @input="onSearchInput"
        />

        <div>
          <AtomsLabelAtom id="publicAudience" label="Audiencia" />
          <AtomsDynamicDropdown
            v-model="publicPaginated.audience"
            :options="audienceOptions"
            default-label="Todas"
            rounded-class="rounded-xl"
            @change="changePage(1)"
          />
        </div>

        <div>
          <AtomsLabelAtom id="publicModality" label="Modalidad" />
          <AtomsDynamicDropdown
            v-model="publicPaginated.modalityId"
            :options="modalityOptions"
            default-label="Todas"
            rounded-class="rounded-xl"
            @change="changePage(1)"
          />
        </div>

        <div>
          <AtomsLabelAtom id="publicJobType" label="Tipo" />
          <AtomsDynamicDropdown
            v-model="publicPaginated.typeId"
            :options="jobTypeOptions"
            default-label="Todos"
            rounded-class="rounded-xl"
            @change="changePage(1)"
          />
        </div>

        <MoleculesInputField
          id="publicMinSalary"
          v-model="minSalaryInput"
          label="Salario mínimo"
          type="number"
          min="0"
          placeholder="15000"
          @input="onMinSalaryInput"
        />
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <div class="flex flex-wrap items-center gap-2">
          <button
            v-if="!hasGeoFilter"
            type="button"
            class="ui-btn-secondary h-9 px-3.5 text-xs"
            :disabled="locating"
            @click="enableNearbyFilter"
          >
            <MapPin class="size-3.5 text-brand-accent" :stroke-width="2" />
            <span>{{ locating ? "Ubicando..." : "Cerca de mí" }}</span>
          </button>

          <template v-else>
            <div class="w-32">
              <AtomsDynamicDropdown
                v-model="publicPaginated.radiusKm"
                :options="radiusOptions"
                default-label="Radio"
                rounded-class="rounded-xl"
                @change="changePage(1)"
              />
            </div>
            <button
              type="button"
              class="ui-btn-secondary h-9 px-3 text-xs"
              @click="clearGeoFilter"
            >
              <X class="size-3.5" :stroke-width="2" />
              Quitar ubicación
            </button>
          </template>
        </div>

        <button
          type="button"
          class="text-xs font-semibold text-ink-muted hover:text-brand-primary"
          @click="resetFilters"
        >
          Limpiar filtros
        </button>
      </div>
    </div>

    <MoleculesListSkeleton
      v-if="loading && publicOffers.length === 0"
      variant="cards"
      :count="6"
      :columns="3"
    />

    <div
      v-else-if="publicOffers.length === 0"
      class="rounded-3xl border border-border bg-surface py-16 text-center"
    >
      <p class="text-sm font-semibold text-ink">
        No encontramos vacantes publicadas con esos filtros.
      </p>
      <button
        type="button"
        class="ui-btn-secondary mt-4 h-9 px-4 text-xs"
        @click="resetFilters"
      >
        Limpiar filtros
      </button>
    </div>

    <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="offer in publicOffers"
        :key="offer.id"
        :to="`/jobs/${offer.id}`"
        class="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-accent hover:shadow-ui-card"
      >
        <div>
          <div class="flex items-start gap-3">
            <div
              class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-canvas text-xs font-bold text-brand-primary"
            >
              <img
                v-if="offer.companyLogoUrl"
                :src="offer.companyLogoUrl"
                :alt="offer.companyName"
                loading="lazy"
                decoding="async"
                class="size-full object-cover"
              />
              <span v-else>{{ offer.companyName.slice(0, 2).toUpperCase() }}</span>
            </div>
            <div class="min-w-0">
              <h2 class="truncate text-sm font-bold text-ink group-hover:text-brand-primary">
                {{ offer.title }}
              </h2>
              <p class="truncate text-xs text-ink-muted">
                {{ offer.companyName }}
              </p>
            </div>
          </div>

          <div class="mt-4 flex flex-wrap gap-1.5">
            <span
              class="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-brand-primary"
            >
              {{ offer.modalityName }}
            </span>
            <span
              class="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink-secondary"
            >
              {{ offer.jobTypeName }}
            </span>
            <span
              v-if="offer.hasApplied"
              class="inline-flex items-center gap-1 rounded-full border border-tag-emerald-border bg-tag-emerald-bg px-2.5 py-1 text-[11px] font-semibold capitalize text-tag-emerald-fg"
            >
              <CheckCircle2 class="size-3" :stroke-width="2" />
              Postulado{{
                offer.postulationStatus ? ` · ${offer.postulationStatus}` : ""
              }}
            </span>
            <span
              v-else-if="offer.isSaved"
              class="inline-flex items-center gap-1 rounded-full border border-tag-sky-border bg-tag-sky-bg px-2.5 py-1 text-[11px] font-semibold text-tag-sky-fg"
            >
              <BookmarkCheck class="size-3" :stroke-width="2" />
              Guardada
            </span>
          </div>
        </div>

        <div class="mt-5 flex items-center justify-between border-t border-border pt-3.5 text-xs">
          <span class="font-bold text-brand-primary">
            {{ formatSalary(offer) }}
          </span>
          <span class="text-[11px] text-ink-muted">
            Vence: {{ offer.expirationDate }}
          </span>
        </div>
      </NuxtLink>
    </div>

    <MoleculesPageNavigator
      :total="publicPaginated.total"
      :page="publicPaginated.page"
      :total-pages="publicPaginated.totalPages"
      :change-page="changePage"
    />
  </div>
</template>

<script setup lang="ts">
import { BookmarkCheck, CheckCircle2, MapPin, X } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "default",
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();
const jobOfferStore = useJobOfferStore();
const catalogStore = useCatalogStore();

const { authenticated } = storeToRefs(authStore);
const { publicOffers, publicPaginated, loading } = storeToRefs(jobOfferStore);
const { jobModalities, jobTypes } = storeToRefs(catalogStore);

const minSalaryInput = ref<string | number>("");
const locating = ref(false);
let searchTimer: ReturnType<typeof setTimeout>;

const radiusOptions: DropdownOption[] = [
  { id: 10, label: "10 km" },
  { id: 25, label: "25 km" },
  { id: 50, label: "50 km" },
  { id: 100, label: "100 km" },
];

const hasGeoFilter = computed(
  () => publicPaginated.value.lat !== null && publicPaginated.value.lng !== null,
);

const audienceOptions: DropdownOption[] = [
  { id: "", label: "Todas" },
  { id: "student", label: "Estudiantes" },
  { id: "graduate", label: "Egresados" },
  { id: "external", label: "Externos" },
];

const modalityOptions = computed(() =>
  transformToDropdownOptions(jobModalities.value, "Todas"),
);

const jobTypeOptions = computed(() =>
  transformToDropdownOptions(jobTypes.value, "Todos"),
);

const formatSalary = (offer: JobOfferListItem) => {
  if (!offer.showSalary) return "Salario confidencial";
  if (offer.salaryMin && offer.salaryMax) {
    return `$${offer.salaryMin.toLocaleString()} - $${offer.salaryMax.toLocaleString()} ${offer.salaryCurrency}`;
  }
  if (offer.salaryMin) {
    return `Desde $${offer.salaryMin.toLocaleString()} ${offer.salaryCurrency}`;
  }
  return "A convenir";
};

const changePage = (newPage: number) => {
  if (loading.value) return;
  if (newPage < 1) return;
  if (newPage > publicPaginated.value.totalPages && newPage !== 1) return;

  publicPaginated.value.page = newPage;
  jobOfferStore.getPublicJobOffers();
};

const onSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    publicPaginated.value.page = 1;
    jobOfferStore.getPublicJobOffers();
  }, 500);
};

const onMinSalaryInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    publicPaginated.value.minSalary = minSalaryInput.value
      ? Number(minSalaryInput.value)
      : 0;
    publicPaginated.value.page = 1;
    jobOfferStore.getPublicJobOffers();
  }, 500);
};

const enableNearbyFilter = () => {
  if (!navigator.geolocation) {
    toast.error("Tu navegador no soporta geolocalización.");
    return;
  }

  locating.value = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      locating.value = false;
      publicPaginated.value.lat = Number(pos.coords.latitude.toFixed(5));
      publicPaginated.value.lng = Number(pos.coords.longitude.toFixed(5));
      publicPaginated.value.page = 1;
      jobOfferStore.getPublicJobOffers();
    },
    () => {
      locating.value = false;
      toast.error("No se pudo obtener tu ubicación.");
    },
  );
};

const clearGeoFilter = () => {
  publicPaginated.value.lat = null;
  publicPaginated.value.lng = null;
  publicPaginated.value.page = 1;
  jobOfferStore.getPublicJobOffers();
};

watch(
  () => ({
    search: publicPaginated.value.search,
    audience: publicPaginated.value.audience,
    modalityId: publicPaginated.value.modalityId,
    typeId: publicPaginated.value.typeId,
    minSalary: publicPaginated.value.minSalary,
    lat: publicPaginated.value.lat,
    lng: publicPaginated.value.lng,
    radiusKm: publicPaginated.value.radiusKm,
    page: publicPaginated.value.page,
  }),
  (val) => {
    const query: Record<string, string | number> = {};
    if (val.search) query.search = val.search;
    if (val.audience) query.audience = val.audience;
    if (val.modalityId) query.modalityId = val.modalityId;
    if (val.typeId) query.typeId = val.typeId;
    if (val.minSalary) query.minSalary = val.minSalary;
    if (val.lat !== null && val.lng !== null) {
      query.lat = val.lat;
      query.lng = val.lng;
      query.radiusKm = val.radiusKm;
    }
    if (val.page > 1) query.page = val.page;
    router.replace({ query });
  },
  { deep: true },
);

const resetFilters = () => {
  publicPaginated.value.search = "";
  publicPaginated.value.audience = "";
  publicPaginated.value.modalityId = 0;
  publicPaginated.value.typeId = 0;
  publicPaginated.value.minSalary = 0;
  publicPaginated.value.lat = null;
  publicPaginated.value.lng = null;
  publicPaginated.value.radiusKm = 25;
  minSalaryInput.value = "";
  changePage(1);
};

onMounted(async () => {
  publicPaginated.value.search =
    typeof route.query.search === "string" ? route.query.search : "";
  publicPaginated.value.audience =
    typeof route.query.audience === "string" ? route.query.audience : "";
  publicPaginated.value.modalityId = route.query.modalityId
    ? Number(route.query.modalityId)
    : 0;
  publicPaginated.value.typeId = route.query.typeId
    ? Number(route.query.typeId)
    : 0;
  publicPaginated.value.minSalary = route.query.minSalary
    ? Number(route.query.minSalary)
    : 0;
  minSalaryInput.value = publicPaginated.value.minSalary || "";
  publicPaginated.value.lat = route.query.lat ? Number(route.query.lat) : null;
  publicPaginated.value.lng = route.query.lng ? Number(route.query.lng) : null;
  publicPaginated.value.radiusKm = route.query.radiusKm
    ? Number(route.query.radiusKm)
    : 25;
  publicPaginated.value.page = route.query.page ? Number(route.query.page) : 1;
  publicPaginated.value.pageSize = 12;

  await Promise.allSettled([
    catalogStore.getJobModalities(),
    catalogStore.getJobTypes(),
    jobOfferStore.getPublicJobOffers(),
  ]);
});
</script>
