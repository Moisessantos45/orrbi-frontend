<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">Mis Vacantes</h2>
        <p class="mt-0.5 text-xs text-ink-muted">
          Publica ofertas laborales, gestiona requisitos y da seguimiento a su
          aprobación.
        </p>
      </div>

      <button
        type="button"
        class="ui-btn-primary h-10 px-4 text-xs disabled:opacity-50"
        :disabled="!isCompanyApproved"
        :title="
          isCompanyApproved
            ? 'Crear nueva vacante'
            : 'Tu empresa debe estar aprobada para crear vacantes'
        "
        @click="openCreateModal"
      >
        <Plus class="size-4" :stroke-width="2" />
        Nueva vacante
      </button>
    </div>

    <div
      v-if="!isCompanyApproved && companyProfile.id !== undefined"
      class="rounded-2xl border border-tag-yellow-border bg-tag-yellow-bg p-4 text-xs text-tag-yellow-fg"
    >
      Tu empresa se encuentra en estatus
      <strong class="capitalize">{{ companyProfile.status.name || "pendiente" }}</strong>.
      Podrás publicar vacantes una vez que el staff universitario la apruebe.
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
        <MoleculesInputField
          id="searchMyJobs"
          v-model="myPaginated.search"
          label="Buscar vacante"
          type="text"
          placeholder="Título o palabra clave..."
          @input="onSearchInput"
        />

        <div>
          <AtomsLabelAtom id="filterMyJobStatus" label="Estatus" />
          <AtomsDynamicDropdown
            v-model="myPaginated.statusId"
            :options="statusFilterOptions"
            default-label="Todos los estatus"
            rounded-class="rounded-xl"
            @change="changePage(1)"
          />
        </div>
      </div>

      <div v-if="loading" class="py-10 text-center text-xs text-ink-muted">
        Cargando vacantes...
      </div>

      <div
        v-else-if="myOffers.length === 0"
        class="rounded-2xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
      >
        Aún no tienes vacantes registradas.
      </div>

      <div
        v-else
        class="min-h-[26rem] max-h-[max(26rem,calc(100vh-17rem))] space-y-3 overflow-y-auto pr-1"
      >
        <div
          v-for="offer in myOffers"
          :key="offer.id"
          class="rounded-2xl border border-border bg-canvas p-4 transition-colors hover:border-brand-accent/60"
        >
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-sm font-bold text-ink">{{ offer.title }}</h3>
                <span
                  class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                  :class="statusBadgeClass(offer.statusName)"
                >
                  {{ offer.statusName }}
                </span>
              </div>
              <p class="mt-1 text-xs text-ink-muted">
                {{ offer.modalityName }} · {{ offer.jobTypeName }} ·
                {{ offer.vacancies }} plaza(s) · Vence: {{ offer.expirationDate }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <NuxtLink
                :to="`/company/jobs/${offer.id}/postulations`"
                class="ui-btn-primary h-8 px-3 text-xs"
              >
                Postulantes
              </NuxtLink>
              <button
                type="button"
                class="ui-btn-secondary h-8 px-3 text-xs"
                @click="openRequirementsModal(offer)"
              >
                Requisitos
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
                v-if="offer.statusName.toLowerCase() !== 'cerrada'"
                type="button"
                class="ui-btn-secondary h-8 px-3 text-xs"
                @click="openEditModal(offer)"
              >
                <Pencil class="size-3.5" :stroke-width="1.8" />
                Editar
              </button>
              <button
                v-if="offer.statusName.toLowerCase() === 'rechazada'"
                type="button"
                class="ui-btn-primary h-8 px-3 text-xs"
                @click="openActionCommentModal(offer, 'resubmit')"
              >
                Reenviar
              </button>
              <button
                v-if="offer.statusName.toLowerCase() !== 'cerrada'"
                type="button"
                class="ui-btn-secondary h-8 border-tag-red-border px-3 text-xs text-tag-red-fg hover:bg-tag-red-bg"
                @click="openActionCommentModal(offer, 'close')"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>

      <MoleculesPageNavigator
        :total="myPaginated.total"
        :page="myPaginated.page"
        :total-pages="myPaginated.totalPages"
        :change-page="changePage"
      />
    </div>

    <MoleculesBaseModal
      :hidden="formModalOpen"
      :title="editingOfferId ? 'Editar vacante' : 'Nueva vacante'"
      :confirm-label="editingOfferId ? 'Guardar cambios' : 'Crear vacante'"
      width="740px"
      :disabled="subLoading"
      @cancel="formModalOpen = false"
      @confirm="handleSaveOffer"
    >
      <div class="space-y-4">
        <div
          v-if="editingWasPublished"
          class="rounded-xl border border-tag-yellow-border bg-tag-yellow-bg p-3 text-xs text-tag-yellow-fg"
        >
          Esta vacante está publicada. Al guardar cambios regresará a estatus
          <strong>pendiente</strong> para nueva revisión del staff.
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MoleculesInputField
            id="offerTitle"
            v-model="form.title"
            label="Título de la vacante"
            required
            type="text"
            placeholder="Desarrollador Backend Go Junior"
            class-name="sm:col-span-2"
          />

          <div>
            <AtomsLabelAtom id="offerModality" label="Modalidad" />
            <AtomsDynamicDropdown
              v-model="form.jobModalityId"
              :options="modalityOptions"
              default-label="Selecciona modalidad"
              rounded-class="rounded-xl"
            />
          </div>

          <div>
            <AtomsLabelAtom id="offerJobType" label="Tipo de empleo" />
            <AtomsDynamicDropdown
              v-model="form.jobTypeId"
              :options="jobTypeOptions"
              default-label="Selecciona tipo"
              rounded-class="rounded-xl"
            />
          </div>

          <MoleculesInputField
            id="offerSalaryMin"
            v-model="salaryMinInput"
            label="Salario mínimo"
            type="number"
            min="0"
            placeholder="18000"
          />

          <MoleculesInputField
            id="offerSalaryMax"
            v-model="salaryMaxInput"
            label="Salario máximo"
            type="number"
            min="0"
            placeholder="24000"
          />

          <div>
            <AtomsLabelAtom id="offerPeriod" label="Periodo salarial" />
            <AtomsDynamicDropdown
              v-model="form.salaryPeriod"
              :options="salaryPeriodOptions"
              default-label="Periodo"
              rounded-class="rounded-xl"
            />
          </div>

          <MoleculesInputField
            id="offerVacancies"
            v-model="vacanciesInput"
            label="Plazas disponibles"
            required
            type="number"
            min="1"
            placeholder="1"
          />

          <MoleculesInputField
            id="offerStart"
            v-model="form.startTime"
            label="Hora de inicio"
            type="time"
          />

          <MoleculesInputField
            id="offerEnd"
            v-model="form.endTime"
            label="Hora de fin"
            type="time"
          />

          <MoleculesInputField
            id="offerPubDate"
            v-model="form.publicationDate"
            label="Fecha de publicación"
            required
            type="date"
          />

          <MoleculesInputField
            id="offerExpDate"
            v-model="form.expirationDate"
            label="Fecha de expiración"
            required
            type="date"
          />

          <template v-if="requiresCoordinates">
            <div class="sm:col-span-2">
              <AtomsLabelAtom
                id="offerLocationMap"
                label="Ubicación en el mapa (obligatoria para presencial/híbrido)"
              />
              <MoleculesLocationMapPicker
                :latitude="parsedLatitude"
                :longitude="parsedLongitude"
                height="240px"
                @update:latitude="handleMapLatUpdate"
                @update:longitude="handleMapLngUpdate"
              />
            </div>

            <MoleculesInputField
              id="offerLat"
              v-model="latitudeInput"
              label="Latitud"
              required
              type="number"
              step="any"
              placeholder="24.8091"
            />

            <MoleculesInputField
              id="offerLng"
              v-model="longitudeInput"
              label="Longitud"
              required
              type="number"
              step="any"
              placeholder="-107.3940"
            />
          </template>

          <div class="sm:col-span-2">
            <p class="mb-2 px-1 text-xs font-medium text-ink-secondary">
              Audiencia (selecciona al menos una)
            </p>
            <div class="flex flex-wrap gap-4 text-xs text-ink-secondary">
              <label class="flex cursor-pointer items-center gap-2">
                <input
                  v-model="form.forStudents"
                  type="checkbox"
                  class="size-4 accent-brand-primary"
                />
                <span>Estudiantes</span>
              </label>
              <label class="flex cursor-pointer items-center gap-2">
                <input
                  v-model="form.forGraduates"
                  type="checkbox"
                  class="size-4 accent-brand-primary"
                />
                <span>Egresados</span>
              </label>
              <label class="flex cursor-pointer items-center gap-2">
                <input
                  v-model="form.forExternals"
                  type="checkbox"
                  class="size-4 accent-brand-primary"
                />
                <span>Externos</span>
              </label>
              <label class="flex cursor-pointer items-center gap-2">
                <input
                  v-model="form.showSalary"
                  type="checkbox"
                  class="size-4 accent-brand-primary"
                />
                <span>Mostrar salario públicamente</span>
              </label>
            </div>
          </div>

          <div class="sm:col-span-2">
            <AtomsLabelAtom id="offerDesc" label="Descripción" />
            <textarea
              id="offerDesc"
              v-model="form.description"
              rows="3"
              required
              placeholder="Describe el puesto, objetivos y contexto del equipo"
              class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
            />
          </div>

          <div class="sm:col-span-2">
            <AtomsLabelAtom id="offerResp" label="Responsabilidades" />
            <textarea
              id="offerResp"
              v-model="form.responsibilities"
              rows="2"
              placeholder="Principales actividades del puesto"
              class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
            />
          </div>

          <MoleculesInputField
            id="offerSkillsText"
            v-model="form.skillsRequired"
            label="Resumen de habilidades requeridas"
            type="text"
            placeholder="Go, PostgreSQL, Docker"
            class-name="sm:col-span-2"
          />

          <div
            v-if="!editingOfferId"
            class="sm:col-span-2 rounded-2xl border border-border bg-canvas p-4 space-y-3"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p class="text-xs font-semibold text-ink">
                  Habilidades detectadas automáticamente
                </p>
                <p class="text-[11px] text-ink-muted">
                  Detecta chips desde título, requisitos y descripción. Si lo dejas vacío, se auto-etiquetarán al guardar.
                </p>
              </div>

              <button
                type="button"
                class="ui-btn-secondary h-8 px-3 text-xs disabled:opacity-50"
                :disabled="suggestLoading"
                @click="handleSuggestSkills"
              >
                <Sparkles class="size-3.5 text-brand-accent" :stroke-width="2" />
                <span>{{
                  suggestLoading ? "Analizando..." : "Detectar habilidades"
                }}</span>
              </button>
            </div>

            <div
              v-if="draftSkills.length > 0"
              class="flex flex-wrap gap-2 pt-1"
            >
              <span
                v-for="item in draftSkills"
                :key="item.skillId"
                class="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs"
              >
                <span class="font-medium text-ink">{{ item.skillName }}</span>
                <button
                  type="button"
                  class="rounded-full px-1.5 py-0.5 text-[10px] font-semibold transition-colors"
                  :class="
                    item.isMandatory
                      ? 'bg-accent-soft text-brand-primary'
                      : 'bg-canvas text-ink-muted hover:text-ink'
                  "
                  title="Cambiar entre obligatoria y deseable"
                  @click="toggleDraftSkillMandatory(item.skillId)"
                >
                  {{ item.isMandatory ? "Obligatoria" : "Deseable" }}
                </button>
                <button
                  type="button"
                  class="text-ink-muted hover:text-tag-red-fg"
                  @click="removeDraftSkill(item.skillId)"
                >
                  <X class="size-3.5" :stroke-width="2" />
                </button>
              </span>
            </div>
          </div>

          <MoleculesInputField
            id="offerBenefits"
            v-model="form.benefits"
            label="Beneficios"
            type="text"
            placeholder="Prestaciones de ley y horario flexible"
            class-name="sm:col-span-2"
          />

          <div class="sm:col-span-2 rounded-2xl border border-border bg-canvas p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p class="text-xs font-semibold text-ink">
                  Evaluador de viabilidad (calidad del anuncio)
                </p>
                <p class="text-[11px] text-ink-muted">
                  Verifica salario, descripción, responsabilidades y beneficios antes de publicar para evitar rechazo automático.
                </p>
              </div>

              <button
                type="button"
                class="ui-btn-secondary h-8 px-3 text-xs disabled:opacity-50"
                :disabled="viabilityLoading"
                @click="handleEvaluateOffer"
              >
                <ShieldCheck class="size-3.5 text-brand-primary" :stroke-width="2" />
                <span>{{
                  viabilityLoading ? "Evaluando..." : "Evaluar viabilidad"
                }}</span>
              </button>
            </div>

            <div v-if="evaluateReport" class="space-y-3 border-t border-border pt-3 text-xs">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="text-lg font-extrabold text-brand-primary">
                    {{ Math.round(evaluateReport.finalScore) }}%
                  </span>
                  <span
                    class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                    :class="viabilityStatusClass(evaluateReport.status)"
                  >
                    {{ evaluateReport.status.replace(/_/g, " ") || "evaluado" }}
                  </span>
                </div>
                <span class="text-[11px] text-ink-muted">
                  Puntaje objetivo: {{ Math.round(evaluateReport.objectiveScore) }}/100
                </span>
              </div>

              <div class="h-2 w-full overflow-hidden rounded-full bg-surface">
                <div
                  class="h-full rounded-full transition-all duration-300"
                  :class="viabilityBarClass(evaluateReport.finalScore)"
                  :style="{ width: `${Math.min(100, Math.max(0, evaluateReport.finalScore))}%` }"
                />
              </div>

              <div
                v-if="evaluateReport.checks.length > 0"
                class="grid grid-cols-1 gap-1.5 sm:grid-cols-2"
              >
                <div
                  v-for="check in evaluateReport.checks"
                  :key="check.key"
                  class="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-2.5 py-1.5 text-[11px]"
                >
                  <span class="truncate text-ink-secondary">{{ check.label }}</span>
                  <span
                    class="shrink-0 font-bold"
                    :class="check.passed ? 'text-tag-emerald-fg' : 'text-tag-red-fg'"
                  >
                    {{ check.points }}/{{ check.maxPoints }}
                  </span>
                </div>
              </div>

              <div
                v-if="evaluateReport.feedback.length > 0"
                class="rounded-xl border border-tag-yellow-border bg-tag-yellow-bg/60 p-3 text-[11px] text-tag-yellow-fg space-y-1"
              >
                <p class="font-semibold">Sugerencias de mejora:</p>
                <ul class="space-y-0.5">
                  <li v-for="(tip, idx) in evaluateReport.feedback" :key="idx">
                    • {{ tip }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MoleculesBaseModal>

    <MoleculesBaseModal
      :hidden="reqModalOpen"
      :title="`Requisitos: ${selectedOffer?.title || ''}`"
      :hide-footer="true"
      width="640px"
      @cancel="reqModalOpen = false"
    >
      <div class="space-y-6">
        <div class="space-y-3">
          <h3 class="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Habilidades
          </h3>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
            <div>
              <AtomsLabelAtom id="reqSkill" label="Habilidad" />
              <AtomsDynamicDropdown
                v-model="reqSkillId"
                :options="skillCatalogOptions"
                :has-more="hasMoreSkills"
                :loading-more="skillsLoading"
                :searchable="true"
                search-placeholder="Buscar habilidad..."
                default-label="Selecciona habilidad"
                rounded-class="rounded-xl"
                @load-more="catalogStore.loadMoreSkills()"
                @search="(q) => catalogStore.getSkills({ q })"
              />
            </div>

            <label class="flex h-10 cursor-pointer items-center gap-2 text-xs text-ink-secondary">
              <input
                v-model="reqSkillMandatory"
                type="checkbox"
                class="size-4 accent-brand-primary"
              />
              <span>Obligatoria</span>
            </label>

            <button
              type="button"
              class="ui-btn-primary h-10 px-4 text-xs"
              :disabled="subLoading"
              @click="handleAddOfferSkill"
            >
              Agregar
            </button>
          </div>

          <div v-if="offerSkills.length === 0" class="text-xs text-ink-muted">
            Sin habilidades registradas.
          </div>
          <div v-else class="flex flex-wrap gap-2">
            <span
              v-for="s in offerSkills"
              :key="s.id"
              class="inline-flex items-center gap-2 rounded-full border border-border bg-canvas px-3 py-1 text-xs"
            >
              <span class="font-medium text-ink">{{ s.skillName }}</span>
              <span
                class="text-[10px] font-semibold"
                :class="s.isMandatory ? 'text-brand-primary' : 'text-ink-muted'"
              >
                {{ s.isMandatory ? "Obligatoria" : "Deseable" }}
              </span>
              <button
                type="button"
                class="text-ink-muted hover:text-tag-red-fg"
                @click="handleDeleteOfferSkill(s.skillId)"
              >
                <X class="size-3.5" :stroke-width="2" />
              </button>
            </span>
          </div>
        </div>

        <div class="space-y-3 border-t border-border pt-4">
          <h3 class="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Idiomas
          </h3>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
            <div>
              <AtomsLabelAtom id="reqLang" label="Idioma" />
              <AtomsDynamicDropdown
                v-model="reqLanguageId"
                :options="languageCatalogOptions"
                default-label="Selecciona idioma"
                rounded-class="rounded-xl"
              />
            </div>

            <div>
              <AtomsLabelAtom id="reqLangLevel" label="Nivel mínimo" />
              <AtomsDynamicDropdown
                v-model="reqLanguageLevel"
                :options="languageLevelOptions"
                default-label="Nivel"
                rounded-class="rounded-xl"
              />
            </div>

            <button
              type="button"
              class="ui-btn-primary h-10 px-4 text-xs"
              :disabled="subLoading"
              @click="handleAddOfferLanguage"
            >
              Agregar
            </button>
          </div>

          <div v-if="offerLanguages.length === 0" class="text-xs text-ink-muted">
            Sin idiomas registrados.
          </div>
          <div v-else class="flex flex-wrap gap-2">
            <span
              v-for="l in offerLanguages"
              :key="l.id"
              class="inline-flex items-center gap-2 rounded-full border border-border bg-canvas px-3 py-1 text-xs"
            >
              <span class="font-medium text-ink">{{ l.languageName }}</span>
              <span class="text-[11px] font-semibold text-brand-primary">
                {{ l.minLevel }}
              </span>
              <button
                type="button"
                class="text-ink-muted hover:text-tag-red-fg"
                @click="handleDeleteOfferLanguage(l.languageId)"
              >
                <X class="size-3.5" :stroke-width="2" />
              </button>
            </span>
          </div>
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
        </div>

        <MoleculesPageNavigator
          :total="logsPagination.total"
          :page="logsPagination.page"
          :total-pages="logsPagination.totalPages"
          :change-page="changeLogsPage"
        />
      </div>
    </MoleculesBaseModal>

    <MoleculesBaseModal
      :hidden="actionModalOpen"
      :title="
        actionType === 'resubmit'
          ? 'Reenviar vacante a revisión'
          : 'Cerrar vacante'
      "
      :confirm-label="actionType === 'resubmit' ? 'Reenviar' : 'Cerrar vacante'"
      width="460px"
      :disabled="subLoading"
      @cancel="actionModalOpen = false"
      @confirm="handleConfirmOfferAction"
    >
      <div class="space-y-3">
        <p class="text-xs text-ink-secondary">
          {{
            actionType === "resubmit"
              ? "La vacante volverá a estatus pendiente para revisión del staff."
              : "La vacante pasará a estatus cerrada y dejará de recibir postulaciones."
          }}
        </p>
        <div>
          <AtomsLabelAtom id="offerActionComment" label="Comentario (opcional)" />
          <textarea
            id="offerActionComment"
            v-model="actionComment"
            rows="3"
            placeholder="Agrega una nota opcional..."
            class="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
        </div>
      </div>
    </MoleculesBaseModal>
  </div>
</template>

<script setup lang="ts">
import {
  History,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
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
const companyStore = useCompanyStore();
const jobOfferStore = useJobOfferStore();
const catalogStore = useCatalogStore();

const { profile: companyProfile } = storeToRefs(companyStore);
const {
  myOffers,
  myPaginated,
  currentOffer,
  offerSkills,
  offerLanguages,
  suggestedSkills,
  evaluateReport,
  approvalLogs,
  logsPagination,
  loading,
  subLoading,
  suggestLoading,
  viabilityLoading,
} = storeToRefs(jobOfferStore);
const {
  jobModalities,
  jobTypes,
  skills,
  languages,
  hasMoreSkills,
  skillsLoading,
} = storeToRefs(catalogStore);

let searchTimer: ReturnType<typeof setTimeout>;

const formModalOpen = ref(false);
const editingOfferId = ref<number | null>(null);
const editingWasPublished = ref(false);
const form = reactive<JobOfferFormPayload>(
  structuredClone(initialJobOfferFormState),
);
const salaryMinInput = ref<string | number>("");
const salaryMaxInput = ref<string | number>("");
const vacanciesInput = ref<string | number>(1);
const latitudeInput = ref<string | number>("");
const longitudeInput = ref<string | number>("");
const draftSkills = ref<SuggestedJobSkill[]>([]);

const selectedOffer = ref<JobOfferListItem | null>(null);
const reqModalOpen = ref(false);
const reqSkillId = ref(0);
const reqSkillMandatory = ref(true);
const reqLanguageId = ref(0);
const reqLanguageLevel = ref("B1");
const logsModalOpen = ref(false);
const actionModalOpen = ref(false);
const actionType = ref<"resubmit" | "close">("resubmit");
const actionComment = ref("");

const parsedLatitude = computed(() =>
  latitudeInput.value !== "" && !Number.isNaN(Number(latitudeInput.value))
    ? Number(latitudeInput.value)
    : null,
);

const parsedLongitude = computed(() =>
  longitudeInput.value !== "" && !Number.isNaN(Number(longitudeInput.value))
    ? Number(longitudeInput.value)
    : null,
);

const handleMapLatUpdate = (val: number | null) => {
  latitudeInput.value = val ?? "";
};

const handleMapLngUpdate = (val: number | null) => {
  longitudeInput.value = val ?? "";
};

const isCompanyApproved = computed(
  () => companyProfile.value.status.name.toLowerCase() === "aprobada",
);

const statusFilterOptions: DropdownOption[] = [
  { id: 0, label: "Todos los estatus" },
  { id: 1, label: "Pendiente" },
  { id: 2, label: "En revisión" },
  { id: 3, label: "Publicada" },
  { id: 4, label: "Rechazada" },
  { id: 5, label: "Cerrada" },
];

const salaryPeriodOptions: DropdownOption[] = [
  { id: "monthly", label: "Mensual" },
  { id: "biweekly", label: "Quincenal" },
  { id: "weekly", label: "Semanal" },
  { id: "hourly", label: "Por hora" },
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

const modalityOptions = computed(() =>
  transformToDropdownOptions(jobModalities.value, "Selecciona modalidad"),
);

const jobTypeOptions = computed(() =>
  transformToDropdownOptions(jobTypes.value, "Selecciona tipo"),
);

const skillCatalogOptions = computed(() =>
  transformToDropdownOptions(skills.value, "Selecciona habilidad"),
);

const languageCatalogOptions = computed(() =>
  transformToDropdownOptions(languages.value, "Selecciona idioma"),
);

const requiresCoordinates = computed(() => {
  const selected = jobModalities.value.find((m) => m.id === form.jobModalityId);
  if (!selected) return false;
  return selected.label.trim().toLowerCase() !== "remoto";
});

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
  if (newPage > myPaginated.value.totalPages && newPage !== 1) return;

  myPaginated.value.page = newPage;
  jobOfferStore.getMyJobOffers();
};

const onSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    myPaginated.value.page = 1;
    jobOfferStore.getMyJobOffers();
  }, 500);
};

