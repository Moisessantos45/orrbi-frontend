<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <div class="flex items-center justify-between gap-3">
      <NuxtLink
        to="/forms"
        class="ui-btn-secondary px-3 py-1.5 text-xs"
      >
        <ArrowLeft class="size-3.5" :stroke-width="2" />
        Volver a formularios
      </NuxtLink>
    </div>

    <div
      v-if="detailLoading"
      class="rounded-2xl border border-border bg-surface py-14 text-center text-xs text-ink-muted"
    >
      Cargando formulario...
    </div>

    <div
      v-else-if="submitted"
      class="space-y-4 rounded-2xl border border-tag-emerald-border bg-surface p-8 text-center"
    >
      <CheckCircle2
        class="mx-auto size-11 text-tag-emerald-fg"
        :stroke-width="1.8"
      />
      <div>
        <h2 class="text-lg font-bold text-ink">
          Respuestas enviadas correctamente
        </h2>
        <p class="mt-1 text-xs text-ink-secondary">
          Gracias por completar "{{ currentForm?.title }}". Tus respuestas quedaron registradas.
        </p>
      </div>
      <div class="pt-2">
        <NuxtLink to="/forms" class="ui-btn-primary px-5 py-2.5 text-xs">
          Ir a mis formularios
        </NuxtLink>
      </div>
    </div>

    <div
      v-else-if="!currentForm"
      class="rounded-2xl border border-border bg-surface py-14 text-center text-xs text-ink-muted"
    >
      No se encontró el formulario o ya no se encuentra disponible.
    </div>

    <form v-else class="space-y-5" @submit.prevent="handleSubmit">
      <div class="space-y-2 rounded-2xl border border-border bg-surface p-6">
        <span
          class="inline-block rounded-full border border-tag-blue-border bg-tag-blue-bg px-2.5 py-0.5 text-[10px] font-semibold text-tag-blue-fg"
        >
          {{ currentForm.formTypeName || "Formulario" }}
        </span>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          {{ currentForm.title }}
        </h2>
        <p
          v-if="currentForm.description"
          class="whitespace-pre-line text-xs text-ink-secondary"
        >
          {{ currentForm.description }}
        </p>
        <p class="pt-1 text-[11px] text-ink-muted">
          Los campos marcados con * son obligatorios. Las respuestas se guardan al enviar el formulario completo.
        </p>
      </div>

      <div
        v-for="(question, idx) in activeQuestions"
        :key="question.id"
        class="space-y-3 rounded-2xl border border-border bg-surface p-5"
      >
        <div>
          <p class="text-sm font-semibold text-ink">
            {{ idx + 1 }}. {{ question.prompt }}
            <span v-if="question.isRequired" class="text-tag-red-fg">*</span>
          </p>
          <p
            v-if="question.helpText"
            class="mt-0.5 text-xs text-ink-muted"
          >
            {{ question.helpText }}
          </p>
        </div>

        <input
          v-if="question.questionTypeCode === 'short_text'"
          v-model="textAnswers[question.id]"
          type="text"
          class="ui-input-pill text-xs"
          placeholder="Escribe tu respuesta..."
        />

        <textarea
          v-else-if="question.questionTypeCode === 'long_text'"
          v-model="textAnswers[question.id]"
          rows="4"
          class="ui-input-pill h-auto resize-y py-2.5 text-xs"
          placeholder="Escribe tu respuesta detallada..."
        />

        <input
          v-else-if="question.questionTypeCode === 'number'"
          v-model="numberAnswers[question.id]"
          type="number"
          step="any"
          class="ui-input-pill max-w-xs text-xs"
          placeholder="Ingresa un número"
        />

        <input
          v-else-if="question.questionTypeCode === 'date'"
          v-model="dateAnswers[question.id]"
          type="date"
          class="ui-input-pill max-w-xs text-xs"
        />

        <div
          v-else-if="question.questionTypeCode === 'boolean'"
          class="flex items-center gap-2.5"
        >
          <button
            type="button"
            class="rounded-xl border px-4 py-2 text-xs font-semibold transition-colors"
            :class="
              boolAnswers[question.id] === true
                ? 'border-brand-primary bg-brand-primary text-white'
                : 'border-border bg-canvas text-ink-secondary hover:border-brand-accent'
            "
            @click="boolAnswers[question.id] = true"
          >
            Sí
          </button>
          <button
            type="button"
            class="rounded-xl border px-4 py-2 text-xs font-semibold transition-colors"
            :class="
              boolAnswers[question.id] === false
                ? 'border-brand-primary bg-brand-primary text-white'
                : 'border-border bg-canvas text-ink-secondary hover:border-brand-accent'
            "
            @click="boolAnswers[question.id] = false"
          >
            No
          </button>
        </div>

        <div
          v-else-if="question.questionTypeCode === 'rating'"
          class="flex flex-wrap items-center gap-2"
        >
          <button
            v-for="score in [1, 2, 3, 4, 5]"
            :key="score"
            type="button"
            class="flex size-10 items-center justify-center rounded-xl border text-sm font-bold transition-colors"
            :class="
              ratingAnswers[question.id] === score
                ? 'border-brand-primary bg-brand-primary text-white'
                : 'border-border bg-canvas text-ink-secondary hover:border-brand-accent'
            "
            @click="ratingAnswers[question.id] = score"
          >
            {{ score }}
          </button>
          <span class="ml-1 text-[11px] text-ink-muted">
            (1 = Muy bajo, 5 = Excelente)
          </span>
        </div>

        <div
          v-else-if="question.questionTypeCode === 'single_choice'"
          class="space-y-2"
        >
          <label
            v-for="opt in activeOptions(question)"
            :key="opt.id"
            class="flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs transition-colors"
            :class="
              singleAnswers[question.id] === opt.id
                ? 'border-brand-primary bg-accent-soft/50 font-semibold text-brand-primary'
                : 'border-border bg-canvas text-ink-secondary hover:border-brand-accent'
            "
          >
            <input
              v-model="singleAnswers[question.id]"
              type="radio"
              :name="`q-${question.id}`"
              :value="opt.id"
              class="accent-brand-primary"
            />
            <span>{{ opt.optionText }}</span>
          </label>
        </div>

        <div
          v-else-if="question.questionTypeCode === 'multiple_choice'"
          class="space-y-2"
        >
          <label
            v-for="opt in activeOptions(question)"
            :key="opt.id"
            class="flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs transition-colors"
            :class="
              isOptionChecked(question.id, opt.id)
                ? 'border-brand-primary bg-accent-soft/50 font-semibold text-brand-primary'
                : 'border-border bg-canvas text-ink-secondary hover:border-brand-accent'
            "
          >
            <input
              type="checkbox"
              :checked="isOptionChecked(question.id, opt.id)"
              class="accent-brand-primary"
              @change="toggleMultiOption(question.id, opt.id)"
            />
            <span>{{ opt.optionText }}</span>
          </label>
        </div>
      </div>

      <div class="flex items-center justify-end gap-3 pt-2">
        <NuxtLink to="/forms" class="ui-btn-secondary px-4 py-2.5 text-xs">
          Cancelar
        </NuxtLink>
        <button
          type="submit"
          class="ui-btn-primary px-5 py-2.5 text-xs"
          :disabled="actionLoading"
        >
          <Send class="size-3.5" :stroke-width="2" />
          {{ actionLoading ? "Enviando..." : "Enviar respuestas" }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, CheckCircle2, Send } from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  roles: ["student", "graduate", "external", "company"],
  title: "Responder formulario",
});

