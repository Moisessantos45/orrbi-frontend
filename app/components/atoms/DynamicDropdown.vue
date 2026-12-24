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
        <component
          :is="icon"
          v-if="icon"
          :size="14"
          class="shrink-0 text-ink-secondary"
        />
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
        @click="closeDropdown"
      />

      <div
        v-if="isOpen"
        class="fixed z-50 min-w-36 overflow-hidden rounded-2xl border border-border bg-surface shadow-ui-modal"
        :style="dropdownStyle"
      >
        <div v-if="searchable" class="border-b border-border p-2">
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="searchPlaceholder"
            class="h-8 w-full rounded-xl border border-border bg-canvas px-3 text-xs text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
            @input="handleSearchInput"
          />
        </div>

        <div
          ref="listRef"
          class="overflow-y-auto p-1.5"
          :style="{ maxHeight: listMaxHeight }"
          @scroll="handleScroll"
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

          <div
            v-if="loadingMore"
            class="flex items-center justify-center gap-1.5 py-2 text-[11px] font-medium text-ink-muted"
          >
            <Loader2 class="size-3.5 animate-spin text-brand-primary" :stroke-width="2" />
            <span>Cargando más...</span>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import type { Component } from "vue";
import { ChevronDown, Loader2 } from "lucide-vue-next";

const props = withDefaults(
  defineProps<{
    modelValue: string | number;
    options: DropdownOption[];
    disabled?: boolean;
    defaultLabel?: string;
    icon?: Component;
    align?: "left" | "right";
    roundedClass?: string;
    hasMore?: boolean;
    loadingMore?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
  }>(),
  {
    defaultLabel: "Seleccionar...",
    disabled: false,
    align: "left",
    roundedClass: "rounded-full",
    hasMore: false,
    loadingMore: false,
    searchable: false,
    searchPlaceholder: "Buscar...",
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", value: string | number): void;
  (e: "change", value: string | number): void;
  (e: "load-more"): void;
  (e: "search", value: string): void;
}>();

const isOpen = ref(false);
const buttonRef = ref<HTMLElement | null>(null);
const listRef = ref<HTMLElement | null>(null);
const searchQuery = ref("");
const listMaxHeight = ref("240px");
let searchTimer: ReturnType<typeof setTimeout>;

const dropdownStyle = ref({
  top: "auto",
  bottom: "auto",
  left: "auto",
  right: "auto",
  width: "auto",
});

const currentOption = computed(
  () =>
    props.options.find((o) => o.id === props.modelValue) || props.options[0],
);

const updatePosition = () => {
  const rect = buttonRef.value?.getBoundingClientRect();
  if (!rect) return;

  const gap = 6;
  const edgePadding = 12;
  const searchHeaderHeight = props.searchable ? 49 : 0;
  const desiredListHeight = 240;
  const desiredTotalHeight = desiredListHeight + searchHeaderHeight + 12;

  const spaceBelow = window.innerHeight - rect.bottom - gap - edgePadding;
  const spaceAbove = rect.top - gap - edgePadding;
  const openUpward = spaceBelow < desiredTotalHeight && spaceAbove > spaceBelow;

  const availableVertical = openUpward ? spaceAbove : spaceBelow;
  const clampedListHeight = Math.max(
    110,
    Math.min(desiredListHeight, availableVertical - searchHeaderHeight - 12),
  );
  listMaxHeight.value = `${clampedListHeight}px`;

  const horizontal =
    props.align === "right"
      ? {
          right: `${Math.max(edgePadding, window.innerWidth - rect.right)}px`,
          left: "auto",
        }
      : {
          left: `${Math.max(edgePadding, rect.left)}px`,
          right: "auto",
        };

  dropdownStyle.value = {
    top: openUpward ? "auto" : `${rect.bottom + gap}px`,
    bottom: openUpward ? `${window.innerHeight - rect.top + gap}px` : "auto",
    ...horizontal,
    width: `${rect.width}px`,
  };
};

const closeDropdown = () => {
  isOpen.value = false;
  if (props.searchable && searchQuery.value) {
    searchQuery.value = "";
    emit("search", "");
  }
};

const selectOption = (option: DropdownOption) => {
  isOpen.value = false;
  emit("update:modelValue", option.id);
  emit("change", option.id);
};

const handleScroll = () => {
  if (!props.hasMore || props.loadingMore || !listRef.value) return;
  const el = listRef.value;
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) {
    emit("load-more");
  }
};

const handleSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    emit("search", searchQuery.value.trim());
  }, 400);
};

const toggleDropdown = () => {
  if (props.disabled) return;

  if (!isOpen.value) {
    updatePosition();
    isOpen.value = true;
  } else {
    closeDropdown();
  }
};

const handleWindowResize = () => {
  if (isOpen.value) {
    updatePosition();
  }
};

onMounted(() => {
  window.addEventListener("resize", handleWindowResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleWindowResize);
});
</script>
