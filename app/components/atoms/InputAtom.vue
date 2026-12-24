<template>
  <input
    v-model="model"
    v-bind="$attrs"
    class="ui-input-pill bg-surface"
  />
</template>

<script setup lang="ts">
const model = defineModel<string | number>();
</script>
