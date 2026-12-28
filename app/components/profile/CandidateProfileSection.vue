<template>
  <div class="space-y-6">
    <MoleculesDemoAccountBanner v-if="isDemoAccount" />

    <div
      v-if="isFirstSetup"
      class="flex items-start gap-3 rounded-2xl border border-brand-accent/30 bg-accent-soft p-4"
    >
      <span
        class="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface text-brand-primary"
      >
        <GraduationCap class="size-4" :stroke-width="2" />
      </span>
      <div>
        <p class="text-xs font-semibold text-brand-primary">
          Completa tu perfil de candidato ({{ roleLabel }})
        </p>
        <p class="mt-0.5 text-xs leading-relaxed text-ink-secondary">
          Completa tus datos personales{{
            isAcademicRequired ? " y académicos obligatorios" : ""
          }}
          para activar el match inteligente de vacantes en Orrbi.
        </p>
      </div>
    </div>

    <div
      v-if="!isFirstSetup"
      class="flex flex-col items-center rounded-2xl border border-border bg-canvas p-6 text-center"
    >
      <div class="relative">
        <div
          class="flex size-24 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-ink-muted"
        >
          <UserIcon
            v-if="!profile.avatarUrl"
            class="size-10 text-ink-muted"
            :stroke-width="1.5"
          />
          <img
            v-else
            :src="profile.avatarUrl"
            alt="Avatar"
            class="size-full object-cover"
          />
        </div>

        <label
          class="ui-btn-primary absolute bottom-0 right-0 size-8 p-0"
          :class="{
            'pointer-events-none cursor-not-allowed opacity-50':
              subLoading || !hasProfileId,
          }"
          :title="
            !hasProfileId
              ? 'Completa tu perfil para subir una foto'
              : 'Cambiar foto de perfil'
          "
        >
          <Camera class="size-3.5" :stroke-width="1.75" />
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="hidden"
            :disabled="subLoading || !hasProfileId"
            @change="handleAvatarChange"
          />
        </label>
      </div>

      <h2 class="mt-4 text-base font-bold text-ink">{{ fullName }}</h2>
      <p class="mt-0.5 text-xs text-ink-muted">
        {{ profile.email || authData.email }}
      </p>

      <div class="mt-3 flex flex-wrap items-center justify-center gap-2">
        <span
          class="rounded-full bg-accent-soft px-3 py-1 text-[11px] font-semibold text-brand-primary"
        >
          {{ roleLabel }}
        </span>

        <label
          class="ui-btn-secondary h-8 cursor-pointer px-3 text-xs"
          :class="{
            'pointer-events-none cursor-not-allowed opacity-50':
              subLoading || !hasProfileId,
          }"
          :title="
            !hasProfileId
              ? 'Completa tu perfil para subir tu CV'
              : 'Subir CV en PDF'
          "
        >
          <FileText class="size-3.5 text-brand-primary" :stroke-width="2" />
          <span>{{
            profile.curriculumVitaeUrl ? "Actualizar CV (PDF)" : "Subir CV (PDF)"
          }}</span>
          <input
            type="file"
            accept="application/pdf"
            class="hidden"
            :disabled="subLoading || !hasProfileId"
            @change="handleCvChange"
          />
        </label>

        <NuxtLink
          v-if="hasProfileId"
          to="/cv-editor"
          class="ui-btn-primary h-8 px-3 text-xs"
        >
          Editor CV (Typst)
        </NuxtLink>

        <a
          v-if="profile.curriculumVitaeUrl"
          :href="profile.curriculumVitaeUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="text-xs font-semibold text-brand-primary hover:text-brand-accent hover:underline"
        >
          Ver CV actual
        </a>
      </div>
    </div>

    <form
      class="space-y-6 rounded-2xl border border-border bg-canvas p-6"
      @submit.prevent="handleSave"
    >
      <div class="border-b border-border pb-3">
        <h2 class="text-sm font-semibold text-ink">Datos personales</h2>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MoleculesInputField
          id="candFirstName"
          v-model="form.firstName"
          label="Nombre"
          required
          type="text"
          placeholder="Ana"
        />

        <MoleculesInputField
          id="candLastName"
          v-model="form.lastName"
          label="Apellido"
          required
          type="text"
          placeholder="López"
        />

        <MoleculesInputField
          id="candCurp"
          v-model="form.curp"
          label="CURP"
          type="text"
          placeholder="LOPA010101MSLRRN01"
        />

        <MoleculesInputField
          id="candImmigration"
          v-model="form.immigrationNumber"
          label="Número migratorio (opcional)"
          type="text"
          placeholder="Solo extranjeros"
        />

        <MoleculesInputField
          id="candPhone"
          v-model="form.phone"
          label="Teléfono fijo"
          type="tel"
          placeholder="6671234567"
        />

        <MoleculesInputField
          id="candCellPhone"
          v-model="form.cellPhone"
          label="Celular"
          required
          type="tel"
          placeholder="6677654321"
        />

        <div>
          <AtomsLabelAtom id="candSex" label="Sexo" />
          <AtomsDynamicDropdown
            v-model="form.sex"
            :options="sexOptions"
            default-label="Selecciona una opción"
            rounded-class="rounded-xl"
          />
        </div>

        <MoleculesInputField
          id="candBirthDate"
          v-model="form.birthDate"
          label="Fecha de nacimiento"
          required
          type="date"
        />

        <div>
          <AtomsLabelAtom id="candCountry" label="País" />
          <AtomsDynamicDropdown
            v-model="form.countryId"
            :options="countryOptions"
            :has-more="hasMoreCountries"
            :loading-more="countriesLoading"
            :searchable="true"
            search-placeholder="Buscar país..."
            default-label="Selecciona un país"
            rounded-class="rounded-xl"
            @change="handleCountryChange"
            @load-more="catalogStore.loadMoreCountries()"
            @search="(q) => catalogStore.getCountries(q)"
          />
        </div>

        <div>
          <AtomsLabelAtom id="candState" label="Estado" />
          <AtomsDynamicDropdown
            v-model="form.stateId"
            :options="stateOptions"
            :disabled="!form.countryId"
            :has-more="hasMoreStates"
            :loading-more="statesLoading"
            :searchable="true"
            search-placeholder="Buscar estado..."
            default-label="Selecciona un estado"
            rounded-class="rounded-xl"
            @change="handleStateChange"
            @load-more="catalogStore.loadMoreStates()"
            @search="(q) => catalogStore.getStates(form.countryId, q)"
          />
        </div>

        <div>
          <AtomsLabelAtom id="candCity" label="Ciudad" />
          <AtomsDynamicDropdown
            v-model="form.cityId"
            :options="cityOptions"
            :disabled="!form.stateId"
            :has-more="hasMoreCities"
            :loading-more="citiesLoading"
            :searchable="true"
            search-placeholder="Buscar ciudad..."
            default-label="Selecciona una ciudad"
            rounded-class="rounded-xl"
            @load-more="catalogStore.loadMoreCities()"
            @search="(q) => catalogStore.getCities(form.stateId, q)"
          />
        </div>

        <MoleculesInputField
          id="candStreet"
          v-model="form.street"
          label="Calle"
          required
          type="text"
          placeholder="Av. Universidad"
        />

        <MoleculesInputField
          id="candExtNum"
          v-model="form.externalNumber"
          label="Número exterior"
          required
          type="text"
          placeholder="100"
        />

        <MoleculesInputField
          id="candIntNum"
          v-model="form.internalNumber"
          label="Número interior (opcional)"
          type="text"
          placeholder=""
        />

        <MoleculesInputField
          id="candLinkedin"
          v-model="form.linkedinUrl"
          label="LinkedIn"
          type="url"
          placeholder="https://linkedin.com/in/..."
          class-name="sm:col-span-2"
        />

        <div class="sm:col-span-2">
          <label
            for="candDescription"
            class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
          >
            Resumen profesional
          </label>
          <textarea
            id="candDescription"
            v-model="form.description"
            rows="3"
            required
            placeholder="Describe tu enfoque profesional, intereses y fortalezas"
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>
      </div>

      <template v-if="isAcademicRequired">
        <div class="border-b border-border pb-3 pt-2">
          <h3 class="text-sm font-semibold text-ink">Información académica</h3>
          <p class="mt-0.5 text-xs text-ink-muted">
            Obligatoria para estudiantes y egresados.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <AtomsLabelAtom id="candCampus" label="Campus" />
            <AtomsDynamicDropdown
              v-model="academicForm.campusId"
              :options="campusOptions"
              default-label="Selecciona un campus"
              rounded-class="rounded-xl"
            />
          </div>

          <div>
            <AtomsLabelAtom id="candFaculty" label="Facultad" />
            <AtomsDynamicDropdown
              v-model="academicForm.facultyId"
              :options="facultyOptions"
              default-label="Selecciona una facultad"
              rounded-class="rounded-xl"
              @change="handleFacultyChange"
            />
          </div>

          <div>
            <AtomsLabelAtom id="candCareer" label="Carrera" />
            <AtomsDynamicDropdown
              v-model="academicForm.careerId"
              :options="careerOptions"
              :disabled="!academicForm.facultyId"
              default-label="Selecciona una carrera"
              rounded-class="rounded-xl"
            />
          </div>

          <MoleculesInputField
            id="candKeyUnique"
            v-model="academicForm.keyUnique"
            label="Matrícula / Clave única"
            required
            type="text"
            placeholder="20201234"
          />

          <MoleculesInputField
            v-if="currentRoleName === 'student'"
            id="candSemester"
            v-model="semesterInput"
            label="Semestre actual"
            type="number"
            min="1"
            max="16"
            placeholder="8"
          />

          <MoleculesInputField
            v-if="currentRoleName === 'graduate'"
            id="candGradYear"
            v-model="gradYearInput"
            label="Año de egreso"
            type="number"
            min="1970"
            max="2035"
            placeholder="2025"
          />
        </div>
      </template>

      <div class="border-b border-border pb-3 pt-2">
        <h3 class="text-sm font-semibold text-ink">Preferencias laborales</h3>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <AtomsLabelAtom id="candModality" label="Modalidad preferida" />
          <AtomsDynamicDropdown
            v-model="preferredModalityInput"
            :options="modalityOptions"
            default-label="Sin preferencia"
            rounded-class="rounded-xl"
          />
        </div>

        <div>
          <AtomsLabelAtom id="candJobType" label="Tipo de empleo" />
          <AtomsDynamicDropdown
            v-model="preferredJobTypeInput"
            :options="jobTypeOptions"
            default-label="Sin preferencia"
            rounded-class="rounded-xl"
          />
        </div>

        <MoleculesInputField
          id="candSalary"
          v-model="expectedSalaryInput"
          label="Salario esperado (MXN)"
          type="number"
          min="0"
          placeholder="18000"
        />
      </div>

      <label
        for="candReceiveRecommendations"
        class="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-brand-accent/70"
      >
        <input
          id="candReceiveRecommendations"
          v-model="form.receiveRecommendations"
          type="checkbox"
          class="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-border accent-brand-primary"
        />
        <div class="space-y-0.5">
          <p class="text-xs font-semibold text-ink">
            Recibir recomendaciones de vacantes por correo
          </p>
          <p class="text-[11px] leading-relaxed text-ink-muted">
            Enviaremos periódicamente un resumen con las 3 vacantes más compatibles con tu perfil (sin repetir vacantes ya recomendadas ni postuladas).
          </p>
        </div>
      </label>

      <div class="flex justify-end pt-2">
        <button
          type="submit"
          class="ui-btn-primary h-10 px-6 text-xs disabled:opacity-60"
          :disabled="loading || (!isFirstSetup && isDemoAccount)"
        >
          {{
            loading
              ? "Guardando..."
              : isFirstSetup
                ? "Completar perfil"
                : "Guardar cambios"
          }}
        </button>
      </div>
    </form>

    <template v-if="!isFirstSetup">
      <div class="space-y-4 rounded-2xl border border-border bg-canvas p-6">
        <div class="border-b border-border pb-3">
          <h2 class="text-sm font-semibold text-ink">Habilidades</h2>
        </div>

        <form
          class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end"
          @submit.prevent="handleAddSkill"
        >
          <div>
            <AtomsLabelAtom id="newSkillId" label="Habilidad" />
            <AtomsDynamicDropdown
              v-model="newSkillId"
              :options="skillCatalogOptions"
              :has-more="hasMoreSkills"
              :loading-more="skillsLoading"
              :searchable="true"
              search-placeholder="Buscar habilidad..."
              default-label="Selecciona una habilidad"
              rounded-class="rounded-xl"
              @load-more="catalogStore.loadMoreSkills()"
              @search="(q) => catalogStore.getSkills({ q })"
            />
          </div>

          <div>
            <AtomsLabelAtom id="newSkillLevel" label="Nivel" />
            <AtomsDynamicDropdown
              v-model="newSkillLevel"
              :options="skillLevelOptions"
              default-label="Nivel"
              rounded-class="rounded-xl"
            />
          </div>

          <button
            type="submit"
            class="ui-btn-primary h-10 px-4 text-xs disabled:opacity-60"
            :disabled="subLoading"
          >
            Agregar habilidad
          </button>
        </form>

        <div v-if="skills.length === 0" class="text-xs text-ink-muted">
          Aún no has agregado habilidades.
        </div>

        <div v-else class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div
            v-for="item in skills"
            :key="item.id"
            class="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs"
          >
            <span class="truncate font-semibold text-ink">{{ item.skillName }}</span>
            <div class="flex shrink-0 items-center gap-2">
              <div class="w-32">
                <AtomsDynamicDropdown
                  :model-value="item.level"
                  :options="skillLevelOptions"
                  :disabled="subLoading"
                  rounded-class="rounded-xl"
                  @change="(val) => handleUpdateSkill(item.id, Number(val))"
                />
              </div>
              <button
                type="button"
                class="text-ink-muted hover:text-tag-red-fg"
                @click="handleDeleteSkill(item.id)"
              >
                <X class="size-4" :stroke-width="2" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="space-y-4 rounded-2xl border border-border bg-canvas p-6">
        <div class="border-b border-border pb-3">
          <h2 class="text-sm font-semibold text-ink">Idiomas</h2>
        </div>

        <form
          class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end"
          @submit.prevent="handleAddLanguage"
        >
          <div>
            <AtomsLabelAtom id="newLanguageId" label="Idioma" />
            <AtomsDynamicDropdown
              v-model="newLanguageId"
              :options="languageCatalogOptions"
              default-label="Selecciona un idioma"
              rounded-class="rounded-xl"
            />
          </div>

          <div>
            <AtomsLabelAtom id="newLanguageLevel" label="Nivel" />
            <AtomsDynamicDropdown
              v-model="newLanguageLevel"
              :options="languageLevelOptions"
              default-label="Nivel"
              rounded-class="rounded-xl"
            />
          </div>

          <button
            type="submit"
            class="ui-btn-primary h-10 px-4 text-xs disabled:opacity-60"
            :disabled="subLoading"
          >
            Agregar idioma
          </button>
        </form>

        <div v-if="languages.length === 0" class="text-xs text-ink-muted">
          Aún no has agregado idiomas.
        </div>

        <div v-else class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div
            v-for="item in languages"
            :key="item.id"
            class="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs"
          >
            <span class="truncate font-semibold text-ink">{{ item.languageName }}</span>
            <div class="flex shrink-0 items-center gap-2">
              <div class="w-28">
                <AtomsDynamicDropdown
                  :model-value="item.level"
                  :options="languageLevelOptions"
                  :disabled="subLoading"
                  rounded-class="rounded-xl"
                  @change="(val) => handleUpdateLanguage(item.id, String(val))"
                />
              </div>
              <button
                type="button"
                class="text-ink-muted hover:text-tag-red-fg"
                @click="handleDeleteLanguage(item.id)"
              >
                <X class="size-4" :stroke-width="2" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="space-y-4 rounded-2xl border border-border bg-canvas p-6">
        <div class="border-b border-border pb-3">
          <h2 class="text-sm font-semibold text-ink">
            Trayectoria y experiencia
          </h2>
        </div>

        <form class="space-y-3" @submit.prevent="handleAddTrajectory">
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <MoleculesInputField
              id="trajTitle"
              v-model="trajectoryForm.title"
              label="Título"
              required
              type="text"
              placeholder="Proyecto de Telemetría"
            />
            <MoleculesInputField
              id="trajCompany"
              v-model="trajectoryForm.companyName"
              label="Empresa / Organización"
              required
              type="text"
              placeholder="Lab UAS"
            />
            <MoleculesInputField
              id="trajPosition"
              v-model="trajectoryForm.position"
              label="Puesto / Rol"
              required
              type="text"
              placeholder="Desarrollador Backend"
            />
            <MoleculesInputField
              id="trajStart"
              v-model="trajectoryForm.startDate"
              label="Fecha de inicio"
              required
              type="date"
            />
            <MoleculesInputField
              id="trajEnd"
              v-model="trajectoryForm.endDate"
              label="Fecha de fin (vacío si es actual)"
              type="date"
            />
            <MoleculesInputField
              id="trajDesc"
              v-model="trajectoryForm.description"
              label="Descripción"
              required
              type="text"
              placeholder="APIs REST con Go y PostgreSQL"
            />
          </div>

          <div class="flex justify-end gap-2">
            <button
              v-if="editingTrajectoryId"
              type="button"
              class="ui-btn-secondary h-9 px-4 text-xs"
              @click="cancelEditTrajectory"
            >
              Cancelar edición
            </button>
            <button
              type="submit"
              class="ui-btn-primary h-9 px-5 text-xs disabled:opacity-60"
              :disabled="subLoading"
            >
              {{
                editingTrajectoryId
                  ? "Guardar trayectoria"
                  : "Agregar trayectoria"
              }}
            </button>
          </div>
        </form>

        <div v-if="trajectories.length === 0" class="text-xs text-ink-muted">
          Aún no has registrado experiencias o proyectos.
        </div>

        <div v-else class="space-y-2.5">
          <div
            v-for="item in trajectories"
            :key="item.id"
            class="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface p-4 text-xs"
          >
            <div>
              <p class="font-semibold text-ink">
                {{ item.title }} · {{ item.position }}
              </p>
              <p class="text-ink-muted">
                {{ item.companyName }} ({{ item.startDate }} -
                {{ item.endDate || "Actual" }})
              </p>
              <p class="mt-1 text-ink-secondary">{{ item.description }}</p>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              <button
                type="button"
                class="text-ink-muted hover:text-brand-primary"
                title="Editar trayectoria"
                @click="startEditTrajectory(item)"
              >
                <Pencil class="size-4" :stroke-width="1.8" />
              </button>
              <button
                type="button"
                class="text-ink-muted hover:text-tag-red-fg"
                title="Eliminar trayectoria"
                @click="handleDeleteTrajectory(item.id)"
              >
                <Trash2 class="size-4" :stroke-width="1.8" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  Camera,
  FileText,
  GraduationCap,
  Pencil,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-vue-next";