const route = useRoute();
const toast = useToast();
const formStore = useFormStore();

const { currentForm, detailLoading, actionLoading } = storeToRefs(formStore);

const submitted = ref(false);
const textAnswers = reactive<Record<number, string>>({});
const numberAnswers = reactive<Record<number, string>>({});
const dateAnswers = reactive<Record<number, string>>({});
const boolAnswers = reactive<Record<number, boolean | null>>({});
const ratingAnswers = reactive<Record<number, number | null>>({});
const singleAnswers = reactive<Record<number, number | null>>({});
const multiAnswers = reactive<Record<number, number[]>>({});

const formId = computed(() => Number(route.params.id) || 0);
const assignmentId = computed(() => {
  const raw = Number(route.query.assignment_id);
  return Number.isInteger(raw) && raw > 0 ? raw : null;
});

const activeQuestions = computed(() => {
  if (!currentForm.value) return [];
  return [...currentForm.value.questions]
    .filter((q) => q.active)
    .sort((a, b) => a.order - b.order);
});

const activeOptions = (question: FormQuestionDetail) =>
  [...question.options].filter((o) => o.active).sort((a, b) => a.order - b.order);

const isOptionChecked = (questionId: number, optionId: number) => {
  return (multiAnswers[questionId] ?? []).includes(optionId);
};

