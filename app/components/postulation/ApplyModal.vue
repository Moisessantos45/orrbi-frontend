<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="`Postularme: ${jobTitle}`"
    confirm-label="Enviar postulación"
    width="520px"
    :disabled="actionLoading || checkingProfile || !hasCv"
    @cancel="$emit('close')"
    @confirm="handleSubmit"
  >
    <div v-if="checkingProfile" class="py-6 text-center text-xs text-ink-muted">
      Verificando tu CV...
    </div>

    <div v-else-if="!hasCv" class="space-y-4">
      <div
        class="rounded-2xl border border-tag-yellow-border bg-tag-yellow-bg p-4 text-xs text-tag-yellow-fg"
      >
        Necesitas subir tu <strong>CV en PDF</strong> en tu perfil antes de
        postularte a una vacante.
      </div>
      <div class="flex justify-end">
        <NuxtLink
          to="/profile"
          class="ui-btn-primary h-9 px-4 text-xs"
          @click="$emit('close')"
        >
          Ir a mi perfil a subir CV
        </NuxtLink>
      </div>
    </div>

    <div v-else class="space-y-4">
      <div
        class="flex items-center justify-between gap-2 rounded-xl border border-brand-accent/30 bg-accent-soft px-4 py-3 text-xs text-brand-primary"
      >
        <span>Se enviará una copia de tu CV actual con esta postulación.</span>
        <a
          :href="candidateProfile.curriculumVitaeUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="shrink-0 font-semibold underline"
        >
          Ver CV
        </a>
      </div>

      <div>
        <AtomsLabelAtom
          id="applyCoverLetter"
          label="Carta de presentación (opcional)"
        />
        <textarea
          id="applyCoverLetter"
          v-model="coverLetter"
          rows="4"
          placeholder="Cuéntale a la empresa por qué eres un excelente candidato para este puesto..."
          class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
        />
      </div>
    </div>
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";

const props = defineProps<{
  open: boolean;
  jobOfferId: number;
  jobTitle: string;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "applied", jobOfferId: number): void;
}>();

const toast = useToast();
const candidateStore = useCandidateStore();
const postulationStore = usePostulationStore();

const { profile: candidateProfile } = storeToRefs(candidateStore);
const { actionLoading } = storeToRefs(postulationStore);

const checkingProfile = ref(false);
const coverLetter = ref("");

const hasCv = computed(() => Boolean(candidateProfile.value.curriculumVitaeUrl));

watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) return;
    coverLetter.value = "";
    if (!candidateProfile.value.id) {
      checkingProfile.value = true;
      await candidateStore.getProfile();
      checkingProfile.value = false;
    }
  },
);

const handleSubmit = async () => {
  if (!props.jobOfferId || !hasCv.value) return;

  const res = await postulationStore.apply(props.jobOfferId, coverLetter.value);
  if (res.isSuccess) {
    toast.success(res.getMessage || "Postulación registrada exitosamente.");
    emit("applied", props.jobOfferId);
    emit("close");
  } else {
    toast.error(res.getError?.msg || "No se pudo registrar tu postulación.");
  }
};
</script>