import { useToast } from "vue-toastification";

const toast = useToast();
const authStore = useAuthStore();
const candidateStore = useCandidateStore();
const catalogStore = useCatalogStore();

const { authData, currentRoleName, isAcademicRequired, isDemoAccount } =
  storeToRefs(authStore);
const { profile, skills, languages, trajectories, loading, subLoading } =
  storeToRefs(candidateStore);
const {
  countries,
  states,
  cities,
  campuses,
  faculties,
  careers,
  jobModalities,
  jobTypes,
  skills: catalogSkills,
  languages: catalogLanguages,
  hasMoreCountries,
  hasMoreStates,
  hasMoreCities,
  hasMoreSkills,
  countriesLoading,
  statesLoading,
  citiesLoading,
  skillsLoading,
} = storeToRefs(catalogStore);

const form = reactive<CandidateProfile>(
  structuredClone(initialCandidateProfileState),
);
const academicForm = reactive<AcademicProfile>(
  structuredClone(initialAcademicProfileState),
);
const trajectoryForm = reactive<CandidateTrajectory>(
  structuredClone(initialCandidateTrajectoryState),
);

const semesterInput = ref<string | number>("");
const gradYearInput = ref<string | number>("");
const preferredModalityInput = ref(0);
const preferredJobTypeInput = ref(0);
const expectedSalaryInput = ref<string | number>("");

