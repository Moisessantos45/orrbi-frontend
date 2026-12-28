<template>
  <div
    class="flex items-start gap-3 rounded-2xl border border-tag-yellow-border bg-tag-yellow-bg p-4 text-xs text-tag-yellow-fg"
  >
    <ShieldAlert class="mt-0.5 size-4 shrink-0" :stroke-width="2" />
    <div>
      <p class="font-semibold">Cuenta de demostración protegida</p>
      <p class="mt-0.5 leading-relaxed opacity-90">
        {{
          message ||
          "Por seguridad, la modificación de perfil, contraseña y 2FA está deshabilitada para cuentas demo."
        }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ShieldAlert } from "lucide-vue-next";

defineProps<{
  message?: string;
}>();
</script>
