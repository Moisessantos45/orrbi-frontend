<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="candidateDetail ? `Cambiar tipo: ${candidateLabel}` : 'Cambiar tipo de candidato'"
    confirm-label="Guardar cambio"
    width="560px"
    :disabled="subLoading || candidateDetailLoading || !canSubmit"
    @cancel="emit('close')"
    @confirm="handleSubmit"
  >
    <div
      v-if="candidateDetailLoading"
      class="py-12 text-center text-xs text-ink-muted"
    >
      Cargando ficha del candidato...
    </div>

    <div
      v-else-if="candidateDetail"
      class="max-h-[72vh] space-y-4 overflow-y-auto pr-1 text-xs"
    >
      <div
        class="rounded-xl border border-tag-yellow-border bg-tag-yellow-bg/60 p-3 text-tag-yellow-fg"
      >
        Esta operación actualizará el rol y perfil del candidato en una transacción, revocará sus sesiones activas, recalculará su embedding de matching y le enviará una notificación por correo.
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="rounded-xl border border-border bg-canvas px-3.5 py-2.5">
          <span class="block text-[11px] font-medium text-ink-muted">
            Tipo actual
          </span>
          <span class="mt-0.5 block text-sm font-semibold text-ink">
            {{ candidateTypeLabel(candidateDetail.candidateType) }}
          </span>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-semibold text-ink">
            Nuevo tipo de candidato *
          </label>
          <AtomsDynamicDropdown
            v-model="targetType"
            :options="targetTypeOptions"
            placeholder="Selecciona el nuevo tipo"
          />
        </div>
      </div>

      <div v-if="targetType === 'graduate'" class="space-y-2">
        <MoleculesInputField
          id="candidateGraduationYear"
          v-model="graduationYearInput"
          label="Año de egreso (obligatorio)"
          required
          type="number"
          placeholder="Ej. 2025"
        />
        <p class="text-[11px] text-ink-muted">
          Rango permitido: 1950 a 2100. El semestre actual se limpiará automáticamente.
        </p>
      </div>

      <div v-if="targetType === 'student'" class="space-y-2">
        <MoleculesInputField
          id="candidateSemester"
          v-model="semesterInput"
          label="Semestre (opcional)"
          type="number"
          placeholder="1 a 20"
        />
        <p class="text-[11px] text-ink-muted">
          El año de egreso previo se limpiará automáticamente.
        </p>
      </div>

      <div
        v-if="targetType === 'external'"
        class="rounded-xl border border-border bg-canvas p-3 text-ink-secondary"
      >
        Si el candidato cuenta con perfil académico previo, se conservará en su expediente sin eliminarlo.
      </div>

      <div
        v-if="requiresAcademicInput"
        class="space-y-3 rounded-2xl border border-border bg-canvas p-4"
      >
        <div>
          <p class="text-xs font-bold text-ink">
            Datos académicos obligatorios
          </p>
          <p class="mt-0.5 text-[11px] text-ink-muted">
            Este candidato no tiene perfil académico registrado; complétalo para asignarlo como {{ candidateTypeLabel(targetType) }}.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-xs font-semibold text-ink">
              Campus *
            </label>
            <AtomsDynamicDropdown
              v-model="academicForm.campusId"
              :options="campusOptions"
              placeholder="Selecciona un campus"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-ink">
              Facultad *
            </label>
            <AtomsDynamicDropdown
              v-model="academicForm.facultyId"
              :options="facultyOptions"
              placeholder="Selecciona una facultad"
              @update:model-value="handleFacultyChange"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-ink">
              Carrera *
            </label>
            <AtomsDynamicDropdown
              v-model="academicForm.careerId"
              :options="careerOptions"
              placeholder="Selecciona una carrera"
              :disabled="academicForm.facultyId <= 0"
            />
          </div>

          <MoleculesInputField
            id="candidateKeyUnique"
            v-model="academicForm.keyUnique"
            label="Matrícula / Clave única"
            required
            placeholder="Máximo 20 caracteres"
          />
        </div>
      </div>

      <div>
        <label
          for="candidateTypeNotes"
          class="mb-1.5 block text-xs font-semibold text-ink"
        >
          Notas de auditoría (opcional)
        </label>
        <textarea
          id="candidateTypeNotes"
          v-model="notes"
          rows="3"
          maxlength="1000"
          class="ui-input-pill h-auto resize-none py-2.5 text-xs"
          placeholder="Ej. Constancia de egreso validada en oficina de vinculación"
        />
      </div>
    </div>
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
  updated: [];
}>();

const toast = useToast();
const staffStore = useStaffStore();
const catalogStore = useCatalogStore();

const { candidateDetail, candidateDetailLoading, subLoading } =
  storeToRefs(staffStore);
const { campuses, faculties, careers } = storeToRefs(catalogStore);

const targetType = ref("");
const graduationYearInput = ref("");
const semesterInput = ref("");
const notes = ref("");
const academicForm = reactive<StaffCandidateAcademicInput>(
  structuredClone(initialStaffCandidateAcademicInput),
);