const newSkillId = ref(0);
const newSkillLevel = ref(2);
const newLanguageId = ref(0);
const newLanguageLevel = ref("B1");
const editingTrajectoryId = ref<number | null>(null);

const sexOptions: DropdownOption[] = [
  { id: "", label: "Selecciona una opción" },
  { id: "F", label: "Femenino" },
  { id: "M", label: "Masculino" },
  { id: "O", label: "Otro" },
];

const skillLevelOptions: DropdownOption[] = [
  { id: 1, label: "Básico" },
  { id: 2, label: "Intermedio" },
  { id: 3, label: "Avanzado" },
];

const languageLevelOptions: DropdownOption[] = [
  { id: "A1", label: "A1" },
  { id: "A2", label: "A2" },
  { id: "B1", label: "B1" },
  { id: "B2", label: "B2" },
  { id: "C1", label: "C1" },
  { id: "C2", label: "C2" },
  { id: "Nativo", label: "Nativo" },
];

const countryOptions = computed(() =>
  transformToDropdownOptions(countries.value, "Selecciona un país"),
);

const stateOptions = computed(() =>
  transformToDropdownOptions(states.value, "Selecciona un estado"),
);

const cityOptions = computed(() =>
  transformToDropdownOptions(cities.value, "Selecciona una ciudad"),
);

