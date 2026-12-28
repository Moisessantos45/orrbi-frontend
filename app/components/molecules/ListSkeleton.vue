<template>
  <div
    v-if="variant === 'table'"
    class="space-y-3 py-2"
  >
    <div
      v-for="n in count"
      :key="n"
      class="flex items-center justify-between gap-4 rounded-xl border border-border bg-canvas px-4 py-3.5 animate-pulse"
    >
      <div class="flex-1 space-y-2">
        <div class="h-3.5 w-1/3 rounded-full bg-border/80" />
        <div class="h-2.5 w-1/2 rounded-full bg-border/60" />
      </div>
      <div class="h-6 w-20 rounded-full bg-border/70" />
      <div class="flex gap-2">
        <div class="h-8 w-20 rounded-xl bg-border/70" />
        <div class="h-8 w-20 rounded-xl bg-border/70" />
      </div>
    </div>
  </div>

  <div
    v-else
    class="grid gap-4"
    :class="gridClass"
  >
    <div
      v-for="n in count"
      :key="n"
      class="space-y-4 rounded-2xl border border-border bg-canvas p-5 animate-pulse"
    >
      <div class="flex items-center gap-3">
        <div class="size-11 shrink-0 rounded-xl bg-border/80" />
        <div class="flex-1 space-y-2">
          <div class="h-3.5 w-2/3 rounded-full bg-border/80" />
          <div class="h-2.5 w-1/2 rounded-full bg-border/60" />
        </div>
      </div>
      <div class="space-y-2">
        <div class="h-2.5 w-full rounded-full bg-border/60" />
        <div class="h-2.5 w-5/6 rounded-full bg-border/60" />
      </div>
      <div class="flex gap-2 pt-2">
        <div class="h-6 w-20 rounded-full bg-border/70" />
        <div class="h-6 w-24 rounded-full bg-border/70" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    variant?: "cards" | "table";
    count?: number;
    columns?: 2 | 3;
  }>(),
  {
    variant: "cards",
    count: 4,
    columns: 2,
  },
);

const gridClass = computed(() =>
  props.columns === 3
    ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
    : "grid-cols-1 md:grid-cols-2",
);
</script>
