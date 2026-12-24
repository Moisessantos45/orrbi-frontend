<template>
  <label
    :for="id"
    class="mb-1.5 block px-1 text-xs font-medium text-ink-secondary"
  >
    {{ label }}
  </label>
</template>

<script setup lang="ts">
interface Props {
  label: string;
  id: string;
}
defineProps<Props>();
</script>