const campusOptions = computed(() =>
  transformToDropdownOptions(campuses.value, "Selecciona un campus"),
);

const facultyOptions = computed(() =>
  transformToDropdownOptions(faculties.value, "Selecciona una facultad"),
);

const careerOptions = computed(() =>
  transformToDropdownOptions(careers.value, "Selecciona una carrera"),
);

const modalityOptions = computed(() =>
  transformToDropdownOptions(jobModalities.value, "Sin preferencia"),
);

const jobTypeOptions = computed(() =>
  transformToDropdownOptions(jobTypes.value, "Sin preferencia"),
);

const skillCatalogOptions = computed(() =>
  transformToDropdownOptions(catalogSkills.value, "Selecciona una habilidad"),
);

const languageCatalogOptions = computed(() =>
  transformToDropdownOptions(catalogLanguages.value, "Selecciona un idioma"),
);

const hasProfileId = computed(() => profile.value.id !== undefined);

const isFirstSetup = computed(
  () => authData.value.fullProfile === false || !hasProfileId.value,
);

const roleLabel = computed(() => {
  const map: Record<string, string> = {
    student: "Estudiante",
    graduate: "Egresado",
    external: "Externo",
  };
  return map[currentRoleName.value] ?? "Candidato";
});

const fullName = computed(() => {
  const name = `${profile.value.firstName} ${profile.value.lastName}`.trim();
  return name || authData.value.email.split("@")[0] || "Candidato";
});

