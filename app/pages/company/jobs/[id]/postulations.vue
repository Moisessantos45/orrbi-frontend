<template>
  <div class="space-y-5">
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
            Talento y Postulantes
          </h2>
          <p class="mt-0.5 text-xs text-ink-muted">
            {{ currentOffer.title || `Vacante #${jobOfferId}` }}
          </p>
        </div>
      </div>

      <div class="inline-flex rounded-xl border border-border bg-surface p-1">
        <button
          type="button"
          class="inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors"
          :class="
            activeTab === 'applicants'
              ? 'bg-brand-primary text-white shadow-ui-xs'
              : 'text-ink-secondary hover:text-ink'
          "
          @click="switchTab('applicants')"
        >
          <Users class="size-3.5" :stroke-width="2" />
          <span>Postulantes</span>
        </button>
        <button
          type="button"
          class="inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors"
          :class="
            activeTab === 'suggested'
              ? 'bg-brand-primary text-white shadow-ui-xs'
              : 'text-ink-secondary hover:text-ink'
          "
          @click="switchTab('suggested')"
        >
          <Sparkles class="size-3.5" :stroke-width="2" />
          <span>Candidatos sugeridos</span>
        </button>
      </div>
    </div>

    <div
      v-if="activeTab === 'applicants'"
      class="ui-workspace-card space-y-4 p-5"
    >
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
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

        <div>
          <AtomsLabelAtom id="sortApplicants" label="Ordenar por" />
          <AtomsDynamicDropdown
            v-model="offerPaginated.sort"
            :options="sortOptions"
            default-label="Más recientes"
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
        <div
          class="hidden min-h-[26rem] max-h-[max(26rem,calc(100vh-17rem))] overflow-y-auto md:block"
        >
          <table class="w-full text-left text-xs">
            <thead class="sticky top-0 z-10 bg-surface">
              <tr class="border-b border-border text-[11px] uppercase tracking-wider text-ink-muted">
                <th class="px-3 py-3 font-semibold">Candidato</th>
                <th class="px-3 py-3 font-semibold">Afinidad</th>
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
                  <p class="text-[11px] text-ink-muted">
                    {{ item.email }} ·
                    <span class="capitalize">{{ item.candidateType }}</span>
                  </p>
                </td>
                <td class="px-3 py-3">
                  <div class="space-y-1">
                    <div class="flex items-center gap-2">
                      <span
                        class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold"
                        :class="matchBadgeClass(item.matchScore)"
                      >
                        {{ scoreToPercent(item.matchScore) }}% match
                      </span>
                      <span
                        v-if="item.mandatorySkillsTotal > 0"
                        class="text-[11px] font-medium text-ink-secondary"
                      >
                        {{ item.mandatorySkillsMatched }}/{{
                          item.mandatorySkillsTotal
                        }}
                        oblig.
                      </span>
                    </div>
                    <p class="text-[10px] text-ink-muted">
                      Perfil {{ scoreToPercent(item.vectorScore) }}% · Skills
                      {{ scoreToPercent(item.skillsScore) }}% · Idiomas
                      {{ scoreToPercent(item.languageScore) }}%
                    </p>
                  </div>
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
                  <div class="space-y-1">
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
                    <p
                      v-if="item.reviewNotes || item.rejectReason"
                      class="max-w-xs truncate text-[11px] text-ink-muted"
                      :title="item.reviewNotes || item.rejectReason"
                    >
                      {{ item.reviewNotes || item.rejectReason }}
                    </p>
                  </div>
                </td>
                <td class="px-3 py-3 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      class="ui-btn-secondary h-8 px-3 text-xs"
                      @click="openLogsModal(item)"
                    >
                      <History class="size-3.5" :stroke-width="1.8" />
                      Historial
                    </button>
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
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          class="grid min-h-[22rem] max-h-[max(22rem,calc(100vh-17rem))] content-start grid-cols-1 gap-3 overflow-y-auto md:hidden"
        >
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

            <div class="flex flex-wrap items-center gap-2 text-[11px]">
              <span
                class="rounded-full border px-2.5 py-0.5 font-bold"
                :class="matchBadgeClass(item.matchScore)"
              >
                {{ scoreToPercent(item.matchScore) }}% match
              </span>
              <span
                v-if="item.mandatorySkillsTotal > 0"
                class="text-ink-secondary"
              >
                {{ item.mandatorySkillsMatched }}/{{ item.mandatorySkillsTotal }}
                skills obligatorias
              </span>
            </div>

            <p v-if="item.coverLetter" class="text-xs text-ink-secondary">
              {{ item.coverLetter }}
            </p>
            <p
              v-if="item.reviewNotes || item.rejectReason"
              class="rounded-xl border border-border bg-surface px-3 py-2 text-[11px] text-ink-secondary"
            >
              Nota: {{ item.reviewNotes || item.rejectReason }}
            </p>

            <div class="flex flex-wrap items-center gap-2 pt-1">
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
                type="button"
                class="ui-btn-secondary h-9 flex-1 text-xs"
                @click="openLogsModal(item)"
              >
                <History class="size-3.5" :stroke-width="1.8" />
                Historial
              </button>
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

    <div v-else class="ui-workspace-card space-y-4 p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-sm font-bold text-ink">
            Talento compatible que aún no se ha postulado
          </h3>
          <p class="text-xs text-ink-muted">
            Ordenados por afinidad híbrida (perfil, habilidades e idiomas). Los datos de contacto privados permanecen protegidos hasta la postulación.
          </p>
        </div>
      </div>

      <div
        v-if="suggestedLoading"
        class="py-10 text-center text-xs text-ink-muted"
      >
        Calculando candidatos sugeridos...
      </div>

      <div
        v-else-if="suggestedCandidates.length === 0"
        class="rounded-2xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
      >
        No hay candidatos sugeridos disponibles para esta vacante en este momento.
      </div>

      <div
        v-else
        class="grid min-h-[26rem] max-h-[max(26rem,calc(100vh-17rem))] content-start grid-cols-1 gap-4 overflow-y-auto pr-1 lg:grid-cols-2"
      >
        <div
          v-for="cand in suggestedCandidates"
          :key="cand.authId"
          class="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-canvas p-4"
        >
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <div class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-xs font-bold text-brand-primary">
                  <img
                    v-if="cand.avatarUrl"
                    :src="cand.avatarUrl"
                    :alt="`${cand.firstName} ${cand.lastName}`"
                    class="size-full object-cover"
                  />
                  <span v-else>{{ candidateInitials(cand) }}</span>
                </div>
                <div class="min-w-0">
                  <p class="truncate text-sm font-bold text-ink">
                    {{ `${cand.firstName} ${cand.lastName}`.trim() || "Candidato" }}
                  </p>
                  <p class="truncate text-[11px] capitalize text-ink-muted">
                    {{ cand.candidateType }}
                    <span v-if="cand.careerName"> · {{ cand.careerName }}</span>
                  </p>
                  <p
                    v-if="cand.facultyName || cand.semester || cand.graduationYear"
                    class="truncate text-[11px] text-ink-muted"
                  >
                    {{ academicSummary(cand) }}
                  </p>
                </div>
              </div>

              <span
                class="shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold"
                :class="matchBadgeClass(cand.matchScore)"
              >
                {{ scoreToPercent(cand.matchScore) }}%
              </span>
            </div>

            <div class="grid grid-cols-3 gap-2 rounded-xl border border-border bg-surface p-2.5 text-center text-[11px]">
              <div>
                <p class="text-ink-muted">Perfil</p>
                <p class="font-bold text-ink">
                  {{ scoreToPercent(cand.vectorScore) }}%
                </p>
              </div>
              <div>
                <p class="text-ink-muted">Skills</p>
                <p class="font-bold text-ink">
                  {{ scoreToPercent(cand.skillsScore) }}%
                </p>
              </div>
              <div>
                <p class="text-ink-muted">Idiomas</p>
                <p class="font-bold text-ink">
                  {{ scoreToPercent(cand.languageScore) }}%
                </p>
              </div>
            </div>

            <p
              v-if="cand.description"
              class="line-clamp-2 text-xs leading-relaxed text-ink-secondary"
            >
              {{ cand.description }}
            </p>

            <div v-if="cand.matchedSkills.length > 0" class="space-y-1.5">
              <p class="text-[11px] font-semibold text-ink-muted">
                Habilidades coincidentes
                <span v-if="cand.mandatorySkillsTotal > 0">
                  ({{ cand.mandatorySkillsMatched }}/{{
                    cand.mandatorySkillsTotal
                  }}
                  obligatorias)
                </span>
              </p>
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="skill in cand.matchedSkills"
                  :key="skill"
                  class="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary"
                >
                  {{ skill }}
                </span>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            <a
              v-if="cand.curriculumVitaeUrl"
              :href="cand.curriculumVitaeUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="ui-btn-primary h-8 flex-1 px-3 text-xs"
            >
              <FileText class="size-3.5" :stroke-width="2" />
              Ver CV (PDF)
            </a>
            <a
              v-if="cand.linkedinUrl"
              :href="cand.linkedinUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="ui-btn-secondary h-8 flex-1 px-3 text-xs"
            >
              <ExternalLink class="size-3.5" :stroke-width="2" />
              LinkedIn
            </a>
            <span
              v-if="!cand.curriculumVitaeUrl && !cand.linkedinUrl"
              class="text-[11px] text-ink-muted"
            >
              Sin CV ni enlace público disponible
            </span>
          </div>
        </div>
      </div>

      <MoleculesPageNavigator
        :total="suggestedPaginated.total"
        :page="suggestedPaginated.page"
        :total-pages="suggestedPaginated.totalPages"
        :change-page="changeSuggestedPage"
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

        <div>
          <AtomsLabelAtom
            id="applicantReviewNotes"
            :label="
              reviewStatus === 'rechazada'
                ? 'Motivo de rechazo / nota (obligatorio)'
                : 'Nota / feedback para el candidato (opcional)'
            "
          />
          <textarea
            id="applicantReviewNotes"
            v-model="reviewNotes"
            rows="3"
            :placeholder="
              reviewStatus === 'rechazada'
                ? 'Indica el motivo de rechazo para el candidato...'
                : 'Ej. Te esperamos en entrevista el martes a las 10:00 AM...'
            "
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>
      </div>
    </MoleculesBaseModal>

    <PostulationStatusLogsModal
      :open="logsModalOpen"
      :title="logsTargetTitle"
      :loading="logsLoading"
      :logs="statusLogs"
      :pagination="logsPaginated"
      @close="logsModalOpen = false"
      @change-page="changeLogsPage"
    />
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  History,
  Sparkles,
  Users,
} from "lucide-vue-next";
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
const matchStore = useMatchStore();

