<template>
  <div class="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
    <section class="ui-workspace-card w-full">
      <div
        class="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4"
      >
        <div class="flex items-center gap-3">
          <button
            v-if="authData.fullProfile || profileType === 'staff'"
            type="button"
            class="ui-btn-secondary size-8 p-0 text-ink-secondary hover:text-brand-primary"
            title="Volver al inicio"
            @click="navigateTo('/')"
          >
            <ArrowLeft class="size-4" :stroke-width="1.75" />
          </button>
          <div>
            <h1 class="text-base font-semibold tracking-tight text-ink">
              {{ pageTitle }}
            </h1>
            <p class="text-[11px] capitalize text-ink-muted">
              Rol: {{ currentRoleName || "Sin asignar" }}
            </p>
          </div>
        </div>

        <button
          type="button"
          class="ui-btn-secondary h-8 px-3.5 text-xs"
          @click="handleLogout"
        >
          <LogOut class="size-3.5" :stroke-width="1.75" />
          Cerrar sesión
        </button>
      </div>

      <div class="space-y-6 p-6">
        <ProfileCandidateProfileSection v-if="profileType === 'candidate'" />
        <ProfileCompanyProfileSection v-else-if="profileType === 'company'" />
        <ProfileStaffProfileSection v-else-if="profileType === 'staff'" />

        <div
          v-else
          class="rounded-2xl border border-border bg-canvas p-6 text-center text-xs text-ink-muted"
        >
          No se pudo determinar el tipo de perfil para el rol asignado (ID:
          {{ authData.roleId }}).
        </div>

        <ProfileSecuritySection
          v-if="authData.fullProfile || profileType === 'staff'"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, LogOut } from "lucide-vue-next";

definePageMeta({
  layout: "default",
  requiresAuth: true,
});

const authStore = useAuthStore();
const candidateStore = useCandidateStore();
const companyStore = useCompanyStore();
const staffStore = useStaffStore();

const { authData, currentRoleName, profileType } = storeToRefs(authStore);

const pageTitle = computed(() => {
  if (profileType.value === "staff") return "Perfil de Staff";
  if (profileType.value === "company") {
    return authData.value.fullProfile
      ? "Perfil de Empresa"
      : "Completa el perfil de tu empresa";
  }
  if (profileType.value === "candidate") {
    return authData.value.fullProfile
      ? "Mi Perfil"
      : "Completa tu perfil";
  }
  return "Mi Perfil";
});

const handleLogout = async () => {
  await authStore.logout();
  candidateStore.resetState();
  companyStore.resetState();
  staffStore.resetState();
  navigateTo("/");
};
</script>