const skillLevelLabel = (level: number) => {
  if (level === 1) return "Básico";
  if (level === 2) return "Intermedio";
  return "Avanzado";
};

const syncForm = () => {
  const rawProfile = JSON.parse(
    JSON.stringify(toRaw(profile.value)),
  ) as CandidateProfile;
  Object.assign(form, rawProfile);
  if (rawProfile.academicProfile) {
    Object.assign(academicForm, rawProfile.academicProfile);
    semesterInput.value = rawProfile.academicProfile.semester ?? "";
    gradYearInput.value = rawProfile.academicProfile.graduationYear ?? "";
  } else {
    Object.assign(academicForm, structuredClone(initialAcademicProfileState));
    semesterInput.value = "";
    gradYearInput.value = "";
  }
  preferredModalityInput.value = rawProfile.preferredModalityId ?? 0;
  preferredJobTypeInput.value = rawProfile.preferredJobTypeId ?? 0;
  expectedSalaryInput.value = rawProfile.expectedSalary ?? "";
};

const handleCountryChange = async () => {
  form.stateId = 0;
  form.cityId = 0;
  await catalogStore.getStates(form.countryId);
};

const handleStateChange = async () => {
  form.cityId = 0;
  await catalogStore.getCities(form.stateId);
};

const handleFacultyChange = async () => {
  academicForm.careerId = 0;
  await catalogStore.getCareers(academicForm.facultyId);
};

