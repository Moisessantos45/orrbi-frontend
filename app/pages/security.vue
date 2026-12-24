<template>
  <div class="mx-auto w-full max-w-4xl space-y-6">
    <div>
      <h2 class="text-xl font-bold tracking-tight text-ink">
        Seguridad de la cuenta
      </h2>
      <p class="mt-0.5 text-xs text-ink-muted">
        Administra tu contraseña y la autenticación de dos factores (2FA).
      </p>
    </div>

    <ProfileSecuritySection />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
});
</script>
