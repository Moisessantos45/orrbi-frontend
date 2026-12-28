<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Mis Postulaciones
        </h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          Consulta el avance de tus procesos activos y retira postulaciones si
          lo necesitas.
        </p>
      </div>

      <div class="w-48">
        <AtomsDynamicDropdown
          v-model="myPaginated.statusId"
          :options="statusFilterOptions"
          default-label="Todos los estatus"
          rounded-class="rounded-xl"
          @change="changePage(1)"
        />
      </div>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <MoleculesListSkeleton
        v-if="loading && myPostulations.length === 0"
        variant="cards"
        :count="4"
        :columns="2"
      />

      <div
        v-else-if="myPostulations.length === 0"
        class="rounded-2xl border border-border bg-canvas py-14 text-center"
      >
        <ClipboardList class="mx-auto size-8 text-brand-accent" :stroke-width="1.6" />
        <p class="mt-3 text-sm font-semibold text-ink">
          Aún no tienes postulaciones registradas
        </p>
        <p class="mt-1 text-xs text-ink-muted">
          Explora tu feed personalizado y postúlate a las vacantes que mejor
          encajen contigo.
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
        class="grid min-h-104 max-h-[max(26rem,calc(100vh-17rem))] content-start grid-cols-1 gap-4 overflow-y-auto pr-1 md:grid-cols-2"
      >
        <article
          v-for="item in myPostulations"
          :key="item.id"
          class="flex flex-col justify-between rounded-2xl border border-border bg-canvas p-5"
        >
          <div>
            <div class="flex items-start justify-between gap-3">
              <div class="flex min-w-0 items-center gap-3">
                <div
                  class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface text-xs font-bold text-brand-primary"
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
                    :to="`/jobs/${item.jobOfferId}`"
                    class="block truncate text-sm font-bold text-ink hover:text-brand-primary"
                  >
                    {{ item.jobOfferTitle }}
                  </NuxtLink>
                  <p class="truncate text-xs text-ink-muted">
                    {{ item.companyName }}
                  </p>
                </div>
              </div>

              <span
                class="shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                :class="statusBadgeClass(item.statusName)"
              >
                {{ item.statusName }}
              </span>
            </div>

            <div class="mt-3 space-y-1.5 text-xs text-ink-muted">
              <p>
                Postulado: {{ formatDateTime(item.createdAt) }}
                <span v-if="item.offerStatusName" class="capitalize">
                  · Vacante: {{ item.offerStatusName }}
                </span>
                <span v-if="item.offerExpirationDate">
                  · Vence: {{ item.offerExpirationDate }}
                </span>
              </p>
              <p v-if="item.rating" class="font-semibold text-brand-primary">
                Calificación de la empresa: {{ item.rating }} / 5
              </p>
            </div>

            <p
              v-if="item.rejectReason"
              class="mt-3 rounded-xl border border-tag-red-border bg-tag-red-bg px-3.5 py-2.5 text-xs text-tag-red-fg"
            >
              Motivo: {{ item.rejectReason }}
            </p>
            <p
              v-else-if="item.reviewNotes"
              class="mt-3 rounded-xl border border-tag-sky-border bg-tag-sky-bg px-3.5 py-2.5 text-xs text-tag-sky-fg"
            >
              Feedback: {{ item.reviewNotes }}
            </p>
          </div>

          <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5">
            <div class="flex flex-wrap items-center gap-2">
              <NuxtLink
                :to="`/jobs/${item.jobOfferId}`"
                class="ui-btn-secondary h-9 px-3.5 text-xs"
              >
                Ver vacante
              </NuxtLink>
              <button
                type="button"
                class="ui-btn-secondary h-9 px-3 text-xs"
                @click="openLogsModal(item)"
              >
                <History class="size-3.5" :stroke-width="1.8" />
                Seguimiento
              </button>
              <button
                v-if="item.canReview && !item.hasReviewed"
                type="button"
                class="ui-btn-secondary h-9 border-brand-accent/50 px-3 text-xs text-brand-primary hover:bg-accent-soft"
                @click="openReviewModal(item)"
              >
                <Star class="size-3.5 text-brand-accent" :stroke-width="2" />
                Evaluar
              </button>
              <span
                v-else-if="item.hasReviewed"
                class="inline-flex h-9 items-center gap-1 rounded-xl border border-tag-emerald-border bg-tag-emerald-bg px-3 text-xs font-semibold text-tag-emerald-fg"
              >
                <CheckCircle2 class="size-3.5" :stroke-width="2" />
                Evaluada
              </span>
            </div>

            <button
              v-if="canWithdraw(item.statusName)"
              type="button"
              class="ui-btn-secondary h-9 border-tag-red-border px-3.5 text-xs font-semibold text-tag-red-fg hover:bg-tag-red-bg disabled:opacity-50"
              :disabled="actionLoading"
              @click="handleWithdraw(item.id)"
            >
              Retirar
            </button>
          </div>
        </article>
      </div>

      <MoleculesPageNavigator
        :total="myPaginated.total"
        :page="myPaginated.page"
        :total-pages="myPaginated.totalPages"
        :change-page="changePage"
      />
    </div>

    <PostulationStatusLogsModal
      :open="logsModalOpen"
      :title="selectedForLogs?.jobOfferTitle || ''"
      :loading="logsLoading"
      :logs="statusLogs"
      :pagination="logsPaginated"
      @close="logsModalOpen = false"
      @change-page="changeLogsPage"
    />

    <PostulationReviewModal
      :open="reviewModalOpen"
      :postulation-id="selectedForReview?.id ?? 0"
      :job-title="selectedForReview?.jobOfferTitle || ''"
      @close="reviewModalOpen = false"
      @reviewed="handleReviewed"
    />
  </div>
