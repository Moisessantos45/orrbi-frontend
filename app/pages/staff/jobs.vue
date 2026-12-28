<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-bold tracking-tight text-ink">
        Revisión de Vacantes
      </h2>
      <p class="mt-0.5 text-xs text-ink-muted">
        Aprueba, rechaza o cierra las vacantes enviadas por empresas aliadas.
      </p>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
        <MoleculesInputField
          id="searchStaffJobs"
          v-model="staffPaginated.search"
          label="Buscar vacante"
          type="text"
          placeholder="Título o palabra clave..."
          @input="onSearchInput"
        />

        <div>
          <AtomsLabelAtom id="filterStaffJobStatus" label="Estatus" />
          <AtomsDynamicDropdown
            v-model="staffPaginated.statusId"
            :options="statusFilterOptions"
            default-label="Todos los estatus"
            rounded-class="rounded-xl"
            @change="changePage(1)"
          />
        </div>
      </div>

      <MoleculesListSkeleton
        v-if="loading && staffOffers.length === 0"
        variant="table"
        :count="5"
      />

      <div
        v-else-if="staffOffers.length === 0"
        class="rounded-2xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
      >
        No se encontraron vacantes con estos filtros.
      </div>

      <div v-else class="space-y-3">
        <div class="hidden min-h-[26rem] max-h-[max(26rem,calc(100vh-17rem))] overflow-y-auto md:block">
          <table class="w-full text-left text-xs">
            <thead class="sticky top-0 z-10 bg-surface">
              <tr class="border-b border-border text-[11px] uppercase tracking-wider text-ink-muted">
                <th class="px-3 py-3 font-semibold">Vacante</th>
                <th class="px-3 py-3 font-semibold">Empresa</th>
                <th class="px-3 py-3 font-semibold">Modalidad / Tipo</th>
                <th class="px-3 py-3 font-semibold">Estatus</th>
                <th class="px-3 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="offer in staffOffers"
                :key="offer.id"
                class="transition-colors hover:bg-canvas/70"
              >
                <td class="px-3 py-3">
                  <p class="font-semibold text-ink">{{ offer.title }}</p>
                  <p class="text-[11px] text-ink-muted">
                    Vence: {{ offer.expirationDate }}
                  </p>
                </td>
                <td class="px-3 py-3 text-ink-secondary">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 text-left font-medium text-brand-primary underline-offset-2 hover:underline"
                    @click="openCompanyDetail(offer.companyId)"
                  >
                    <Building2 class="size-3.5 shrink-0" :stroke-width="1.8" />
                    <span>{{ offer.companyName }}</span>
                  </button>
                </td>
                <td class="px-3 py-3 text-ink-secondary">
                  {{ offer.modalityName }} · {{ offer.jobTypeName }}
                </td>
                <td class="px-3 py-3">
                  <span
                    class="inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                    :class="statusBadgeClass(offer.statusName)"
                  >
                    {{ offer.statusName }}
                  </span>
                </td>
                <td class="px-3 py-3">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      class="ui-btn-secondary h-8 px-3 text-xs"
                      @click="openOfferDetail(offer.id)"
                    >
                      <Eye class="size-3.5" :stroke-width="1.8" />
                      Ver detalles
                    </button>
                    <button
                      type="button"
                      class="ui-btn-secondary h-8 px-3 text-xs"
                      @click="openLogsModal(offer)"
                    >
                      <History class="size-3.5" :stroke-width="1.8" />
                      Historial
                    </button>
                    <button
                      type="button"
                      class="ui-btn-primary h-8 px-3 text-xs"
                      @click="openReviewModal(offer)"
                    >
                      Revisar
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid min-h-[22rem] max-h-[max(22rem,calc(100vh-17rem))] content-start grid-cols-1 gap-3 overflow-y-auto md:hidden">
          <div
            v-for="offer in staffOffers"
            :key="offer.id"
            class="rounded-2xl border border-border bg-canvas p-4 space-y-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-ink">
                  {{ offer.title }}
                </p>
                <p class="truncate text-xs text-ink-muted">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 font-medium text-brand-primary underline-offset-2 hover:underline"
                    @click="openCompanyDetail(offer.companyId)"
                  >
                    <Building2 class="size-3 shrink-0" :stroke-width="1.8" />
                    <span>{{ offer.companyName }}</span>
                  </button>
                </p>
              </div>
              <span
                class="shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                :class="statusBadgeClass(offer.statusName)"
              >
                {{ offer.statusName }}
              </span>
            </div>

            <p class="text-xs text-ink-secondary">
              {{ offer.modalityName }} · {{ offer.jobTypeName }} · Vence:
              {{ offer.expirationDate }}
            </p>

            <div class="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                class="ui-btn-secondary h-9 flex-1 text-xs"
                @click="openOfferDetail(offer.id)"
              >
                <Eye class="size-3.5" :stroke-width="1.8" />
                Detalles
              </button>
              <button
                type="button"
                class="ui-btn-secondary h-9 flex-1 text-xs"
                @click="openLogsModal(offer)"
              >
                <History class="size-3.5" :stroke-width="1.8" />
                Historial
              </button>
              <button
                type="button"
                class="ui-btn-primary h-9 flex-1 text-xs"
                @click="openReviewModal(offer)"
              >
                Revisar
              </button>
            </div>
          </div>
        </div>
      </div>

      <MoleculesPageNavigator
        :total="staffPaginated.total"
        :page="staffPaginated.page"
        :total-pages="staffPaginated.totalPages"
        :change-page="changePage"
      />
    </div>

    <StaffCompanyDetailModal
      :open="companyDetailModalOpen"
      :loading="companyDetailLoading"
      :company="companyDetail"
      @close="companyDetailModalOpen = false"
    />

    <StaffJobOfferDetailModal
      :open="offerDetailModalOpen"
      :loading="offerDetailLoading"
      :offer="offerDetail"
      :skills="offerSkills"
      :languages="offerLanguages"
      @close="offerDetailModalOpen = false"
    />

    <MoleculesBaseModal
      :hidden="reviewModalOpen"
      :title="`Revisar vacante: ${selectedOffer?.title || ''}`"
      confirm-label="Guardar revisión"
      width="580px"
      :disabled="subLoading"
      @cancel="reviewModalOpen = false"
      @confirm="handleSubmitReview"
    >
      <div class="space-y-4">
        <div class="rounded-2xl border border-border bg-canvas p-3.5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <AlertTriangle
                class="size-4 shrink-0"
                :class="
                  similarOffers.length > 0
                    ? 'text-tag-yellow-fg'
                    : 'text-ink-muted'
                "
                :stroke-width="2"
              />
              <span class="text-xs font-semibold text-ink">
                Posibles duplicados en esta empresa
              </span>
            </div>

            <div class="w-40">
              <AtomsDynamicDropdown
                v-model="similarThreshold"
                :options="thresholdOptions"
                default-label="Umbral"
                rounded-class="rounded-xl"
                @change="fetchSimilarOffers"
              />
            </div>
          </div>

          <div
            v-if="similarLoading"
            class="py-2 text-xs text-ink-muted"
          >
            Buscando vacantes similares...
          </div>

          <div
            v-else-if="similarOffers.length === 0"
            class="text-xs text-ink-muted"
          >
            No se detectaron vacantes duplicadas con este umbral de similitud.
          </div>

          <div v-else class="space-y-2">
            <div
              v-for="sim in similarOffers"
              :key="sim.id"
              class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-tag-yellow-border bg-tag-yellow-bg/60 px-3 py-2 text-xs"
            >
              <div class="min-w-0 flex-1">
                <p class="truncate font-semibold text-ink">
                  {{ sim.title }}
                </p>
                <p class="text-[11px] text-ink-secondary">
                  Similitud:
                  <strong>{{ Math.round(sim.similarity * 100) }}%</strong>
                  · Estatus: <span class="capitalize">{{ sim.statusName }}</span>
                  · Vence: {{ sim.expirationDate }}
                </p>
              </div>

              <button
                type="button"
                class="ui-btn-secondary h-7 shrink-0 px-2.5 text-[11px]"
                @click="openOfferDetail(sim.id)"
              >
                Ver
              </button>
            </div>
          </div>
        </div>

        <div class="rounded-2xl border border-border bg-canvas p-3.5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <ShieldCheck class="size-4 shrink-0 text-brand-primary" :stroke-width="2" />
              <span class="text-xs font-semibold text-ink">
                Viabilidad de la vacante
              </span>
            </div>

            <span
              v-if="viabilityReport"
              class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
              :class="viabilityStatusClass(viabilityReport.status)"
            >
              {{ Math.round(viabilityReport.finalScore) }}% ·
              {{ viabilityReport.status.replace(/_/g, " ") }}
            </span>
          </div>

          <div v-if="viabilityLoading" class="py-1 text-xs text-ink-muted">
            Evaluando viabilidad y benchmark Top 20...
          </div>

          <div v-else-if="viabilityReport" class="space-y-2.5 text-xs">
            <div class="grid grid-cols-2 gap-2">
              <div class="rounded-xl border border-border bg-surface p-2.5">
                <p class="text-[10px] text-ink-muted">Puntaje objetivo</p>
                <p class="font-bold text-ink">
                  {{ Math.round(viabilityReport.objectiveScore) }} / 100
                </p>
              </div>
              <div class="rounded-xl border border-border bg-surface p-2.5">
                <p class="text-[10px] text-ink-muted">Benchmark Top 20</p>
                <p class="font-bold text-brand-primary">
                  {{
                    viabilityReport.vectorBenchmark?.benchmarkActive
                      ? `${Math.round(viabilityReport.vectorBenchmark.vectorScore)}%`
                      : "En recopilación"
                  }}
                </p>
              </div>
            </div>

            <p
              v-if="viabilityReport.vectorBenchmark?.benchmarkActive"
              class="text-[11px] text-ink-muted"
            >
              Similitud mejores ({{ viabilityReport.vectorBenchmark.goodSampleCount }}):
              <strong>{{ Math.round(viabilityReport.vectorBenchmark.similarityToBest * 100) }}%</strong>
              · Peores ({{ viabilityReport.vectorBenchmark.badSampleCount }}):
              <strong>{{ Math.round(viabilityReport.vectorBenchmark.similarityToWorst * 100) }}%</strong>
            </p>

            <div
              v-if="viabilityReport.feedback.length > 0"
              class="rounded-xl border border-tag-yellow-border bg-tag-yellow-bg/60 p-2.5 text-[11px] text-tag-yellow-fg space-y-0.5"
            >
              <p v-for="(tip, idx) in viabilityReport.feedback" :key="idx">
                • {{ tip }}
              </p>
            </div>
          </div>
        </div>

        <div>
          <AtomsLabelAtom id="staffJobReviewStatus" label="Nuevo estatus" />
          <AtomsDynamicDropdown
            v-model="reviewStatus"
            :options="reviewStatusOptions"
            default-label="Selecciona estatus"
            rounded-class="rounded-xl"
          />
        </div>

        <div>
          <AtomsLabelAtom
            id="staffJobReviewComment"
            :label="
              isCommentRequired
                ? 'Comentario (obligatorio)'
                : 'Comentario (opcional)'
            "
          />
          <textarea
            id="staffJobReviewComment"
            v-model="reviewComment"
            rows="3"
            placeholder="Motivo de aprobación, rechazo o cierre..."
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>
      </div>
    </MoleculesBaseModal>

    <MoleculesBaseModal
      :hidden="logsModalOpen"
      :title="`Historial: ${selectedOffer?.title || ''}`"
      :hide-footer="true"
      width="600px"
      @cancel="logsModalOpen = false"
    >
      <div v-if="subLoading" class="py-8 text-center text-xs text-ink-muted">
        Cargando historial...
      </div>
      <div
        v-else-if="approvalLogs.length === 0"
        class="py-8 text-center text-xs text-ink-muted"
      >
        Sin movimientos registrados aún.
      </div>
      <div v-else class="space-y-3">
        <div
          v-for="log in approvalLogs"
          :key="log.id"
          class="rounded-xl border border-border bg-canvas p-4 text-xs"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-semibold capitalize text-brand-primary">
              {{ log.fromStatusName || "inicio" }} → {{ log.toStatusName }}
            </span>
            <span class="text-[11px] text-ink-muted">
              {{ formatDateTime(log.createdAt) }}
            </span>
          </div>
          <p v-if="log.comment" class="mt-1.5 text-ink-secondary">
            {{ log.comment }}
          </p>
          <p class="mt-1 text-[11px] text-ink-muted">
            Revisado por: {{ log.reviewedByName || log.reviewedByEmail || "Sistema" }}
          </p>
        </div>

        <MoleculesPageNavigator
          :total="logsPagination.total"
          :page="logsPagination.page"
          :total-pages="logsPagination.totalPages"
          :change-page="changeLogsPage"
        />
      </div>
    </MoleculesBaseModal>
  </div>
