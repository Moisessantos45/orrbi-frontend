<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="isEdit ? 'Editar formulario' : 'Nuevo formulario'"
    :confirm-label="isEdit ? 'Guardar cambios' : 'Crear formulario'"
    width="820px"
    :disabled="actionLoading || detailLoading"
    @cancel="emit('close')"
    @confirm="handleSubmit"
  >
    <div
      v-if="detailLoading"
      class="py-12 text-center text-xs text-ink-muted"
    >
      Cargando formulario...
    </div>

    <div v-else class="max-h-[74vh] space-y-5 overflow-y-auto pr-1 text-xs">
      <div
        v-if="hasExistingSubmissions"
        class="rounded-xl border border-tag-yellow-border bg-tag-yellow-bg/60 p-3 text-tag-yellow-fg"
      >
        Este formulario ya tiene {{ formEditor.submissionsCount }} respuestas registradas. Las preguntas y opciones existentes no se pueden eliminar, pero puedes editar su texto, desactivarlas o agregar nuevas.
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="sm:col-span-2">
          <MoleculesInputField
            id="formTitle"
            v-model="formEditor.title"
            label="Título del formulario"
            required
            placeholder="Ej. Encuesta de seguimiento de egresados 2026"
          />
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-semibold text-ink">
            Tipo de formulario *
          </label>
          <AtomsDynamicDropdown
            v-model="formEditor.formTypeId"
            :options="formTypeOptions"
            placeholder="Selecciona un tipo"
          />
        </div>

        <div v-if="!isEdit">
          <label class="mb-1.5 block text-xs font-semibold text-ink">
            Estatus inicial
          </label>
          <AtomsDynamicDropdown
            v-model="formEditor.statusName"
            :options="initialStatusOptions"
            placeholder="Selecciona estatus"
          />
        </div>

        <div class="sm:col-span-2">
          <label
            for="formDescription"
            class="mb-1.5 block text-xs font-semibold text-ink"
          >
            Descripción
          </label>
          <textarea
            id="formDescription"
            v-model="formEditor.description"
            rows="2"
            class="ui-input-pill h-auto resize-none py-2.5 text-xs"
            placeholder="Propósito e instrucciones generales del formulario..."
          />
        </div>

        <div>
          <label
            for="formStartsAt"
            class="mb-1.5 block text-xs font-semibold text-ink"
          >
            Inicio de vigencia (opcional)
          </label>
          <input
            id="formStartsAt"
            v-model="formEditor.startsAt"
            type="datetime-local"
            class="ui-input-pill text-xs"
          />
        </div>

        <div>
          <label
            for="formEndsAt"
            class="mb-1.5 block text-xs font-semibold text-ink"
          >
            Fin de vigencia (opcional)
          </label>
          <input
            id="formEndsAt"
            v-model="formEditor.endsAt"
            type="datetime-local"
            class="ui-input-pill text-xs"
          />
        </div>
      </div>

      <div class="space-y-2.5 rounded-2xl border border-border bg-canvas p-4">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Audiencia y configuración
        </p>
        <div class="flex flex-wrap gap-4">
          <label class="flex cursor-pointer items-center gap-2 text-xs text-ink">
            <input
              v-model="formEditor.forStudents"
              type="checkbox"
              class="accent-brand-primary"
            />
            Estudiantes
          </label>
          <label class="flex cursor-pointer items-center gap-2 text-xs text-ink">
            <input
              v-model="formEditor.forGraduates"
              type="checkbox"
              class="accent-brand-primary"
            />
            Egresados
          </label>
          <label class="flex cursor-pointer items-center gap-2 text-xs text-ink">
            <input
              v-model="formEditor.forExternals"
              type="checkbox"
              class="accent-brand-primary"
            />
            Externos
          </label>
          <label class="flex cursor-pointer items-center gap-2 text-xs text-ink">
            <input
              v-model="formEditor.forCompanies"
              type="checkbox"
              class="accent-brand-primary"
            />
            Empresas
          </label>
          <label class="flex cursor-pointer items-center gap-2 text-xs text-ink">
            <input
              v-model="formEditor.allowMultiple"
              type="checkbox"
              class="accent-brand-primary"
            />
            Permitir múltiples envíos por usuario
          </label>
        </div>
      </div>

      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs font-bold text-ink">
            Preguntas ({{ formEditor.questions.length }})
          </p>
          <button
            type="button"
            class="ui-btn-secondary px-3 py-1.5 text-[11px]"
            @click="addQuestion"
          >
            <Plus class="size-3.5" :stroke-width="2" />
            Agregar pregunta
          </button>
        </div>

        <div
          v-if="formEditor.questions.length === 0"
          class="rounded-2xl border border-dashed border-border bg-canvas py-8 text-center text-xs text-ink-muted"
        >
          Agrega al menos una pregunta para guardar el formulario.
        </div>

        <div
          v-for="(question, qIdx) in formEditor.questions"
          :key="qIdx"
          class="space-y-3 rounded-2xl border border-border bg-surface p-4"
          :class="!question.active ? 'opacity-65' : ''"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-[11px] font-bold text-brand-primary">
              Pregunta #{{ qIdx + 1 }}
            </span>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                class="ui-btn-secondary size-7 p-0 disabled:opacity-40"
                :disabled="qIdx === 0"
                title="Subir"
                @click="moveQuestion(qIdx, -1)"
              >
                <ArrowUp class="size-3.5" :stroke-width="2" />
              </button>
              <button
                type="button"
                class="ui-btn-secondary size-7 p-0 disabled:opacity-40"
                :disabled="qIdx === formEditor.questions.length - 1"
                title="Bajar"
                @click="moveQuestion(qIdx, 1)"
              >
                <ArrowDown class="size-3.5" :stroke-width="2" />
              </button>
              <button
                v-if="hasExistingSubmissions && question.id"
                type="button"
                class="ui-btn-secondary px-2.5 py-1 text-[11px]"
                @click="question.active = !question.active"
              >
                {{ question.active ? "Desactivar" : "Reactivar" }}
              </button>
              <button
                v-else
                type="button"
                class="ui-btn-secondary size-7 p-0 text-tag-red-fg hover:bg-tag-red-bg"
                title="Eliminar pregunta"
                @click="removeQuestion(qIdx)"
              >
                <Trash2 class="size-3.5" :stroke-width="2" />
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div class="sm:col-span-7">
              <label class="mb-1 block text-[11px] font-semibold text-ink">
                Enunciado *
              </label>
              <input
                v-model="question.prompt"
                type="text"
                class="ui-input-pill text-xs"
                placeholder="Escribe la pregunta..."
              />
            </div>

            <div class="sm:col-span-5">
              <label class="mb-1 block text-[11px] font-semibold text-ink">
                Tipo de pregunta *
              </label>
              <AtomsDynamicDropdown
                v-model="question.questionTypeId"
                :options="questionTypeOptions"
                placeholder="Tipo"
                :disabled="hasExistingSubmissions && Boolean(question.id)"
                @update:model-value="onQuestionTypeChange(qIdx)"
              />
            </div>

            <div class="sm:col-span-8">
              <label class="mb-1 block text-[11px] font-semibold text-ink">
                Texto de ayuda (opcional)
              </label>
              <input
                v-model="question.helpText"
                type="text"
                class="ui-input-pill text-xs"
                placeholder="Aclaración breve para el respondiente"
              />
            </div>

            <div class="flex items-end pb-2 sm:col-span-4">
              <label class="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                <input
                  v-model="question.isRequired"
                  type="checkbox"
                  class="accent-brand-primary"
                />
                Obligatoria
              </label>
            </div>
          </div>

          <div
            v-if="questionNeedsOptions(question.questionTypeId)"
            class="space-y-2 rounded-xl border border-border bg-canvas p-3"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-semibold text-ink-secondary">
                Opciones de respuesta
              </span>
              <button
                type="button"
                class="ui-btn-secondary px-2.5 py-1 text-[11px]"
                @click="addOption(qIdx)"
              >
                <Plus class="size-3" :stroke-width="2" />
                Agregar opción
              </button>
            </div>

            <div
              v-for="(option, oIdx) in question.options"
              :key="oIdx"
              class="flex items-center gap-2"
            >
              <span class="w-5 text-center text-[11px] text-ink-muted">
                {{ oIdx + 1 }}.
              </span>
              <input
                v-model="option.optionText"
                type="text"
                class="ui-input-pill h-9 flex-1 text-xs"
                :class="!option.active ? 'opacity-60 line-through' : ''"
                placeholder="Texto de la opción"
              />
              <button
                v-if="hasExistingSubmissions && option.id"
                type="button"
                class="ui-btn-secondary px-2 py-1 text-[10px]"
                @click="option.active = !option.active"
              >
                {{ option.active ? "Ocultar" : "Mostrar" }}
              </button>
              <button
                v-else
                type="button"
                class="ui-btn-secondary size-7 p-0 text-tag-red-fg hover:bg-tag-red-bg"
                title="Eliminar opción"
                @click="removeOption(qIdx, oIdx)"
              >
                <Trash2 class="size-3" :stroke-width="2" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-vue-next";
