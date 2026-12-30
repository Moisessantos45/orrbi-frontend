<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Formularios institucionales
        </h2>
        <p class="mt-0.5 text-xs text-ink-secondary">
          Responde las encuestas asignadas o disponibles para tu perfil en un solo envío.
        </p>
      </div>

      <button
        type="button"
        class="ui-btn-secondary px-3 py-2 text-xs"
        :disabled="myFormsLoading"
        @click="formStore.getMyForms()"
      >
        <RefreshCw
          class="size-3.5"
          :class="myFormsLoading ? 'animate-spin' : ''"
          :stroke-width="2"
        />
        Actualizar
      </button>
    </div>

    <MoleculesListSkeleton
      v-if="myFormsLoading && myForms.length === 0"
      :count="4"
    />

    <div
      v-else-if="myForms.length === 0"
      class="rounded-2xl border border-border bg-surface py-14 text-center"
    >
      <ClipboardCheck
        class="mx-auto size-9 text-ink-muted"
        :stroke-width="1.6"
      />
      <p class="mt-2.5 text-sm font-semibold text-ink">
        No tienes formularios disponibles por ahora
      </p>
      <p class="mt-1 text-xs text-ink-muted">
        Cuando se te asigne una encuesta o se habilite una para tu rol aparecerá aquí.
      </p>
    </div>

    <div
      v-else
      class="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      <div
        v-for="item in myForms"
        :key="`${item.id}-${item.assignmentId ?? 0}`"
        class="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-brand-accent/60"
      >
        <div class="space-y-2.5">
          <div class="flex flex-wrap items-center gap-1.5">
            <span
              class="rounded-full border border-tag-blue-border bg-tag-blue-bg px-2.5 py-0.5 text-[10px] font-semibold text-tag-blue-fg"
            >
              {{ item.formTypeName || "Formulario" }}
            </span>

            <span
              v-if="item.isAssigned && item.assignmentStatus === 'pendiente'"
              class="rounded-full border border-tag-yellow-border bg-tag-yellow-bg px-2.5 py-0.5 text-[10px] font-semibold text-tag-yellow-fg"
            >
              Asignado pendiente
            </span>

            <span
              v-else-if="item.isAssigned && item.assignmentStatus === 'completado'"
              class="rounded-full border border-tag-emerald-border bg-tag-emerald-bg px-2.5 py-0.5 text-[10px] font-semibold text-tag-emerald-fg"
            >
              Completado
            </span>

            <span
              v-else-if="item.submissionsCount > 0 && !item.allowMultiple"
              class="rounded-full border border-tag-emerald-border bg-tag-emerald-bg px-2.5 py-0.5 text-[10px] font-semibold text-tag-emerald-fg"
            >
              Respondido
            </span>

            <span
              v-if="item.allowMultiple"
              class="rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[10px] font-medium text-ink-secondary"
            >
              Múltiples envíos
            </span>
          </div>

          <div>
            <h3 class="text-sm font-bold text-ink">
              {{ item.title }}
            </h3>
            <p
              v-if="item.description"
              class="mt-1 line-clamp-2 text-xs text-ink-secondary"
            >
              {{ item.description }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-muted">
            <span v-if="item.endsAt">
              Vigente hasta: {{ formatDateTime(item.endsAt) }}
            </span>
            <span v-if="item.completedAt">
              Completado: {{ formatDateTime(item.completedAt) }}
            </span>
            <span v-if="item.submissionsCount > 0">
              Envíos realizados: {{ item.submissionsCount }}
            </span>
          </div>
        </div>

        <div class="flex items-center justify-end border-t border-border pt-3">
          <NuxtLink
            v-if="item.canSubmit"
            :to="buildAnswerLink(item)"
            class="ui-btn-primary px-4 py-2 text-xs"
          >
            <span>Responder formulario</span>
            <ArrowRight class="size-3.5" :stroke-width="2" />
          </NuxtLink>

          <span
            v-else
            class="inline-flex items-center gap-1.5 text-xs font-medium text-tag-emerald-fg"
          >
            <CheckCircle2 class="size-4" :stroke-width="2" />
            Respuesta registrada
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  RefreshCw,
} from "lucide-vue-next";

definePageMeta({
  layout: "dashboard",
  roles: ["student", "graduate", "external", "company"],
  title: "Formularios",
});

const formStore = useFormStore();
const { myForms, myFormsLoading } = storeToRefs(formStore);

const buildAnswerLink = (item: MyFormItem) => {
  if (item.assignmentId && item.assignmentId > 0) {
    return {
      path: `/forms/${item.id}`,
      query: { assignment_id: String(item.assignmentId) },
    };
  }
  return `/forms/${item.id}`;
};

onMounted(async () => {
  await formStore.getMyForms();
});
</script>
