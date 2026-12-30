<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="`Bitácora de cambios: ${candidateLabel}`"
    :hide-footer="true"
    width="680px"
    @cancel="emit('close')"
  >
    <div v-if="loading && logs.length === 0" class="py-10 text-center text-xs text-ink-muted">
      Cargando bitácora de cambios de tipo...
    </div>

    <div
      v-else-if="logs.length === 0"
      class="rounded-xl border border-border bg-canvas py-10 text-center text-xs text-ink-muted"
    >
      No existen cambios de tipo registrados para este candidato.
    </div>

    <div v-else class="space-y-4">
      <div class="max-h-[60vh] space-y-2.5 overflow-y-auto pr-1">
        <div
          v-for="item in logs"
          :key="item.id"
          class="rounded-2xl border border-border bg-canvas p-3.5 text-xs"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 font-semibold text-ink">
              <span class="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px]">
                {{ candidateTypeLabel(item.fromType) }}
              </span>
              <ArrowRight class="size-3.5 text-brand-accent" :stroke-width="2" />
              <span class="rounded-full border border-tag-blue-border bg-tag-blue-bg px-2.5 py-0.5 text-[11px] text-tag-blue-fg">
                {{ candidateTypeLabel(item.toType) }}
              </span>
            </div>

            <span class="text-[11px] text-ink-muted">
              {{ item.createdAt ? formatDateTime(item.createdAt) : "—" }}
            </span>
          </div>

          <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-secondary">
            <span>
              <strong class="text-ink">Aplicado por:</strong>
              {{ item.changedByName || item.changedByEmail || `Staff #${item.changedById}` }}
            </span>
            <span v-if="item.graduationYear">
              <strong class="text-ink">Año de egreso:</strong>
              {{ item.graduationYear }}
            </span>
            <span v-if="item.semester">
              <strong class="text-ink">Semestre:</strong>
              {{ item.semester }}°
            </span>
          </div>

          <p
            v-if="item.notes"
            class="mt-2 rounded-xl border border-border bg-surface px-3 py-2 text-[11px] text-ink-secondary"
          >
            {{ item.notes }}
          </p>
        </div>
      </div>

      <MoleculesPageNavigator
        v-if="pagination.totalPages > 1"
        :page="pagination.page"
        :total-pages="pagination.totalPages"
        :total="pagination.total"
        :change-page="(page) => emit('change-page', page)"
      />
    </div>
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
import { ArrowRight } from "lucide-vue-next";

defineProps<{
  open: boolean;
  candidateLabel: string;
  logs: StaffCandidateTypeLog[];
  pagination: Pagination;
  loading: boolean;
}>();

const emit = defineEmits<{
  close: [];
  "change-page": [page: number];
}>();
</script>
