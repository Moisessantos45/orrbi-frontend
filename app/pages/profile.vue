<template>
  <div class="mx-auto w-full max-w-4xl space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          {{ pageTitle }}
        </h2>
        <p class="mt-0.5 text-xs capitalize text-ink-muted">
          Rol asignado: {{ currentRoleName || "Sin asignar" }}
        </p>
      </div>
    </div>

    <div class="space-y-6">
      <ProfileCandidateProfileSection v-if="profileType === 'candidate'" />
      <ProfileCompanyProfileSection v-else-if="profileType === 'company'" />
      <ProfileStaffProfileSection v-else-if="profileType === 'staff'" />

      <div
        v-else
        class="rounded-2xl border border-border bg-surface p-6 text-center text-xs text-ink-muted"
      >
        No se pudo determinar el tipo de perfil para el rol asignado (ID:
        {{ authData.roleId }}).
      </div>

      <ProfileSecuritySection
        v-if="authData.fullProfile || profileType === 'staff'"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
});

const authStore = useAuthStore();
const { authData, currentRoleName, profileType } = storeToRefs(authStore);

const pageTitle = computed(() => {
  if (profileType.value === "staff") return "Perfil de Staff";
  if (profileType.value === "company") {
    return authData.value.fullProfile
      ? "Perfil de Empresa"
      : "Completa el perfil de tu empresa";
  }
  if (profileType.value === "candidate") {
    return authData.value.fullProfile ? "Mi Perfil" : "Completa tu perfil";
  }
  return "Mi Perfil";
});
</script>