watch(
  () => ({
    search: myPaginated.value.search,
    statusId: myPaginated.value.statusId,
    page: myPaginated.value.page,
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

const openCreateModal = () => {
  editingOfferId.value = null;
  editingWasPublished.value = false;
  Object.assign(form, structuredClone(initialJobOfferFormState));
  salaryMinInput.value = "";
  salaryMaxInput.value = "";
  vacanciesInput.value = 1;
  latitudeInput.value = "";
  longitudeInput.value = "";
  draftSkills.value = [];
  evaluateReport.value = null;
  formModalOpen.value = true;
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

const viabilityBarClass = (score: number) => {
  if (score >= 70) return "bg-tag-emerald-fg";
  if (score >= 40) return "bg-brand-accent";
  return "bg-tag-red-fg";
};

const buildCurrentFormPayload = (): JobOfferFormPayload => {
  const payload: JobOfferFormPayload = {
    ...JSON.parse(JSON.stringify(toRaw(form))),
    salaryMin: salaryMinInput.value !== "" ? Number(salaryMinInput.value) : null,
    salaryMax: salaryMaxInput.value !== "" ? Number(salaryMaxInput.value) : null,
    vacancies: Number(vacanciesInput.value) || 1,
    latitude: latitudeInput.value !== "" ? Number(latitudeInput.value) : null,
    longitude: longitudeInput.value !== "" ? Number(longitudeInput.value) : null,
  };

  if (!editingOfferId.value && draftSkills.value.length > 0) {
    payload.skills = draftSkills.value.map((s) => ({
      skillId: s.skillId,
      isMandatory: s.isMandatory,
    }));
  }

  return payload;
};

const handleEvaluateOffer = async () => {
  const res = await jobOfferStore.evaluateJobOffer(buildCurrentFormPayload());
  if (!res.isSuccess) {
    toast.error(res.getError?.msg || "No se pudo evaluar la viabilidad.");
  }
};

const handleSuggestSkills = async () => {
  if (
    !form.title.trim() &&
    !form.skillsRequired.trim() &&
    !form.description.trim()
  ) {
    toast.error("Escribe al menos el título, habilidades o descripción.");
    return;
  }

  const res = await jobOfferStore.suggestSkills({
    title: form.title,
    skillsRequired: form.skillsRequired,
    description: form.description,
  });

  if (!res.isSuccess) {
    toast.error(res.getError?.msg || "No se pudieron sugerir habilidades.");
    return;
  }

  const existingIds = new Set(draftSkills.value.map((s) => s.skillId));
  const merged = [...draftSkills.value];
  for (const item of suggestedSkills.value) {
    if (!existingIds.has(item.skillId)) {
      merged.push({ ...item });
      existingIds.add(item.skillId);
    }
  }
  draftSkills.value = merged;

  if (suggestedSkills.value.length === 0) {
    toast.info("No se detectaron coincidencias nuevas con el catálogo.");
  }
};

const toggleDraftSkillMandatory = (skillId: number) => {
  const target = draftSkills.value.find((s) => s.skillId === skillId);
  if (target) target.isMandatory = !target.isMandatory;
};

const removeDraftSkill = (skillId: number) => {
  draftSkills.value = draftSkills.value.filter((s) => s.skillId !== skillId);
};

const openEditModal = async (offer: JobOfferListItem) => {
  editingOfferId.value = offer.id;
  editingWasPublished.value = offer.statusName.toLowerCase() === "publicada";
  const res = await jobOfferStore.getJobOfferById(offer.id);
  if (!res.isSuccess) {
    toast.error("No se pudo cargar el detalle de la vacante.");
    return;
  }

  const d = currentOffer.value;
  Object.assign(form, {
    jobModalityId: d.modality.id,
    jobTypeId: d.jobType.id,
    title: d.title,
    description: d.description,
    salaryMin: d.salaryMin,
    salaryMax: d.salaryMax,
    salaryCurrency: d.salaryCurrency || "MXN",
    salaryPeriod: d.salaryPeriod || "monthly",
    showSalary: d.showSalary,
    startTime: d.startTime,
    endTime: d.endTime,
    vacancies: d.vacancies || 1,
    forStudents: d.forStudents,
    forGraduates: d.forGraduates,
    forExternals: d.forExternals,
    latitude: d.latitude,
    longitude: d.longitude,
    responsibilities: d.responsibilities,
    skillsRequired: d.skillsRequired,
    benefits: d.benefits,
    publicationDate: d.publicationDate,
    expirationDate: d.expirationDate,
  });

  salaryMinInput.value = d.salaryMin ?? "";
  salaryMaxInput.value = d.salaryMax ?? "";
  vacanciesInput.value = d.vacancies || 1;
  latitudeInput.value = d.latitude ?? "";
  longitudeInput.value = d.longitude ?? "";
  evaluateReport.value = null;
  formModalOpen.value = true;
};

const handleSaveOffer = async () => {
  if (!form.title.trim() || !form.description.trim()) {
    toast.error("Completa título y descripción.");
    return;
  }
  if (!form.jobModalityId || !form.jobTypeId) {
    toast.error("Selecciona modalidad y tipo de empleo.");
    return;
  }
  if (!form.forStudents && !form.forGraduates && !form.forExternals) {
    toast.error("Selecciona al menos una audiencia.");
    return;
  }
  if (!form.publicationDate || !form.expirationDate) {
    toast.error("Define fecha de publicación y expiración.");
    return;
  }
  if (
    requiresCoordinates.value &&
    (latitudeInput.value === "" || longitudeInput.value === "")
  ) {
    toast.error("Latitud y longitud son obligatorias para modalidad presencial o híbrida.");
    return;
  }

  const payload: JobOfferFormPayload = {
    ...JSON.parse(JSON.stringify(toRaw(form))),
    salaryMin: salaryMinInput.value !== "" ? Number(salaryMinInput.value) : null,
    salaryMax: salaryMaxInput.value !== "" ? Number(salaryMaxInput.value) : null,
    vacancies: Number(vacanciesInput.value) || 1,
    latitude: latitudeInput.value !== "" ? Number(latitudeInput.value) : null,
    longitude: longitudeInput.value !== "" ? Number(longitudeInput.value) : null,
  };

  if (!editingOfferId.value && draftSkills.value.length > 0) {
    payload.skills = draftSkills.value.map((s) => ({
      skillId: s.skillId,
      isMandatory: s.isMandatory,
    }));
  }

  const result = editingOfferId.value
    ? await jobOfferStore.updateJobOffer(editingOfferId.value, payload)
    : await jobOfferStore.createJobOffer(payload);

  if (result.isSuccess) {
    formModalOpen.value = false;
    toast.success(result.getMessage || "Vacante guardada exitosamente.");
    await jobOfferStore.getMyJobOffers();
  } else {
    toast.error(result.getError?.msg || "No se pudo guardar la vacante.");
  }
};

const openActionCommentModal = (
  offer: JobOfferListItem,
  type: "resubmit" | "close",
) => {
  selectedOffer.value = offer;
  actionType.value = type;
  actionComment.value = "";
  actionModalOpen.value = true;
};

const handleConfirmOfferAction = async () => {
  if (!selectedOffer.value) return;

  const result =
    actionType.value === "resubmit"
      ? await jobOfferStore.resubmitJobOffer(
          selectedOffer.value.id,
          actionComment.value,
        )
      : await jobOfferStore.closeJobOffer(
          selectedOffer.value.id,
          actionComment.value,
        );

  if (result.isSuccess) {
    actionModalOpen.value = false;
    toast.success(
      result.getMessage ||
        (actionType.value === "resubmit"
          ? "Vacante reenviada a revisión."
          : "Vacante cerrada."),
    );
    await jobOfferStore.getMyJobOffers();
  } else {
    toast.error(result.getError?.msg || "No se pudo completar la acción.");
  }
};

const openRequirementsModal = async (offer: JobOfferListItem) => {
  selectedOffer.value = offer;
  reqModalOpen.value = true;
  await Promise.allSettled([
    catalogStore.getSkills(),
    catalogStore.getLanguages(),
    jobOfferStore.getOfferSkills(offer.id),
    jobOfferStore.getOfferLanguages(offer.id),
  ]);
};

const handleAddOfferSkill = async () => {
  if (!selectedOffer.value || !reqSkillId.value) {
    toast.error("Selecciona una habilidad.");
    return;
  }
  const res = await jobOfferStore.addOfferSkill(
    selectedOffer.value.id,
    reqSkillId.value,
    reqSkillMandatory.value,
  );
  if (res.isSuccess) {
    reqSkillId.value = 0;
    toast.success("Habilidad agregada.");
  } else {
    toast.error(res.getError?.msg || "No se pudo agregar.");
  }
};

const handleDeleteOfferSkill = async (skillId: number) => {
  if (!selectedOffer.value) return;
  const res = await jobOfferStore.deleteOfferSkill(
    selectedOffer.value.id,
    skillId,
  );
  if (res.isSuccess) toast.success("Habilidad eliminada.");
  else toast.error(res.getError?.msg || "No se pudo eliminar.");
};

const handleAddOfferLanguage = async () => {
  if (!selectedOffer.value || !reqLanguageId.value) {
    toast.error("Selecciona un idioma.");
    return;
  }
  const res = await jobOfferStore.addOfferLanguage(
    selectedOffer.value.id,
    reqLanguageId.value,
    reqLanguageLevel.value,
  );
  if (res.isSuccess) {
    reqLanguageId.value = 0;
    toast.success("Idioma agregado.");
  } else {
    toast.error(res.getError?.msg || "No se pudo agregar.");
  }
};

const handleDeleteOfferLanguage = async (languageId: number) => {
  if (!selectedOffer.value) return;
  const res = await jobOfferStore.deleteOfferLanguage(
    selectedOffer.value.id,
    languageId,
  );
  if (res.isSuccess) toast.success("Idioma eliminado.");
  else toast.error(res.getError?.msg || "No se pudo eliminar.");
};

const openLogsModal = async (offer: JobOfferListItem) => {
  selectedOffer.value = offer;
  logsModalOpen.value = true;
  await jobOfferStore.getMyOfferApprovalLogs(offer.id, 1, 10);
};

const changeLogsPage = async (page: number) => {
  if (!selectedOffer.value) return;
  await jobOfferStore.getMyOfferApprovalLogs(selectedOffer.value.id, page, 10);
};

onMounted(async () => {
  myPaginated.value.search =
    typeof route.query.search === "string" ? route.query.search : "";
  myPaginated.value.statusId = route.query.statusId
    ? Number(route.query.statusId)
    : 0;
  myPaginated.value.page = route.query.page ? Number(route.query.page) : 1;

  await Promise.allSettled([
    companyStore.getProfile(),
    catalogStore.getJobModalities(),
    catalogStore.getJobTypes(),
    jobOfferStore.getMyJobOffers(),
  ]);
});
</script>