</template>

<script setup lang="ts">
import { CheckCircle2, ClipboardList, History, Star } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["student", "graduate", "external"],
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const postulationStore = usePostulationStore();
const {
  myPostulations,
  myPaginated,
  statusLogs,
  logsPaginated,
  loading,
  actionLoading,
  logsLoading,
} = storeToRefs(postulationStore);

const logsModalOpen = ref(false);
const selectedForLogs = ref<CandidatePostulationItem | null>(null);
const reviewModalOpen = ref(false);
const selectedForReview = ref<CandidatePostulationItem | null>(null);

const statusFilterOptions: DropdownOption[] = [
  { id: 0, label: "Todos los estatus" },
  { id: 1, label: "Pendiente" },
  { id: 2, label: "En revisión" },
  { id: 3, label: "Entrevista" },
  { id: 4, label: "Aceptada" },
  { id: 5, label: "Rechazada" },
  { id: 6, label: "Retirada" },
];

const canWithdraw = (statusName: string) =>
  ["pendiente", "en_revision", "entrevista"].includes(statusName.toLowerCase());

const openReviewModal = (item: CandidatePostulationItem) => {
  selectedForReview.value = item;
  reviewModalOpen.value = true;
};

const handleReviewed = (postulationId: number) => {
  const target = myPostulations.value.find((item) => item.id === postulationId);
  if (target) {
    target.hasReviewed = true;
    target.canReview = false;
  }
};

const statusBadgeClass = (statusName: string) => {
  const s = statusName.toLowerCase();
  if (s === "aceptada") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  if (s === "entrevista" || s === "en_revision") {
    return "border-tag-sky-border bg-tag-sky-bg text-tag-sky-fg";
  }
  if (s === "pendiente") {
    return "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg";
  }
  return "border-tag-red-border bg-tag-red-bg text-tag-red-fg";
};

const changePage = (newPage: number) => {
  if (loading.value) return;
  if (newPage < 1) return;
  if (newPage > myPaginated.value.totalPages && newPage !== 1) return;

  myPaginated.value.page = newPage;
  postulationStore.getMyPostulations();
};

watch(
  () => ({
    statusId: myPaginated.value.statusId,
    page: myPaginated.value.page,
  }),
  (val) => {
    const query: Record<string, string | number> = {};
    if (val.statusId) query.statusId = val.statusId;
    if (val.page > 1) query.page = val.page;
    router.replace({ query });
  },
  { deep: true },
);

const openLogsModal = async (item: CandidatePostulationItem) => {
  selectedForLogs.value = item;
  logsModalOpen.value = true;
  await postulationStore.getPostulationStatusLogs(item.id, 1, 10);
};

const changeLogsPage = async (page: number) => {
  if (!selectedForLogs.value) return;
  await postulationStore.getPostulationStatusLogs(
    selectedForLogs.value.id,
    page,
    10,
  );
};

const handleWithdraw = async (id: number) => {
  const res = await postulationStore.withdraw(id);
  if (res.isSuccess) {
    toast.success(res.getMessage || "Postulación retirada exitosamente.");
    await postulationStore.getMyPostulations();
  } else {
    toast.error(res.getError?.msg || "No se pudo retirar la postulación.");
  }
};

onMounted(() => {
  myPaginated.value.statusId = route.query.statusId
    ? Number(route.query.statusId)
    : 0;
  myPaginated.value.page = route.query.page ? Number(route.query.page) : 1;
  postulationStore.getMyPostulations();
});
</script>
