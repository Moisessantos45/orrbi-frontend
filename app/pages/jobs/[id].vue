<template>
  <div class="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="mb-6">
      <button @click="goBack"
        class="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-accent">
        <ArrowLeft class="size-3.5" :stroke-width="2" />
        Volver a vacantes
      </button>
    </div>

    <div v-if="!pageReady || loading" class="py-16 text-center text-sm text-ink-muted">
      Cargando detalle de la vacante...
    </div>

    <div v-else-if="!currentOffer.id"
      class="rounded-3xl border border-border bg-surface p-12 text-center text-sm text-ink-muted">
      No se encontró la vacante solicitada.
    </div>

    <article v-else class="ui-workspace-card space-y-6 p-6 sm:p-8">
      <div class="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div class="flex items-center gap-4">
          <div
            class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-canvas text-sm font-bold text-brand-primary">
            <img v-if="currentOffer.company.logoUrl" :src="currentOffer.company.logoUrl"
              :alt="currentOffer.company.commercialName" class="size-full object-cover" />
            <span v-else>
              {{ currentOffer.company.commercialName.slice(0, 2).toUpperCase() }}
            </span>
          </div>
          <div>
            <h1 class="text-2xl font-extrabold tracking-tight text-ink">
              {{ currentOffer.title }}
            </h1>
            <p class="mt-0.5 text-sm text-ink-secondary">
              {{ currentOffer.company.commercialName }}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            v-if="authenticated && profileType === 'candidate'"
            type="button"
            class="ui-btn-secondary h-10 px-4 text-xs"
            @click="openExplainModal"
          >
            <Sparkles class="size-4 text-brand-accent" :stroke-width="2" />
            Mi compatibilidad
          </button>

          <button
            v-if="authenticated && profileType === 'candidate' && !currentOffer.hasApplied"
            type="button"
            class="ui-btn-secondary h-10 px-4 text-xs"
            :class="
              isOfferSaved
                ? 'border-tag-sky-border bg-tag-sky-bg text-tag-sky-fg'
                : ''
            "
            :disabled="actionLoading || isOfferSaved"
            @click="handleSaveOffer"
          >
            <BookmarkCheck v-if="isOfferSaved" class="size-4" :stroke-width="2" />
            <Bookmark v-else class="size-4 text-brand-primary" :stroke-width="2" />
            {{ isOfferSaved ? "Guardada" : "Guardar" }}
          </button>

          <span
            v-if="authenticated && profileType === 'candidate' && currentOffer.hasApplied"
            class="inline-flex h-10 items-center gap-1.5 rounded-xl border border-tag-emerald-border bg-tag-emerald-bg px-4 text-xs font-semibold capitalize text-tag-emerald-fg"
          >
            <CheckCircle2 class="size-4" :stroke-width="2" />
            Postulado{{
              currentOffer.postulationStatus
                ? ` · ${currentOffer.postulationStatus}`
                : ""
            }}
          </span>

          <button
            v-else-if="authenticated && profileType === 'candidate'"
            type="button"
            class="ui-btn-primary h-10 px-5 text-xs"
            @click="applyModalOpen = true"
          >
            Postularme
          </button>

          <NuxtLink v-if="!authenticated" to="/login" class="ui-btn-primary h-10 px-5 text-xs">
            Inicia sesión para postularte
          </NuxtLink>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div class="rounded-2xl border border-border bg-canvas p-3.5">
          <p class="text-[11px] text-ink-muted">Modalidad</p>
          <p class="mt-0.5 text-xs font-semibold text-ink">
            {{ currentOffer.modality.name || "—" }}
          </p>
        </div>
        <div class="rounded-2xl border border-border bg-canvas p-3.5">
          <p class="text-[11px] text-ink-muted">Tipo de empleo</p>
          <p class="mt-0.5 text-xs font-semibold text-ink">
            {{ currentOffer.jobType.name || "—" }}
          </p>
        </div>
        <div class="rounded-2xl border border-border bg-canvas p-3.5">
          <p class="text-[11px] text-ink-muted">Salario</p>
          <p class="mt-0.5 text-xs font-semibold text-brand-primary">
            {{ salaryLabel }}
          </p>
        </div>
        <div class="rounded-2xl border border-border bg-canvas p-3.5">
          <p class="text-[11px] text-ink-muted">Vigencia</p>
          <p class="mt-0.5 text-xs font-semibold text-ink">
            {{ currentOffer.expirationDate || "—" }}
          </p>
        </div>
      </div>

      <div class="space-y-2">
        <h2 class="text-sm font-bold text-ink">Descripción</h2>
        <p class="whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
          {{ currentOffer.description }}
        </p>
      </div>

      <div v-if="currentOffer.responsibilities" class="space-y-2">
        <h2 class="text-sm font-bold text-ink">Responsabilidades</h2>
        <p class="whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
          {{ currentOffer.responsibilities }}
        </p>
      </div>

      <div v-if="currentOffer.benefits" class="space-y-2">
        <h2 class="text-sm font-bold text-ink">Beneficios</h2>
        <p class="whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
          {{ currentOffer.benefits }}
        </p>
      </div>

      <div v-if="offerSkills.length > 0" class="space-y-2.5">
        <h2 class="text-sm font-bold text-ink">Habilidades</h2>
        <div class="flex flex-wrap gap-2">
          <span v-for="skill in offerSkills" :key="skill.id"
            class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium" :class="skill.isMandatory
                ? 'border-brand-primary/30 bg-accent-soft text-brand-primary'
                : 'border-border bg-canvas text-ink-secondary'
              ">
            <span>{{ skill.skillName }}</span>
            <span class="text-[10px]">
              ({{ skill.isMandatory ? "Obligatoria" : "Deseable" }})
            </span>
          </span>
        </div>
      </div>

      <div v-if="offerLanguages.length > 0" class="space-y-2.5">
        <h2 class="text-sm font-bold text-ink">Idiomas requeridos</h2>
        <div class="flex flex-wrap gap-2">
          <span v-for="lang in offerLanguages" :key="lang.id"
            class="rounded-full border border-border bg-canvas px-3 py-1 text-xs font-medium text-ink">
            {{ lang.languageName }} · Mínimo {{ lang.minLevel }}
          </span>
        </div>
      </div>

      <div v-if="currentOffer.latitude !== null && currentOffer.longitude !== null" class="space-y-2.5">
        <h2 class="text-sm font-bold text-ink">Ubicación</h2>
        <MoleculesLocationMapPicker :latitude="currentOffer.latitude" :longitude="currentOffer.longitude"
          :readonly="true" height="260px" />
      </div>

      <CompanyTransparencyCard
        v-if="currentOffer.company.id"
        :loading="transparencyLoading"
        :transparency="companyTransparency"
      />
    </article>

    <PostulationApplyModal
      :open="applyModalOpen"
      :job-offer-id="currentOffer.id ?? 0"
      :job-title="currentOffer.title"
      @close="applyModalOpen = false"
      @applied="handleApplied"
    />

    <MatchExplainModal
      :open="explainModalOpen"
      :job-title="currentOffer.title"
      :loading="explainLoading"
      :explanation="explanation"
      @close="explainModalOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "default",
});

