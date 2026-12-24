<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <NuxtLink
          to="/company/jobs"
          class="ui-btn-secondary size-9 p-0 text-ink-secondary hover:text-brand-primary"
          title="Volver a Mis vacantes"
        >
          <ArrowLeft class="size-4" :stroke-width="2" />
        </NuxtLink>
        <div>
          <h2 class="text-xl font-bold tracking-tight text-ink">
            Postulantes
          </h2>
          <p class="mt-0.5 text-xs text-ink-muted">
            {{ currentOffer.title || `Vacante #${jobOfferId}` }}
          </p>
        </div>
      </div>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
        <MoleculesInputField
          id="searchApplicants"
          v-model="offerPaginated.search"
          label="Buscar postulante"
          type="text"
          placeholder="Nombre o correo..."
          @input="onSearchInput"
        />

        <div>
          <AtomsLabelAtom id="filterApplicantStatus" label="Estatus" />
          <AtomsDynamicDropdown
            v-model="offerPaginated.statusId"
            :options="statusFilterOptions"
            default-label="Todos los estatus"
            rounded-class="rounded-xl"
            @change="changePage(1)"
          />
        </div>
      </div>

      <div v-if="loading" class="py-10 text-center text-xs text-ink-muted">
        Cargando postulantes...
      </div>

      <div
        v-else-if="offerPostulations.length === 0"
        class="rounded-2xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
      >
        No hay postulantes registrados con estos filtros.
      </div>

      <div v-else class="space-y-3">
        <div class="hidden max-h-[calc(100vh-21rem)] overflow-y-auto md:block">
          <table class="w-full text-left text-xs">
            <thead class="sticky top-0 z-10 bg-surface">
              <tr class="border-b border-border text-[11px] uppercase tracking-wider text-ink-muted">
                <th class="px-3 py-3 font-semibold">Candidato</th>
                <th class="px-3 py-3 font-semibold">Tipo</th>
                <th class="px-3 py-3 font-semibold">CV / Carta</th>
                <th class="px-3 py-3 font-semibold">Estatus / Rating</th>
                <th class="px-3 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="item in offerPostulations"
                :key="item.id"
                class="transition-colors hover:bg-canvas/70"
              >
                <td class="px-3 py-3">
                  <p class="font-semibold text-ink">
                    {{ `${item.firstName} ${item.lastName}`.trim() || "Sin nombre" }}
                  </p>
                  <p class="text-[11px] text-ink-muted">{{ item.email }}</p>
                </td>
                <td class="px-3 py-3 capitalize text-ink-secondary">
                  {{ item.candidateType }}
                </td>
                <td class="px-3 py-3">
                  <div class="flex flex-col gap-1">
                    <a
                      v-if="item.curriculumVitaeUrl"
                      :href="item.curriculumVitaeUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center gap-1 font-semibold text-brand-primary hover:text-brand-accent hover:underline"
                    >
                      <FileText class="size-3.5" :stroke-width="2" />
                      Ver CV (PDF)
                    </a>
                    <p
                      v-if="item.coverLetter"
                      class="max-w-xs truncate text-[11px] text-ink-muted"
                      :title="item.coverLetter"
                    >
                      {{ item.coverLetter }}
                    </p>
                  </div>
                </td>
                <td class="px-3 py-3">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span
                      class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                      :class="statusBadgeClass(item.statusName)"
                    >
                      {{ item.statusName }}
                    </span>
                    <span
                      v-if="item.rating"
                      class="text-[11px] font-bold text-brand-primary"
                    >
                      ★ {{ item.rating }}/5
                    </span>
                  </div>
                </td>
                <td class="px-3 py-3 text-right">
                  <button
                    v-if="item.statusName.toLowerCase() !== 'retirada'"
                    type="button"
                    class="ui-btn-primary h-8 px-3.5 text-xs"
                    @click="openReviewModal(item)"
                  >
                    Gestionar
                  </button>
                  <span v-else class="text-[11px] text-ink-muted">
                    Retirada
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid max-h-[calc(100vh-21rem)] grid-cols-1 gap-3 overflow-y-auto md:hidden">
          <div
            v-for="item in offerPostulations"
            :key="item.id"
            class="space-y-3 rounded-2xl border border-border bg-canvas p-4"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-ink">
                  {{ `${item.firstName} ${item.lastName}`.trim() || "Sin nombre" }}
                </p>
                <p class="truncate text-xs text-ink-muted">{{ item.email }}</p>
              </div>
              <span
                class="shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                :class="statusBadgeClass(item.statusName)"
              >
                {{ item.statusName }}
              </span>
            </div>

            <p v-if="item.coverLetter" class="text-xs text-ink-secondary">
              {{ item.coverLetter }}
            </p>

            <div class="flex items-center gap-2 pt-1">
              <a
                v-if="item.curriculumVitaeUrl"
                :href="item.curriculumVitaeUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="ui-btn-secondary h-9 flex-1 text-xs"
              >
                <FileText class="size-3.5 text-brand-primary" :stroke-width="2" />
                Ver CV
              </a>
              <button
                v-if="item.statusName.toLowerCase() !== 'retirada'"
                type="button"
                class="ui-btn-primary h-9 flex-1 text-xs"
                @click="openReviewModal(item)"
              >
                Gestionar
              </button>
            </div>
          </div>
        </div>
      </div>

      <MoleculesPageNavigator
        :total="offerPaginated.total"
        :page="offerPaginated.page"
        :total-pages="offerPaginated.totalPages"
        :change-page="changePage"
      />
    </div>

    <MoleculesBaseModal
      :hidden="reviewModalOpen"
      :title="`Gestionar postulación: ${selectedApplicantName}`"
      confirm-label="Guardar cambios"
      width="500px"
      :disabled="actionLoading"
      @cancel="reviewModalOpen = false"
      @confirm="handleSubmitReview"
    >
      <div class="space-y-4">
        <div
          v-if="selectedItem?.coverLetter"
          class="rounded-xl border border-border bg-canvas p-3.5 text-xs text-ink-secondary"
        >
          <p class="mb-1 text-[11px] font-semibold text-ink">
            Carta de presentación
          </p>
          <p>{{ selectedItem.coverLetter }}</p>
        </div>

        <div>
          <AtomsLabelAtom id="applicantNewStatus" label="Nuevo estatus" />
          <AtomsDynamicDropdown
            v-model="reviewStatus"
            :options="reviewStatusOptions"
            default-label="Selecciona estatus"
            rounded-class="rounded-xl"
          />
        </div>

        <div>
          <AtomsLabelAtom id="applicantRating" label="Calificación (opcional)" />
          <AtomsDynamicDropdown
            v-model="reviewRating"
            :options="ratingOptions"
            default-label="Sin calificación"
            rounded-class="rounded-xl"
          />
        </div>

        <div v-if="reviewStatus === 'rechazada'">
          <AtomsLabelAtom
            id="applicantRejectReason"
            label="Motivo de rechazo (obligatorio)"
          />
          <textarea
            id="applicantRejectReason"
            v-model="reviewRejectReason"
            rows="3"
            placeholder="Indica el motivo de rechazo para el candidato..."
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>
      </div>
    </MoleculesBaseModal>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, FileText } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["company"],
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const jobOfferStore = useJobOfferStore();
const postulationStore = usePostulationStore();