</template>

<script setup lang="ts">
import {
  AlertTriangle,
  Building2,
  Eye,
  History,
  ShieldCheck,
} from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["admin", "manager", "coordinator"],
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const jobOfferStore = useJobOfferStore();
const staffStore = useStaffStore();
const {
  staffOffers,
  staffPaginated,
  offerDetail,
  offerSkills,
  offerLanguages,
  similarOffers,
  viabilityReport,
  approvalLogs,
  logsPagination,
  loading,
  subLoading,
  detailLoading: offerDetailLoading,
  similarLoading,
  viabilityLoading,
} = storeToRefs(jobOfferStore);
const { companyDetail, detailLoading: companyDetailLoading } =
  storeToRefs(staffStore);

let searchTimer: ReturnType<typeof setTimeout>;

const selectedOffer = ref<JobOfferListItem | null>(null);
const reviewModalOpen = ref(false);
const reviewStatus = ref("publicada");
const reviewComment = ref("");
const similarThreshold = ref(0.92);
const logsModalOpen = ref(false);
const companyDetailModalOpen = ref(false);
const offerDetailModalOpen = ref(false);

const thresholdOptions: DropdownOption[] = [
  { id: 0.85, label: "Similitud ≥ 85%" },
  { id: 0.9, label: "Similitud ≥ 90%" },
  { id: 0.92, label: "Similitud ≥ 92%" },
  { id: 0.95, label: "Similitud ≥ 95%" },
];