onMounted(async () => {
  await Promise.allSettled([
    catalogStore.getCountries(),
    catalogStore.getJobModalities(),
    catalogStore.getJobTypes(),
    isAcademicRequired.value ? catalogStore.getCampuses() : Promise.resolve(),
    isAcademicRequired.value ? catalogStore.getFaculties() : Promise.resolve(),
  ]);

  if (authData.value.fullProfile) {
    const res = await candidateStore.getProfile();
    if (res.isSuccess) {
      syncForm();
      await Promise.allSettled([
        form.countryId ? catalogStore.getStates(form.countryId) : Promise.resolve(),
        form.stateId ? catalogStore.getCities(form.stateId) : Promise.resolve(),
        academicForm.facultyId
          ? catalogStore.getCareers(academicForm.facultyId)
          : Promise.resolve(),
        catalogStore.getSkills(),
        catalogStore.getLanguages(),
        candidateStore.getSkills(),
        candidateStore.getLanguages(),
        candidateStore.getTrajectories(),
      ]);
    }
  }
});

const handleSave = async () => {
  if (!form.countryId || !form.stateId || !form.cityId) {
    toast.error("Selecciona país, estado y ciudad.");
    return;
  }

  if (
    isAcademicRequired.value &&
    (!academicForm.campusId ||
      !academicForm.facultyId ||
      !academicForm.careerId ||
      !academicForm.keyUnique.trim())
  ) {
    toast.error("Completa todos los campos académicos obligatorios.");
    return;
  }

  const rawForm = JSON.parse(JSON.stringify(toRaw(form))) as CandidateProfile;
  const rawAcademic = JSON.parse(
    JSON.stringify(toRaw(academicForm)),
  ) as AcademicProfile;

  const payload: CandidateProfile = {
    ...rawForm,
    preferredModalityId: preferredModalityInput.value || null,
    preferredJobTypeId: preferredJobTypeInput.value || null,
    expectedSalary: expectedSalaryInput.value
      ? Number(expectedSalaryInput.value)
      : null,
    academicProfile: isAcademicRequired.value
      ? {
          ...rawAcademic,
          semester: semesterInput.value ? Number(semesterInput.value) : null,
          graduationYear: gradYearInput.value
            ? Number(gradYearInput.value)
            : null,
        }
      : null,
  };

  const result = isFirstSetup.value
    ? await candidateStore.completeProfile(payload, isAcademicRequired.value)
    : await candidateStore.updateProfile(payload, isAcademicRequired.value);

  if (result.isSuccess) {
    syncForm();
    toast.success(
      isFirstSetup.value
        ? "Perfil completado exitosamente."
        : "Perfil actualizado exitosamente.",
    );
    await Promise.allSettled([
      catalogStore.getSkills(),
      catalogStore.getLanguages(),
      candidateStore.getSkills(),
      candidateStore.getLanguages(),
      candidateStore.getTrajectories(),
    ]);
  } else {
    toast.error(result.getError?.msg || "Error al guardar el perfil.");
  }
};