const { currentOffer } = storeToRefs(jobOfferStore);
const { offerPostulations, offerPaginated, loading, actionLoading } =
  storeToRefs(postulationStore);

const jobOfferId = computed(() => Number(route.params.id) || 0);
let searchTimer: ReturnType<typeof setTimeout>;

const selectedItem = ref<JobOfferPostulationItem | null>(null);
const reviewModalOpen = ref(false);
const reviewStatus = ref("en_revision");
const reviewRating = ref(0);
const reviewRejectReason = ref("");

const selectedApplicantName = computed(() => {
  if (!selectedItem.value) return "";
  return (
    `${selectedItem.value.firstName} ${selectedItem.value.lastName}`.trim() ||
    selectedItem.value.email
  );
});

const statusFilterOptions: DropdownOption[] = [
  { id: 0, label: "Todos los estatus" },
  { id: 1, label: "Pendiente" },
  { id: 2, label: "En revisión" },
  { id: 3, label: "Entrevista" },
  { id: 4, label: "Aceptada" },
  { id: 5, label: "Rechazada" },
  { id: 6, label: "Retirada" },
];

const reviewStatusOptions: DropdownOption[] = [
  { id: "en_revision", label: "En revisión" },
  { id: "entrevista", label: "Entrevista" },
  { id: "aceptada", label: "Aceptada" },
  { id: "rechazada", label: "Rechazada" },
];

