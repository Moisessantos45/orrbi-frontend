<template>
  <div class="relative w-full text-left">
    <button
      ref="buttonRef"
      type="button"
      :disabled="disabled"
      :class="[
        'inline-flex h-10 w-full items-center justify-between gap-2 border border-border bg-surface px-4 text-xs font-medium text-ink transition-all duration-150',
        roundedClass,
        disabled
          ? 'cursor-not-allowed opacity-50'
          : 'cursor-pointer hover:bg-surface-subtle',
        currentOption?.buttonClass || '',
      ]"
      @click="toggleDropdown"
    >
      <span class="inline-flex min-w-0 items-center gap-2 truncate">
        <component :is="icon" v-if="icon" :size="14" class="shrink-0 text-ink-secondary" />
        <span
          v-else-if="currentOption?.dotClass"
          class="size-2 shrink-0 rounded-full"
          :class="currentOption.dotClass"
        />
        <span
          class="truncate"
          :class="currentOption ? 'text-ink' : 'text-ink-muted'"
        >
          {{ currentOption?.label || defaultLabel }}
        </span>
      </span>

      <ChevronDown
        :size="14"
        class="shrink-0 text-ink-muted transition-transform duration-150"
        :class="{ 'rotate-180': isOpen }"
      />
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50"
        @click="isOpen = false"
      />

      <div
        v-if="isOpen"
        class="fixed z-50 mt-1.5 max-h-60 min-w-36 overflow-y-auto rounded-2xl border border-border bg-surface p-1.5 shadow-ui-modal"
        :style="dropdownStyle"
      >
        <button
          v-for="option in options"
          :key="option.id"
          type="button"
          class="flex w-full items-center gap-2 rounded-full px-3 py-2 text-left text-xs transition-colors"
          :class="
            modelValue === option.id
              ? 'bg-surface-subtle font-semibold text-ink'
              : 'font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink'
          "
          @click="selectOption(option)"
        >
          <span
            v-if="option.dotClass"
            class="size-2 shrink-0 rounded-full"
            :class="option.dotClass"
          />
          <span :class="option.textClass || ''">{{ option.label }}</span>
        </button>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import type { Component } from "vue";
import { ChevronDown } from "lucide-vue-next";

const props = withDefaults(
  defineProps<{
    modelValue: string | number;
    options: DropdownOption[];
    disabled?: boolean;
    defaultLabel?: string;
    icon?: Component;
    align?: "left" | "right";
    roundedClass?: string;
  }>(),
  {
    defaultLabel: "Seleccionar...",
    disabled: false,
    align: "left",
    roundedClass: "rounded-full",
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", value: string | number): void;
  (e: "change", value: string | number): void;
}>();

const isOpen = ref(false);
const buttonRef = ref<HTMLElement | null>(null);
const dropdownStyle = ref({
  top: "0px",
  left: "auto",
  right: "auto",
  width: "auto",
});

const currentOption = computed(
  () =>
    props.options.find((o) => o.id === props.modelValue) || props.options[0],
);

const selectOption = (option: DropdownOption) => {
  isOpen.value = false;
  emit("update:modelValue", option.id);
  emit("change", option.id);
};

const toggleDropdown = () => {
  if (props.disabled) return;

  if (!isOpen.value) {
    const rect = buttonRef.value?.getBoundingClientRect();
    if (rect) {
      if (props.align === "right") {
        dropdownStyle.value = {
          top: `${rect.bottom + 6}px`,
          right: `${window.innerWidth - rect.right}px`,
          left: "auto",
          width: `${rect.width}px`,
        };
      } else {
        dropdownStyle.value = {
          top: `${rect.bottom + 6}px`,
          left: `${rect.left}px`,
          right: "auto",
          width: `${rect.width}px`,
        };
      }
    }
  }
  isOpen.value = !isOpen.value;
};
</script>