const candidateLabel = computed(() => {
  if (!candidateDetail.value) return "";
  const full =
    `${candidateDetail.value.firstName} ${candidateDetail.value.lastName}`.trim();
  return full || candidateDetail.value.email;
});

const allTypes: DropdownOption[] = [
  { id: "student", label: "Estudiante" },
  { id: "graduate", label: "Egresado" },
  { id: "external", label: "Externo" },
];

const targetTypeOptions = computed<DropdownOption[]>(() => {
  const current = (candidateDetail.value?.candidateType || "")
    .trim()
    .toLowerCase();
  return allTypes.filter((item) => item.id !== current);
});

const requiresAcademicInput = computed(() => {
  if (!candidateDetail.value) return false;
  const needsAcademic =
    targetType.value === "student" || targetType.value === "graduate";
  return needsAcademic && !candidateDetail.value.academicProfile;
});

const campusOptions = computed(() =>
  transformToDropdownOptions(campuses.value, "Selecciona un campus"),
);

const facultyOptions = computed(() =>
  transformToDropdownOptions(faculties.value, "Selecciona una facultad"),
);

const careerOptions = computed(() =>
  transformToDropdownOptions(careers.value, "Selecciona una carrera"),
);

const canSubmit = computed(() => {
  if (
    !candidateDetail.value ||
    !candidateDetail.value.fullProfile ||
    !targetType.value
  ) {
    return false;
  }
  if (targetType.value === "graduate") {
    const year = Number(graduationYearInput.value);
    if (!Number.isInteger(year) || year < 1950 || year > 2100) return false;
  }
  if (requiresAcademicInput.value) {
    if (
      academicForm.campusId <= 0 ||
      academicForm.facultyId <= 0 ||
      academicForm.careerId <= 0 ||
      !academicForm.keyUnique.trim()
    ) {
      return false;
    }
  }
  return true;
});

const handleFacultyChange = async (value: string | number | null) => {
  const facultyId = Number(value) || 0;
  academicForm.careerId = 0;
  await catalogStore.getCareers(facultyId);
};

const syncFromDetail = async () => {
  if (!props.open || !candidateDetail.value) return;
  targetType.value = String(targetTypeOptions.value[0]?.id ?? "");
  graduationYearInput.value = candidateDetail.value.academicProfile?.graduationYear
    ? String(candidateDetail.value.academicProfile.graduationYear)
    : "";
  semesterInput.value = candidateDetail.value.academicProfile?.semester
    ? String(candidateDetail.value.academicProfile.semester)
    : "";
  notes.value = "";
  Object.assign(
    academicForm,
    structuredClone(initialStaffCandidateAcademicInput),
  );

  if (!candidateDetail.value.academicProfile) {
    await Promise.all([
      catalogStore.getCampuses(),
      catalogStore.getFaculties(),
    ]);
  }
};

watch([() => props.open, candidateDetail], async ([isOpen, detail]) => {
  if (isOpen && detail) {
    await syncFromDetail();
  }
});

const handleSubmit = async () => {
  if (!candidateDetail.value) return;

  if (!targetType.value) {
    toast.error("Selecciona el nuevo tipo de candidato.");
    return;
  }

  let graduationYear: number | null = null;
  let semester: number | null = null;

  if (targetType.value === "graduate") {
    const parsedYear = Number(graduationYearInput.value);
    if (!Number.isInteger(parsedYear) || parsedYear < 1950 || parsedYear > 2100) {
      toast.error("Ingresa un año de egreso válido (1950 a 2100).");
      return;
    }
    graduationYear = parsedYear;
  }

  if (targetType.value === "student" && semesterInput.value.trim() !== "") {
    const parsedSemester = Number(semesterInput.value);
    if (!Number.isInteger(parsedSemester) || parsedSemester < 1 || parsedSemester > 20) {
      toast.error("El semestre debe ser un número entre 1 y 20.");
      return;
    }
    semester = parsedSemester;
  }

  let academic: StaffCandidateAcademicInput | null = null;
  if (requiresAcademicInput.value) {
    const keyUnique = academicForm.keyUnique.trim();
    if (
      academicForm.campusId <= 0 ||
      academicForm.facultyId <= 0 ||
      academicForm.careerId <= 0
    ) {
      toast.error("Campus, facultad y carrera son obligatorios.");
      return;
    }
    if (!keyUnique || keyUnique.length > 20) {
      toast.error("La matrícula es obligatoria (máximo 20 caracteres).");
      return;
    }
    academic = {
      campusId: academicForm.campusId,
      facultyId: academicForm.facultyId,
      careerId: academicForm.careerId,
      keyUnique,
    };
  }

  const res = await staffStore.changeCandidateType(candidateDetail.value.authId, {
    targetType: targetType.value,
    graduationYear,
    semester,
    notes: notes.value,
    academic,
  });

  if (res.isSuccess) {
    toast.success(
      res.getMessage || "Tipo de candidato actualizado exitosamente.",
    );
    emit("updated");
    emit("close");
  } else {
    toast.error(
      res.getError?.msg || "No se pudo cambiar el tipo de candidato.",
    );
  }
};
</script>