const statusFilterOptions: DropdownOption[] = [
  { id: 0, label: "Todos los estatus" },
  { id: 1, label: "Pendiente" },
  { id: 2, label: "En revisión" },
  { id: 3, label: "Publicada" },
  { id: 4, label: "Rechazada" },
  { id: 5, label: "Cerrada" },
];

const reviewStatusOptions: DropdownOption[] = [
  { id: "en_revision", label: "En revisión" },
  { id: "publicada", label: "Publicada" },
  { id: "rechazada", label: "Rechazada" },
  { id: "cerrada", label: "Cerrada" },
];

const isCommentRequired = computed(() =>
  ["rechazada", "cerrada"].includes(reviewStatus.value),
);

const statusBadgeClass = (statusName: string) => {
  const s = statusName.toLowerCase();
  if (s === "publicada") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  if (s === "pendiente" || s === "en_revision") {
    return "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg";
  }
  return "border-tag-red-border bg-tag-red-bg text-tag-red-fg";
};

const changePage = (newPage: number) => {
  if (loading.value) return;
  if (newPage < 1) return;
  if (newPage > staffPaginated.value.totalPages && newPage !== 1) return;

  staffPaginated.value.page = newPage;
  jobOfferStore.getStaffJobOffers();
};

const onSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    staffPaginated.value.page = 1;
    jobOfferStore.getStaffJobOffers();
  }, 500);
};

