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

    <div class="ui-workspace-card mb-6 p-5">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
        <MoleculesInputField
          id="publicJobsSearch"
          v-model="searchQuery"
          label="Buscar"
          type="text"
          placeholder="Puesto, tecnología..."
          class-name="lg:col-span-2"
          @keyup.enter="applyFilters"
        />

        <div>
          <AtomsLabelAtom id="publicAudience" label="Audiencia" />
          <AtomsDynamicDropdown
            v-model="audienceFilter"
            :options="audienceOptions"
            default-label="Todas"
            rounded-class="rounded-xl"
            @change="applyFilters"
          />
        </div>

        <div>
          <AtomsLabelAtom id="publicModality" label="Modalidad" />
          <AtomsDynamicDropdown
            v-model="modalityFilter"
            :options="modalityOptions"
            default-label="Todas"
            rounded-class="rounded-xl"
            @change="applyFilters"
          />
        </div>

        <div>
          <AtomsLabelAtom id="publicJobType" label="Tipo" />
          <AtomsDynamicDropdown
            v-model="typeFilter"
            :options="jobTypeOptions"
            default-label="Todos"
            rounded-class="rounded-xl"
            @change="applyFilters"
          />
        </div>

        <button
          type="button"
          class="ui-btn-primary h-10 px-5 text-xs"
          @click="applyFilters"
        >
          Filtrar
        </button>
      </div>
    </div>

    <div v-if="loading" class="py-14 text-center text-sm text-ink-muted">
      Buscando vacantes...
    </div>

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
      :total="publicPagination.total"
      :page="publicPagination.page"
      :total-pages="publicPagination.totalPages"
      :change-page="changePage"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: "default",
});

const route = useRoute();
const authStore = useAuthStore();
const jobOfferStore = useJobOfferStore();
const catalogStore = useCatalogStore();

const { authenticated } = storeToRefs(authStore);
const { publicOffers, publicPagination, loading } = storeToRefs(jobOfferStore);
const { jobModalities, jobTypes } = storeToRefs(catalogStore);

const searchQuery = ref(
  typeof route.query.search === "string" ? route.query.search : "",
);
const audienceFilter = ref("");
const modalityFilter = ref(0);
const typeFilter = ref(0);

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

const fetchOffers = async (page = 1) => {
  await jobOfferStore.getPublicJobOffers({
    page,
    pageSize: 12,
    audience: audienceFilter.value || undefined,
    modalityId: modalityFilter.value || undefined,
    typeId: typeFilter.value || undefined,
    search: searchQuery.value,
  });
};

const applyFilters = () => fetchOffers(1);
const changePage = (page: number) => fetchOffers(page);

const resetFilters = () => {
  searchQuery.value = "";
  audienceFilter.value = "";
  modalityFilter.value = 0;
  typeFilter.value = 0;
  fetchOffers(1);
};

onMounted(async () => {
  await Promise.allSettled([
    catalogStore.getJobModalities(),
    catalogStore.getJobTypes(),
    fetchOffers(1),
  ]);
});
</script>