import { useToast } from "vue-toastification";

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
  saved: [];
}>();

const toast = useToast();
const formStore = useFormStore();
const { catalogs, formEditor, detailLoading, actionLoading } =
  storeToRefs(formStore);

const isEdit = computed(() => Boolean(formEditor.value.id && formEditor.value.id > 0));
const hasExistingSubmissions = computed(
  () => Boolean(formEditor.value.submissionsCount && formEditor.value.submissionsCount > 0),
);

const formTypeOptions = computed<DropdownOption[]>(() =>
  catalogs.value.formTypes.map((item) => ({
    id: item.id,
    label: item.name,
  })),
);

const questionTypeOptions = computed<DropdownOption[]>(() =>
  catalogs.value.questionTypes.map((item) => ({
    id: item.id,
    label: item.name,
  })),
);

const initialStatusOptions = computed<DropdownOption[]>(() =>
  catalogs.value.statuses
    .filter((s) => s.name === "borrador" || s.name === "activo")
    .map((s) => ({
      id: s.name,
      label: s.name.charAt(0).toUpperCase() + s.name.slice(1),
    })),
);

const questionTypeCodeById = (typeId: number) => {
  return (
    catalogs.value.questionTypes.find((item) => item.id === typeId)?.code ?? ""
  );
};