const { currentOffer } = storeToRefs(jobOfferStore);
const {
  offerPostulations,
  offerPaginated,
  statusLogs,
  logsPaginated,
  loading,
  actionLoading,
  logsLoading,
} = storeToRefs(postulationStore);
const { suggestedCandidates, suggestedPaginated, suggestedLoading } =
  storeToRefs(matchStore);

const jobOfferId = computed(() => Number(route.params.id) || 0);
const activeTab = ref<"applicants" | "suggested">("applicants");
let searchTimer: ReturnType<typeof setTimeout>;

const selectedItem = ref<JobOfferPostulationItem | null>(null);
const reviewModalOpen = ref(false);
const reviewStatus = ref("en_revision");
const reviewRating = ref(0);
const reviewNotes = ref("");
const logsModalOpen = ref(false);
const logsTarget = ref<JobOfferPostulationItem | null>(null);

const logsTargetTitle = computed(() => {
  if (!logsTarget.value) return "";
  return (
    `${logsTarget.value.firstName} ${logsTarget.value.lastName}`.trim() ||
    logsTarget.value.email
  );
});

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

const sortOptions: DropdownOption[] = [
  { id: "recent", label: "Más recientes" },
  { id: "match", label: "Mayor afinidad" },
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

const matchBadgeClass = (score: number) => {
  const pct = scoreToPercent(score);
  if (pct >= 75) {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  if (pct >= 50) {
    return "border-tag-sky-border bg-tag-sky-bg text-tag-sky-fg";
  }
  return "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg";
};

const candidateInitials = (cand: SuggestedCandidateItem) => {
  const full = `${cand.firstName} ${cand.lastName}`.trim();
  if (!full) return "C";
  return full
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
};

const academicSummary = (cand: SuggestedCandidateItem) => {
  const parts: string[] = [];
  if (cand.facultyName) parts.push(cand.facultyName);
  if (cand.semester) parts.push(`${cand.semester}° semestre`);
  if (cand.graduationYear) parts.push(`Egreso ${cand.graduationYear}`);
  return parts.join(" · ");
};

const switchTab = async (tab: "applicants" | "suggested") => {
  activeTab.value = tab;
  if (tab === "suggested" && jobOfferId.value) {
    await matchStore.getSuggestedCandidates(jobOfferId.value);
  }
};

const changePage = (newPage: number) => {
  if (loading.value || !jobOfferId.value) return;
  if (newPage < 1) return;
  if (newPage > offerPaginated.value.totalPages && newPage !== 1) return;

  offerPaginated.value.page = newPage;
  postulationStore.getJobOfferPostulations(jobOfferId.value);
};

const changeSuggestedPage = (newPage: number) => {
  if (suggestedLoading.value || !jobOfferId.value) return;
  if (newPage < 1) return;
  if (newPage > suggestedPaginated.value.totalPages && newPage !== 1) return;

  suggestedPaginated.value.page = newPage;
  matchStore.getSuggestedCandidates(jobOfferId.value);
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
    tab: activeTab.value,
    search: offerPaginated.value.search,
    statusId: offerPaginated.value.statusId,
    sort: offerPaginated.value.sort,
    page: offerPaginated.value.page,
    suggestedPage: suggestedPaginated.value.page,
  }),
  (val) => {
    const query: Record<string, string | number> = {};
    if (val.tab === "suggested") query.tab = "suggested";
    if (val.search) query.search = val.search;
    if (val.statusId) query.statusId = val.statusId;
    if (val.sort && val.sort !== "recent") query.sort = val.sort;
    if (val.page > 1) query.page = val.page;
    if (val.suggestedPage > 1) query.suggestedPage = val.suggestedPage;
    router.replace({ query });
  },
  { deep: true },
);

