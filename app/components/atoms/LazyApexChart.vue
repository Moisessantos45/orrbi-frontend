<template>
  <ClientOnly>
    <AsyncApexChart v-bind="$attrs" :height="height" />
    <template #fallback>
      <div
        class="flex w-full animate-pulse items-center justify-center rounded-2xl border border-border bg-canvas"
        :style="{ height: fallbackHeight }"
      >
        <span class="text-xs text-ink-muted">Cargando gráfica...</span>
      </div>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
import { defineAsyncComponent } from "vue";

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<{
  height?: string | number;
}>();

const fallbackHeight = computed(() => {
  if (!props.height) return "280px";
  return typeof props.height === "number" ? `${props.height}px` : props.height;
});

const AsyncApexChart = defineAsyncComponent(
  () => import("vue3-apexcharts"),
);
</script>