const toggleMultiOption = (questionId: number, optionId: number) => {
  const current = multiAnswers[questionId] ?? [];
  if (current.includes(optionId)) {
    multiAnswers[questionId] = current.filter((id) => id !== optionId);
  } else {
    multiAnswers[questionId] = [...current, optionId];
  }
};

const handleSubmit = async () => {
  if (!currentForm.value || formId.value <= 0) return;

  const answers: SubmitFormAnswerInput[] = [];

  for (const question of activeQuestions.value) {
    const code = question.questionTypeCode;

    if (code === "short_text" || code === "long_text") {
      const val = (textAnswers[question.id] ?? "").trim();
      if (question.isRequired && !val) {
        toast.error(`Responde la pregunta obligatoria: "${question.prompt}".`);
        return;
      }
      if (val) {
        answers.push({ questionId: question.id, textValue: val });
      }
    } else if (code === "number") {
      const raw = (numberAnswers[question.id] ?? "").trim();
      if (question.isRequired && raw === "") {
        toast.error(`Responde la pregunta obligatoria: "${question.prompt}".`);
        return;
      }
      if (raw !== "") {
        const parsed = Number(raw);
        if (Number.isNaN(parsed)) {
          toast.error(`Ingresa un número válido en "${question.prompt}".`);
          return;
        }
        answers.push({ questionId: question.id, numberValue: parsed });
      }
    } else if (code === "date") {
      const val = (dateAnswers[question.id] ?? "").trim();
      if (question.isRequired && !val) {
        toast.error(`Selecciona una fecha en "${question.prompt}".`);
        return;
      }
      if (val) {
        answers.push({ questionId: question.id, dateValue: val });
      }
    } else if (code === "boolean") {
      const val = boolAnswers[question.id];
      if (question.isRequired && val !== true && val !== false) {
        toast.error(`Selecciona Sí o No en "${question.prompt}".`);
        return;
      }
      if (val === true || val === false) {
        answers.push({ questionId: question.id, boolValue: val });
      }
    } else if (code === "rating") {
      const val = ratingAnswers[question.id];
      if (question.isRequired && (!val || val < 1 || val > 5)) {
        toast.error(`Selecciona una calificación del 1 al 5 en "${question.prompt}".`);
        return;
      }
      if (val && val >= 1 && val <= 5) {
        answers.push({ questionId: question.id, numberValue: val });
      }
    } else if (code === "single_choice") {
      const val = singleAnswers[question.id];
      if (question.isRequired && (!val || val <= 0)) {
        toast.error(`Selecciona una opción en "${question.prompt}".`);
        return;
      }
      if (val && val > 0) {
        answers.push({ questionId: question.id, optionId: val });
      }
    } else if (code === "multiple_choice") {
      const vals = multiAnswers[question.id] ?? [];
      if (question.isRequired && vals.length === 0) {
        toast.error(`Selecciona al menos una opción en "${question.prompt}".`);
        return;
      }
      if (vals.length > 0) {
        answers.push({ questionId: question.id, optionIds: vals });
      }
    }
  }

  const res = await formStore.submitForm(formId.value, {
    assignmentId: assignmentId.value,
    answers,
  });

  if (res.isSuccess) {
    toast.success(
      res.getData?.message || "Formulario enviado exitosamente.",
    );
    submitted.value = true;
    await formStore.getMyForms();
  } else {
    toast.error(res.getError?.msg || "No se pudo enviar el formulario.");
  }
};

onMounted(async () => {
  if (formId.value > 0) {
    await formStore.getPublicFormById(formId.value);
  }
});
</script>