watch(
  () => ({
    search: staffPaginated.value.search,
    statusId: staffPaginated.value.statusId,
    page: staffPaginated.value.page,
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

const fetchSimilarOffers = async () => {
  if (!selectedOffer.value) return;
  await jobOfferStore.getStaffSimilarOffers(
    selectedOffer.value.id,
    Number(similarThreshold.value) || 0.92,
  );
};

const viabilityStatusClass = (status: string) => {
  const s = (status || "").toLowerCase();
  if (s === "aprobable") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  if (s === "requiere_mejoras") {
    return "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg";
  }
  return "border-tag-red-border bg-tag-red-bg text-tag-red-fg";
};

const openReviewModal = (offer: JobOfferListItem) => {
  selectedOffer.value = offer;
  reviewStatus.value = "publicada";
  reviewComment.value = "";
  similarThreshold.value = 0.92;
  reviewModalOpen.value = true;
  fetchSimilarOffers();
  jobOfferStore.getStaffOfferViability(offer.id);
};

const handleSubmitReview = async () => {
  if (!selectedOffer.value) return;

  if (isCommentRequired.value && !reviewComment.value.trim()) {
    toast.error("El comentario es obligatorio para rechazar o cerrar la vacante.");
    return;
  }

  const result = await jobOfferStore.reviewJobOffer(
    selectedOffer.value.id,
    reviewStatus.value,
    reviewComment.value,
  );

  if (result.isSuccess) {
    reviewModalOpen.value = false;
    toast.success(result.getMessage || "Revisión registrada exitosamente.");
    await jobOfferStore.getStaffJobOffers();
  } else {
    toast.error(result.getError?.msg || "No se pudo registrar la revisión.");
  }
};

const openOfferDetail = async (offerId: number) => {
  if (!offerId) return;
  offerDetailModalOpen.value = true;
  const [detailRes] = await Promise.all([
    jobOfferStore.getOfferDetailById(offerId),
    jobOfferStore.getOfferSkills(offerId),
    jobOfferStore.getOfferLanguages(offerId),
  ]);
  if (!detailRes.isSuccess) {
    toast.error(
      detailRes.getError?.msg || "No se pudo cargar el detalle de la vacante.",
    );
  }
};

const openCompanyDetail = async (companyId: number) => {
  if (!companyId) return;
  companyDetailModalOpen.value = true;
  const result = await staffStore.getCompanyById(companyId);
  if (!result.isSuccess) {
    toast.error(
      result.getError?.msg || "No se pudo cargar el detalle de la empresa.",
    );
  }
};

const openLogsModal = async (offer: JobOfferListItem) => {
  selectedOffer.value = offer;
  logsModalOpen.value = true;
  await jobOfferStore.getStaffOfferApprovalLogs(offer.id, 1, 10);
};

const changeLogsPage = async (page: number) => {
  if (!selectedOffer.value) return;
  await jobOfferStore.getStaffOfferApprovalLogs(selectedOffer.value.id, page, 10);
};

onMounted(() => {
  staffPaginated.value.search =
    typeof route.query.search === "string" ? route.query.search : "";
  staffPaginated.value.statusId = route.query.statusId
    ? Number(route.query.statusId)
    : 0;
  staffPaginated.value.page = route.query.page ? Number(route.query.page) : 1;
  jobOfferStore.getStaffJobOffers();
});
</script>