const ratingOptions: DropdownOption[] = [
  { id: 0, label: "Sin calificación" },
  { id: 1, label: "1 - Bajo" },
  { id: 2, label: "2 - Regular" },
  { id: 3, label: "3 - Bueno" },
  { id: 4, label: "4 - Muy bueno" },
  { id: 5, label: "5 - Excelente" },
];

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
  if (loading.value || !jobOfferId.value) return;
  if (newPage < 1) return;
  if (newPage > offerPaginated.value.totalPages && newPage !== 1) return;

  offerPaginated.value.page = newPage;
  postulationStore.getJobOfferPostulations(jobOfferId.value);
};

const onSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    offerPaginated.value.page = 1;
    if (jobOfferId.value) {
      postulationStore.getJobOfferPostulations(jobOfferId.value);
    }
  }, 500);
};

watch(
  () => ({
    search: offerPaginated.value.search,
    statusId: offerPaginated.value.statusId,
    page: offerPaginated.value.page,
  }),
  (val) => {
    const query: Record<string, string | number> = {};
    if (val.search) query.search = val.search;
    if (val.statusId) query.statusId = val.statusId;
    if (val.page > 1) query.page = val.page;
    router.replace({ query });
  },
  { deep: true },
);

const openReviewModal = (item: JobOfferPostulationItem) => {
  selectedItem.value = item;
  reviewStatus.value =
    item.statusName.toLowerCase() === "pendiente"
      ? "en_revision"
      : item.statusName.toLowerCase();
  reviewRating.value = item.rating ?? 0;
  reviewRejectReason.value = item.rejectReason || "";
  reviewModalOpen.value = true;
};

const handleSubmitReview = async () => {
  if (!selectedItem.value) return;

  if (reviewStatus.value === "rechazada" && !reviewRejectReason.value.trim()) {
    toast.error("El motivo de rechazo es obligatorio.");
    return;
  }

  const res = await postulationStore.updatePostulationStatus(
    selectedItem.value.id,
    {
      statusName: reviewStatus.value,
      rejectReason:
        reviewStatus.value === "rechazada" ? reviewRejectReason.value : "",
      rating: reviewRating.value > 0 ? reviewRating.value : null,
    },
  );

  if (res.isSuccess) {
    reviewModalOpen.value = false;
    toast.success(res.getMessage || "Estatus actualizado exitosamente.");
    if (jobOfferId.value) {
      await postulationStore.getJobOfferPostulations(jobOfferId.value);
    }
  } else {
    toast.error(res.getError?.msg || "No se pudo actualizar la postulación.");
  }
};

onMounted(async () => {
  if (!jobOfferId.value) return;
  offerPaginated.value.search =
    typeof route.query.search === "string" ? route.query.search : "";
  offerPaginated.value.statusId = route.query.statusId
    ? Number(route.query.statusId)
    : 0;
  offerPaginated.value.page = route.query.page ? Number(route.query.page) : 1;

  await Promise.allSettled([
    jobOfferStore.getJobOfferById(jobOfferId.value),
    postulationStore.getJobOfferPostulations(jobOfferId.value),
  ]);
});
</script>
