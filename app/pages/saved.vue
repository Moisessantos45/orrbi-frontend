<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-bold tracking-tight text-ink">
        Vacantes Guardadas
      </h2>
      <p class="mt-0.5 text-xs text-ink-muted">
        Consulta rápidamente las vacantes que guardaste para postularte después.
      </p>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <MoleculesListSkeleton
        v-if="loading && saved.length === 0"
        variant="cards"
        :count="4"
        :columns="2"
      />

      <div
        v-else-if="saved.length === 0"
        class="rounded-2xl border border-border bg-canvas py-14 text-center"
      >
        <Bookmark class="mx-auto size-8 text-brand-accent" :stroke-width="1.6" />
        <p class="mt-3 text-sm font-semibold text-ink">
          Aún no tienes vacantes guardadas
        </p>
        <p class="mt-1 text-xs text-ink-muted">
          Guarda ofertas desde tu feed de recomendaciones o desde el explorador.
        </p>
        <div class="mt-4 flex justify-center gap-2">
          <NuxtLink to="/feed" class="ui-btn-primary h-9 px-4 text-xs">
            Ir a Para ti
          </NuxtLink>
          <NuxtLink to="/jobs" class="ui-btn-secondary h-9 px-4 text-xs">
            Explorar vacantes
          </NuxtLink>
        </div>
      </div>

      <div
        v-else
        class="grid min-h-[26rem] max-h-[max(26rem,calc(100vh-17rem))] content-start grid-cols-1 gap-4 overflow-y-auto pr-1 md:grid-cols-2"
      >
        <article
          v-for="item in saved"
          :key="item.id"
          class="flex flex-col justify-between rounded-2xl border border-border bg-canvas p-5 transition-colors hover:border-brand-accent/70"
        >
          <div>
            <div class="flex items-start gap-3">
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
                  :to="{ path: `/jobs/${item.id}`, query: { from: 'saved' } }"
                  class="block truncate text-sm font-bold text-ink hover:text-brand-primary"
                >
                  {{ item.title }}
                </NuxtLink>
                <p class="truncate text-xs text-ink-muted">
                  {{ item.companyName }}
                </p>
              </div>
            </div>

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
                v-if="item.hasApplied"
                class="inline-flex items-center gap-1 rounded-full border border-tag-emerald-border bg-tag-emerald-bg px-2.5 py-1 text-[11px] font-semibold capitalize text-tag-emerald-fg"
              >
                <CheckCircle2 class="size-3" :stroke-width="2" />
                Postulado{{
                  item.postulationStatus ? ` · ${item.postulationStatus}` : ""
                }}
              </span>
            </div>

            <p class="mt-3 text-[11px] text-ink-muted">
              Guardada: {{ formatDateTime(item.savedAt) }} · Vence:
              {{ item.expirationDate }}
            </p>
          </div>

          <div class="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3.5">
            <button
              type="button"
              class="ui-btn-secondary h-9 px-3 text-xs text-ink-muted hover:border-tag-red-border hover:text-tag-red-fg"
              :disabled="actionLoading"
              @click="handleRemove(item.id)"
            >
              <Trash2 class="size-3.5" :stroke-width="1.9" />
              Quitar
            </button>

            <div class="flex items-center gap-2">
              <NuxtLink
                :to="{ path: `/jobs/${item.id}`, query: { from: 'saved' } }"
                class="ui-btn-secondary h-9 px-3.5 text-xs"
              >
                Detalle
              </NuxtLink>
              <span
                v-if="item.hasApplied"
                class="inline-flex h-9 items-center gap-1.5 rounded-xl border border-tag-emerald-border bg-tag-emerald-bg px-3.5 text-xs font-semibold capitalize text-tag-emerald-fg"
              >
                <CheckCircle2 class="size-3.5" :stroke-width="2" />
                Postulado
              </span>
              <button
                v-else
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
        :total="savedPaginated.total"
        :page="savedPaginated.page"
        :total-pages="savedPaginated.totalPages"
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
  </div>
</template>

<script setup lang="ts">
import { Bookmark, CheckCircle2, Trash2 } from "lucide-vue-next";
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
const { saved, savedPaginated, loading, actionLoading } =
  storeToRefs(matchStore);

const applyModalOpen = ref(false);
const applyTarget = reactive({ id: 0, title: "" });

const openApplyModal = (item: SavedJobOfferItem) => {
  applyTarget.id = item.id;
  applyTarget.title = item.title;
  applyModalOpen.value = true;
};

const handleApplied = (jobOfferId: number) => {
  const target = saved.value.find((item) => item.id === jobOfferId);
  if (target) {
    target.hasApplied = true;
    if (!target.postulationStatus) {
      target.postulationStatus = "pendiente";
    }
  }
};

const formatSalary = (item: SavedJobOfferItem) => {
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
  if (newPage > savedPaginated.value.totalPages && newPage !== 1) return;

  savedPaginated.value.page = newPage;
  matchStore.getSaved();
};

watch(
  () => savedPaginated.value.page,
  (page) => {
    const query: Record<string, string | number> = {};
    if (page > 1) query.page = page;
    router.replace({ query });
  },
);

const handleRemove = async (jobOfferId: number) => {
  const res = await matchStore.registerInteraction(jobOfferId, "dismiss");
  if (res.isSuccess) {
    toast.info("Vacante eliminada de guardadas.");
  } else {
    toast.error(res.getError?.msg || "No se pudo quitar la vacante.");
  }
};

onMounted(() => {
  savedPaginated.value.page = route.query.page ? Number(route.query.page) : 1;
  matchStore.getSaved();
});
</script>