const openLogsModal = async (item: JobOfferPostulationItem) => {
  logsTarget.value = item;
  logsModalOpen.value = true;
  await postulationStore.getPostulationStatusLogs(item.id, 1, 10);
};

const changeLogsPage = async (page: number) => {
  if (!logsTarget.value) return;
  await postulationStore.getPostulationStatusLogs(logsTarget.value.id, page, 10);
};

const openReviewModal = (item: JobOfferPostulationItem) => {
  selectedItem.value = item;
  reviewStatus.value =
    item.statusName.toLowerCase() === "pendiente"
      ? "en_revision"
      : item.statusName.toLowerCase();
  reviewRating.value = item.rating ?? 0;
  reviewNotes.value = item.reviewNotes || item.rejectReason || "";
  reviewModalOpen.value = true;
};

const handleSubmitReview = async () => {
  if (!selectedItem.value) return;

  if (reviewStatus.value === "rechazada" && !reviewNotes.value.trim()) {
    toast.error("El motivo de rechazo es obligatorio.");
    return;
  }

  const res = await postulationStore.updatePostulationStatus(
    selectedItem.value.id,
    {
      statusName: reviewStatus.value,
      reviewNotes: reviewNotes.value,
      rejectReason:
        reviewStatus.value === "rechazada" ? reviewNotes.value : "",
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
  activeTab.value = route.query.tab === "suggested" ? "suggested" : "applicants";
  offerPaginated.value.search =
    typeof route.query.search === "string" ? route.query.search : "";
  offerPaginated.value.statusId = route.query.statusId
    ? Number(route.query.statusId)
    : 0;
  offerPaginated.value.sort =
    route.query.sort === "match" ? "match" : "recent";
  offerPaginated.value.page = route.query.page ? Number(route.query.page) : 1;
  suggestedPaginated.value.page = route.query.suggestedPage
    ? Number(route.query.suggestedPage)
    : 1;

  const requests: Promise<unknown>[] = [
    jobOfferStore.getJobOfferById(jobOfferId.value),
    postulationStore.getJobOfferPostulations(jobOfferId.value),
  ];

  if (activeTab.value === "suggested") {
    requests.push(matchStore.getSuggestedCandidates(jobOfferId.value));
  }

  await Promise.allSettled(requests);
});
</script>