const handleAvatarChange = async (event: Event) => {
  if (!hasProfileId.value) return;
  if (!(event.target instanceof HTMLInputElement)) return;
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    toast.error("La imagen no debe superar los 5 MB.");
    return;
  }

  const result = await candidateStore.uploadAvatar(file);
  if (result.isSuccess) {
    toast.success(result.getMessage || "Avatar actualizado exitosamente.");
  } else {
    toast.error(result.getError?.msg || "Error al subir el avatar.");
  }
};

const handleCvChange = async (event: Event) => {
  if (!hasProfileId.value) return;
  if (!(event.target instanceof HTMLInputElement)) return;
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.type !== "application/pdf") {
    toast.error("El CV debe estar en formato PDF.");
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    toast.error("El archivo PDF no debe superar los 10 MB.");
    return;
  }

  const result = await candidateStore.uploadCv(file);
  if (result.isSuccess) {
    toast.success(result.getMessage || "CV actualizado exitosamente.");
  } else {
    toast.error(result.getError?.msg || "Error al subir el CV.");
  }
};

const handleAddSkill = async () => {
  if (!newSkillId.value) {
    toast.error("Selecciona una habilidad del catálogo.");
    return;
  }

  const result = await candidateStore.addSkill(
    newSkillId.value,
    newSkillLevel.value,
  );
  if (result.isSuccess) {
    newSkillId.value = 0;
    toast.success("Habilidad agregada.");
  } else {
    toast.error(result.getError?.msg || "No se pudo agregar la habilidad.");
  }
};

