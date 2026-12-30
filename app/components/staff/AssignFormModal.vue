<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="`Asignar formulario: ${formTitle}`"
    confirm-label="Asignar formulario"
    width="520px"
    :disabled="actionLoading || selectedAuthId <= 0"
    @cancel="emit('close')"
    @confirm="handleSubmit"
  >
    <div class="space-y-4 text-xs">
      <p class="rounded-xl border border-border bg-canvas p-3 text-ink-secondary">
        Busca un candidato por matrícula, correo o nombre para asignarle este formulario activo directamente en su bandeja.
      </p>

      <div>
        <label class="mb-1.5 block text-xs font-semibold text-ink">
          Buscar candidato
        </label>
        <div class="relative">
          <Search
            class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
            :stroke-width="2"
          />
          <input
            v-model="candidateSearch"
            type="text"
            class="ui-input-pill pl-9 text-xs"
            placeholder="Matrícula, correo o nombre..."
            @input="onSearchInput"
          />
        </div>
      </div>

      <div
        v-if="candidatesLoading"
        class="py-3 text-center text-[11px] text-ink-muted"
      >
        Buscando candidatos...
      </div>

      <div
        v-else-if="candidates.length > 0"
        class="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-border bg-canvas p-2"
      >
        <button
          v-for="item in candidates"
          :key="item.authId"
          type="button"
          class="flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors"
          :class="
            selectedAuthId === item.authId
              ? 'border-brand-primary bg-accent-soft/60 text-brand-primary'
              : 'border-transparent bg-surface text-ink hover:border-border'
          "
          @click="selectedAuthId = item.authId"
        >
          <div class="min-w-0">
            <p class="truncate font-semibold">
              {{ `${item.firstName} ${item.lastName}`.trim() || item.email }}
            </p>
            <p class="truncate text-[11px] text-ink-muted">
              {{ item.email }}
              <span v-if="item.keyUnique"> · {{ item.keyUnique }}</span>
            </p>
          </div>
          <span class="shrink-0 text-[10px] font-semibold text-ink-secondary">
            {{ candidateTypeLabel(item.candidateType) }}
          </span>
        </button>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <MoleculesInputField
          id="assignAuthId"
          v-model="manualAuthId"
          label="ID de cuenta (auth_id)"
          type="number"
          placeholder="Seleccionado o manual"
        />

        <div>
          <label class="mb-1.5 block text-xs font-semibold text-ink">
            Contexto de asignación
          </label>
          <AtomsDynamicDropdown
            v-model="contextType"
            :options="contextOptions"
            placeholder="Contexto"
          />
        </div>
      </div>
    </div>
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
import { Search } from "lucide-vue-next";
import { useToast } from "vue-toastification";

const props = defineProps<{
  open: boolean;
  formId: number;
  formTitle: string;
}>();

const emit = defineEmits<{
  close: [];
  assigned: [];
}>();

const toast = useToast();
const formStore = useFormStore();
const staffStore = useStaffStore();

const { actionLoading } = storeToRefs(formStore);
const { candidates, candidatesLoading, candidatesPaginated } =
  storeToRefs(staffStore);

const candidateSearch = ref("");
const selectedAuthId = ref(0);
const manualAuthId = ref("");
const contextType = ref("manual");

let searchTimer: ReturnType<typeof setTimeout> | null = null;

const contextOptions: DropdownOption[] = [
  { id: "manual", label: "Asignación manual" },
  { id: "graduation", label: "Seguimiento de egreso" },
  { id: "job_start", label: "Inicio de trabajo" },
  { id: "job_end", label: "Fin de trabajo" },
  { id: "satisfaction", label: "Satisfacción" },
];

watch(selectedAuthId, (val) => {
  manualAuthId.value = val > 0 ? String(val) : "";
});

watch(manualAuthId, (val) => {
  const parsed = Number(val);
  selectedAuthId.value = Number.isInteger(parsed) && parsed > 0 ? parsed : 0;
});

watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) return;
    candidateSearch.value = "";
    selectedAuthId.value = 0;
    manualAuthId.value = "";
    contextType.value = "manual";
    candidatesPaginated.value.q = "";
    candidatesPaginated.value.candidateType = "";
    candidatesPaginated.value.statusId = 0;
    candidatesPaginated.value.page = 1;
    await staffStore.getCandidates();
  },
);

const onSearchInput = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(async () => {
    candidatesPaginated.value.q = candidateSearch.value;
    candidatesPaginated.value.page = 1;
    await staffStore.getCandidates();
  }, 500);
};

const handleSubmit = async () => {
  if (props.formId <= 0 || selectedAuthId.value <= 0) {
    toast.error("Selecciona o ingresa un usuario válido.");
    return;
  }

  const res = await formStore.assignForm(props.formId, {
    authId: selectedAuthId.value,
    contextType: contextType.value,
    contextId: null,
  });

  if (res.isSuccess) {
    toast.success(res.getMessage || "Formulario asignado exitosamente.");
    emit("assigned");
    emit("close");
  } else {
    toast.error(res.getError?.msg || "No se pudo asignar el formulario.");
  }
};

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>
