<template>
  <MoleculesBaseModal
    :hidden="open"
    :title="`Seguimiento: ${title}`"
    :hide-footer="true"
    width="600px"
    @cancel="emit('close')"
  >
    <div v-if="loading" class="py-8 text-center text-xs text-ink-muted">
      Cargando historial de seguimiento...
    </div>

    <div
      v-else-if="logs.length === 0"
      class="rounded-xl border border-border bg-canvas py-8 text-center text-xs text-ink-muted"
    >
      Sin movimientos registrados aún.
    </div>

    <div v-else class="space-y-3">
      <div class="max-h-[55vh] space-y-2.5 overflow-y-auto pr-1">
        <div
          v-for="log in logs"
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
          <p
            v-if="log.comment"
            class="mt-1.5 whitespace-pre-line leading-relaxed text-ink-secondary"
          >
            {{ log.comment }}
          </p>
          <p v-if="log.reviewedByEmail" class="mt-1 text-[11px] text-ink-muted">
            Actualizado por: {{ log.reviewedByEmail }}
          </p>
        </div>
      </div>

      <MoleculesPageNavigator
        :total="pagination.total"
        :page="pagination.page"
        :total-pages="pagination.totalPages"
        :change-page="(p: number) => emit('change-page', p)"
      />
    </div>
  </MoleculesBaseModal>
</template>

<script setup lang="ts">
defineProps<{
  open: boolean;
  title: string;
  loading: boolean;
  logs: PostulationStatusLog[];
  pagination: Pagination;
}>();

const emit = defineEmits<{
  close: [];
  "change-page": [page: number];
}>();
</script>
