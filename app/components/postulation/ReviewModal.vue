<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="`Evaluar proceso: ${jobTitle || 'Postulación'}`"
    confirm-label="Enviar evaluación anónima"
    width="540px"
    :disabled="reviewLoading"
    @cancel="emit('close')"
    @confirm="handleSubmit"
  >
    <div class="space-y-4 text-xs">
      <p class="rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-ink-secondary">
        Tu evaluación es <strong>completamente anónima</strong> y ayuda a medir la transparencia y calidad del proceso de selección.
      </p>

      <div class="space-y-3">
        <div
          v-for="criterion in criteria"
          :key="criterion.key"
          class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5"
        >
          <div>
            <p class="font-semibold text-ink">{{ criterion.label }}</p>
            <p class="text-[11px] text-ink-muted">{{ criterion.hint }}</p>
          </div>

          <div class="flex items-center gap-1">
            <button
              v-for="star in 5"
              :key="star"
              type="button"
              class="rounded-lg p-1 transition-colors hover:bg-canvas"
              :title="`${star} de 5`"
              @click="form[criterion.key] = star"
            >
              <Star
                class="size-5 transition-colors"
                :class="
                  star <= form[criterion.key]
                    ? 'fill-brand-accent text-brand-accent'
                    : 'text-border'
                "
                :stroke-width="1.8"
              />
            </button>
          </div>
        </div>
      </div>

      <div>
        <AtomsLabelAtom
          id="reviewAnonymousComment"
          label="Comentario anónimo (opcional)"
        />
        <textarea
          id="reviewAnonymousComment"
          v-model="form.comment"
          rows="3"
          placeholder="Comparte cómo fue la comunicación, claridad o tiempos de respuesta..."
          class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
        />
      </div>
    </div>
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
import { Star } from "lucide-vue-next";
import { useToast } from "vue-toastification";

const props = defineProps<{
  open: boolean;
  postulationId: number;
  jobTitle: string;
}>();

const emit = defineEmits<{
  close: [];
  reviewed: [postulationId: number];
}>();

const toast = useToast();
const postulationStore = usePostulationStore();
const { reviewLoading } = storeToRefs(postulationStore);

const form = reactive<PostulationReviewPayload>(
  structuredClone(initialPostulationReviewPayload),
);

const criteria: {
  key:
    | "clarityRating"
    | "transparencyRating"
    | "responseTimeRating"
    | "feedbackRating";
  label: string;
  hint: string;
}[] = [
  {
    key: "clarityRating",
    label: "Claridad de la vacante",
    hint: "Requisitos, funciones y condiciones claros",
  },
  {
    key: "transparencyRating",
    label: "Transparencia del proceso",
    hint: "Salario, etapas y expectativas honestas",
  },
  {
    key: "responseTimeRating",
    label: "Tiempo de respuesta",
    hint: "Rapidez en responder a tu postulación",
  },
  {
    key: "feedbackRating",
    label: "Calidad del seguimiento",
    hint: "Retroalimentación y trato durante el proceso",
  },
];

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      Object.assign(form, structuredClone(initialPostulationReviewPayload));
    }
  },
);

const handleSubmit = async () => {
  if (!props.postulationId) return;

  const payload = JSON.parse(
    JSON.stringify(toRaw(form)),
  ) as PostulationReviewPayload;

  const res = await postulationStore.submitPostulationReview(
    props.postulationId,
    payload,
  );

  if (res.isSuccess) {
    toast.success("Gracias por tu evaluación anónima.");
    emit("reviewed", props.postulationId);
    emit("close");
  } else {
    toast.error(res.getError?.msg || "No se pudo registrar la evaluación.");
  }
};
</script>
