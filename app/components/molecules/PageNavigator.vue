<template>
  <nav
    v-if="totalPages > 1"
    class="mt-6 flex items-center justify-center gap-2 px-2"
    aria-label="Paginación"
  >
    <button
      id="prev-page"
      type="button"
      :disabled="page <= 1"
      class="ui-btn-secondary h-8 gap-1 px-3.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
      @click="changePage(page - 1)"
    >
      <ChevronLeft :size="14" />
      <span>Anterior</span>
    </button>

    <div class="flex items-center gap-1">
      <button
        v-for="item in visiblePages"
        :key="item"
        :id="`page-${item}`"
        type="button"
        class="flex size-8 items-center justify-center rounded-full border text-xs font-medium tabular-nums transition-colors"
        :class="
          item === page
            ? 'border-transparent bg-primary font-semibold text-primary-fg shadow-ui-btn'
            : 'border-border bg-surface text-ink-secondary hover:bg-surface-subtle hover:text-ink'
        "
        @click="changePage(item)"
      >
        {{ item }}
      </button>
    </div>

    <button
      id="next-page"
      type="button"
      :disabled="page >= totalPages"
      class="ui-btn-secondary h-8 gap-1 px-3.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
      @click="changePage(page + 1)"
    >
      <span>Siguiente</span>
      <ChevronRight :size="14" />
    </button>
  </nav>
</template>

<script setup lang="ts">
import { ChevronLeft, ChevronRight } from "lucide-vue-next";

const props = defineProps<{
  total: number;
  page: number;
  totalPages: number;
  changePage: (page: number) => void;
}>();

const visiblePages = computed(() => {
  const total = props.totalPages;
  const current = props.page;
  const pages: number[] = [];
  const delta = 2;
  for (
    let i = Math.max(1, current - delta);
    i <= Math.min(total, current + delta);
    i++
  ) {
    pages.push(i);
  }
  return pages;
});
</script>