const handleUpdateSkill = async (id: number, level: number) => {
  const result = await candidateStore.updateSkill(id, level);
  if (result.isSuccess) {
    toast.success("Nivel de habilidad actualizado.");
  } else {
    toast.error(result.getError?.msg || "No se pudo actualizar la habilidad.");
  }
};

const handleDeleteSkill = async (id: number) => {
  const result = await candidateStore.deleteSkill(id);
  if (result.isSuccess) {
    toast.success("Habilidad eliminada.");
  } else {
    toast.error(result.getError?.msg || "No se pudo eliminar la habilidad.");
  }
};

const handleAddLanguage = async () => {
  if (!newLanguageId.value) {
    toast.error("Selecciona un idioma del catálogo.");
    return;
  }

  const result = await candidateStore.addLanguage(
    newLanguageId.value,
    newLanguageLevel.value,
  );
  if (result.isSuccess) {
    newLanguageId.value = 0;
    toast.success("Idioma agregado.");
  } else {
    toast.error(result.getError?.msg || "No se pudo agregar el idioma.");
  }
};

const handleUpdateLanguage = async (id: number, level: string) => {
  const result = await candidateStore.updateLanguage(id, level);
  if (result.isSuccess) {
    toast.success("Nivel de idioma actualizado.");
  } else {
    toast.error(result.getError?.msg || "No se pudo actualizar el idioma.");
  }
};

const handleDeleteLanguage = async (id: number) => {
  const result = await candidateStore.deleteLanguage(id);
  if (result.isSuccess) {
    toast.success("Idioma eliminado.");
  } else {
    toast.error(result.getError?.msg || "No se pudo eliminar el idioma.");
  }
};

const startEditTrajectory = (item: CandidateTrajectory) => {
  editingTrajectoryId.value = item.id;
  Object.assign(trajectoryForm, JSON.parse(JSON.stringify(toRaw(item))));
};

const cancelEditTrajectory = () => {
  editingTrajectoryId.value = null;
  Object.assign(
    trajectoryForm,
    structuredClone(initialCandidateTrajectoryState),
  );
};

const handleAddTrajectory = async () => {
  const result = editingTrajectoryId.value
    ? await candidateStore.updateTrajectory(
        editingTrajectoryId.value,
        trajectoryForm,
      )
    : await candidateStore.addTrajectory(trajectoryForm);

  if (result.isSuccess) {
    const wasEditing = editingTrajectoryId.value !== null;
    editingTrajectoryId.value = null;
    Object.assign(
      trajectoryForm,
      structuredClone(initialCandidateTrajectoryState),
    );
    toast.success(
      wasEditing ? "Trayectoria actualizada." : "Trayectoria agregada.",
    );
  } else {
    toast.error(result.getError?.msg || "No se pudo guardar la trayectoria.");
  }
};

const handleDeleteTrajectory = async (id: number) => {
  const result = await candidateStore.deleteTrajectory(id);
  if (result.isSuccess) {
    toast.success("Trayectoria eliminada.");
  } else {
    toast.error(result.getError?.msg || "No se pudo eliminar la trayectoria.");
  }
};
</script>