const route = useRoute();
const router = useRouter()
const toast = useToast();
const authStore = useAuthStore();
const jobOfferStore = useJobOfferStore();
const matchStore = useMatchStore();
const postulationStore = usePostulationStore();

const { authenticated, profileType } = storeToRefs(authStore);
const { currentOffer, offerSkills, offerLanguages, loading } =
  storeToRefs(jobOfferStore);
const { saved, explanation, actionLoading, explainLoading } =
  storeToRefs(matchStore);
const { companyTransparency, transparencyLoading } =
  storeToRefs(postulationStore);

const applyModalOpen = ref(false);
const explainModalOpen = ref(false);
const pageReady = ref(false);

const openExplainModal = async () => {
  if (!currentOffer.value.id) return;
  explainModalOpen.value = true;
  const res = await matchStore.getMatchExplanation(currentOffer.value.id);
  if (!res.isSuccess) {
    toast.error(
      res.getError?.msg || "No se pudo cargar el desglose de afinidad.",
    );
  }
};

const isOfferSaved = computed(() => {
  const id = Number(route.params.id);
  return (
    currentOffer.value.isSaved ||
    route.query.from === "saved" ||
    saved.value.some((item) => item.id === id)
  );
});

const goBack = () => {
  if (typeof window !== 'undefined' && window.history.length > 1) {
    router.back()
  } else {
    router.push("/jobs")
  }
}

const salaryLabel = computed(() => {
  const o = currentOffer.value;
  if (!o.showSalary) return "Confidencial";
  if (o.salaryMin && o.salaryMax) {
    return `$${o.salaryMin.toLocaleString()} - $${o.salaryMax.toLocaleString()} ${o.salaryCurrency}`;
  }
  if (o.salaryMin) {
    return `Desde $${o.salaryMin.toLocaleString()} ${o.salaryCurrency}`;
  }
  return "A convenir";
});

const handleSaveOffer = async () => {
  if (!currentOffer.value.id || isOfferSaved.value) return;
  const res = await matchStore.registerInteraction(
    currentOffer.value.id,
    "save",
  );
  if (res.isSuccess) {
    currentOffer.value.isSaved = true;
    toast.success("Vacante guardada.");
  } else {
    toast.error(res.getError?.msg || "No se pudo guardar la vacante.");
  }
};

const handleApplied = () => {
  currentOffer.value.hasApplied = true;
  if (!currentOffer.value.postulationStatus) {
    currentOffer.value.postulationStatus = "pendiente";
  }
};

onMounted(async () => {
  const id = Number(route.params.id);
  if (!id || Number.isNaN(id)) {
    pageReady.value = true;
    return;
  }
  await Promise.allSettled([
    jobOfferStore.getJobOfferById(id),
    jobOfferStore.getOfferSkills(id),
    jobOfferStore.getOfferLanguages(id),
  ]);
  if (currentOffer.value.company.id) {
    postulationStore.getCompanyTransparency(currentOffer.value.company.id);
  }
  pageReady.value = true;
  if (
    authenticated.value &&
    profileType.value === "candidate" &&
    !isOfferSaved.value &&
    !currentOffer.value.hasApplied
  ) {
    matchStore.registerInteraction(id, "view");
  }
});
</script>