const questionNeedsOptions = (typeId: number) => {
  const code = questionTypeCodeById(typeId);
  return code === "single_choice" || code === "multiple_choice";
};

const addQuestion = () => {
  const defaultTypeId = catalogs.value.questionTypes[0]?.id ?? 0;
  const needsOpts = questionNeedsOptions(defaultTypeId);
  formEditor.value.questions.push({
    questionTypeId: defaultTypeId,
    prompt: "",
    helpText: "",
    isRequired: true,
    order: formEditor.value.questions.length + 1,
    active: true,
    options: needsOpts
      ? [
          { optionText: "", order: 1, active: true },
          { optionText: "", order: 2, active: true },
        ]
      : [],
  });
};

const removeQuestion = (index: number) => {
  formEditor.value.questions.splice(index, 1);
};

const moveQuestion = (index: number, delta: number) => {
  const target = index + delta;
  if (target < 0 || target >= formEditor.value.questions.length) return;
  const [moved] = formEditor.value.questions.splice(index, 1);
  if (moved) {
    formEditor.value.questions.splice(target, 0, moved);
  }
};

const onQuestionTypeChange = (qIdx: number) => {
  const question = formEditor.value.questions[qIdx];
  if (!question) return;
  if (questionNeedsOptions(question.questionTypeId)) {
    if (question.options.length === 0) {
      question.options = [
        { optionText: "", order: 1, active: true },
        { optionText: "", order: 2, active: true },
      ];
    }
  } else {
    question.options = [];
  }
};

const addOption = (qIdx: number) => {
  const question = formEditor.value.questions[qIdx];
  if (!question) return;
  question.options.push({
    optionText: "",
    order: question.options.length + 1,
    active: true,
  });
};

const removeOption = (qIdx: number, oIdx: number) => {
  const question = formEditor.value.questions[qIdx];
  if (!question) return;
  question.options.splice(oIdx, 1);
};

watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) return;
    await formStore.getCatalogs();
  },
);

const handleSubmit = async () => {
  if (formEditor.value.title.trim().length < 3) {
    toast.error("El título debe tener al menos 3 caracteres.");
    return;
  }
  if (formEditor.value.formTypeId <= 0) {
    toast.error("Selecciona un tipo de formulario.");
    return;
  }
  if (formEditor.value.questions.length === 0) {
    toast.error("Agrega al menos una pregunta.");
    return;
  }

  for (let i = 0; i < formEditor.value.questions.length; i++) {
    const q = formEditor.value.questions[i];
    if (!q) continue;
    if (!q.prompt.trim()) {
      toast.error(`Escribe el enunciado de la pregunta #${i + 1}.`);
      return;
    }
    if (q.questionTypeId <= 0) {
      toast.error(`Selecciona el tipo de la pregunta #${i + 1}.`);
      return;
    }
    if (questionNeedsOptions(q.questionTypeId)) {
      const validOpts = q.options.filter((o) => o.optionText.trim() !== "");
      if (validOpts.length < 2) {
        toast.error(
          `La pregunta #${i + 1} requiere al menos 2 opciones de respuesta.`,
        );
        return;
      }
    }
  }

  const payload: SaveFormPayload = JSON.parse(
    JSON.stringify(toRaw(formEditor.value)),
  );

  const res =
    isEdit.value && payload.id
      ? await formStore.updateForm(payload.id, payload)
      : await formStore.createForm(payload);

  if (res.isSuccess) {
    toast.success(
      res.getData?.message ||
        (isEdit.value
          ? "Formulario actualizado exitosamente."
          : "Formulario creado exitosamente."),
    );
    emit("saved");
    emit("close");
  } else {
    toast.error(res.getError?.msg || "No se pudo guardar el formulario.");
  }
};
</script>
