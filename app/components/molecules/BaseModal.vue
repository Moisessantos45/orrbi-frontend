<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="hidden"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        @mousedown.self="$emit('cancel')"
      >
        <div class="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />

        <Transition
          enter-active-class="transition-all duration-200 ease-out"
          enter-from-class="opacity-0 scale-95 -translate-y-2"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="transition-all duration-150 ease-in"
          leave-from-class="opacity-100 scale-100 translate-y-0"
          leave-to-class="opacity-0 scale-95 -translate-y-2"
        >
          <div
            v-if="hidden"
            class="ui-modal-card relative z-10 flex flex-col overflow-hidden"
            :style="{ width: width, maxWidth: '100%', maxHeight: '90vh' }"
            role="dialog"
            aria-modal="true"
          >
            <div
              class="flex shrink-0 items-center justify-between border-b border-border px-6 py-4"
            >
              <h2 class="m-0 text-sm font-semibold tracking-tight text-ink">
                {{ title }}
              </h2>
              <button
                type="button"
                class="flex size-8 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink outline-none"
                aria-label="Cerrar modal"
                @click="$emit('cancel')"
              >
                <X class="size-4" :stroke-width="1.75" />
              </button>
            </div>

            <div class="flex-1 overflow-y-auto p-6">
              <slot />
            </div>

            <div
              v-if="!hideFooter"
              class="flex shrink-0 items-center justify-end gap-2.5 border-t border-border bg-canvas/70 px-6 py-4"
            >
              <button
                type="button"
                class="ui-btn-secondary h-9 px-4 text-xs"
                @click="$emit('cancel')"
              >
                {{ cancelLabel }}
              </button>
              <button
                type="button"
                :disabled="disabled"
                class="ui-btn-primary h-9 px-4 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                @click="$emit('confirm')"
              >
                {{ confirmLabel }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { X } from "lucide-vue-next";

defineProps({
  hidden: { type: Boolean, default: false },
  title: { type: String, default: "" },
  cancelLabel: { type: String, default: "Cancelar" },
  confirmLabel: { type: String, default: "Aceptar" },
  hideFooter: { type: Boolean, default: false },
  width: { type: String, default: "460px" },
  disabled: { type: Boolean, default: false },
});

defineEmits(["cancel", "confirm"]);
</script>
