<template>
  <div class="flex min-h-screen flex-col bg-canvas text-ink">
    <header
      class="sticky top-0 z-30 h-topbar shrink-0 border-b border-border/80 bg-surface/90 backdrop-blur-md"
    >
      <div
        class="mx-auto flex h-full w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <NuxtLink to="/" class="flex items-center gap-2.5">
          <span
            class="flex size-9 items-center justify-center rounded-xl bg-brand-primary text-white shadow-ui-btn"
          >
            <Briefcase class="size-4.5" :stroke-width="2" />
          </span>
          <span class="text-lg font-bold tracking-tight text-brand-primary">
            Orrbi
          </span>
        </NuxtLink>

        <nav
          v-if="route.path === '/'"
          class="hidden items-center gap-7 text-sm font-medium text-ink-secondary md:flex"
        >
          <a href="#categorias" class="transition-colors hover:text-brand-primary">
            Categorías
          </a>
          <a href="#como-funciona" class="transition-colors hover:text-brand-primary">
            Cómo funciona
          </a>
          <a href="#empresas" class="transition-colors hover:text-brand-primary">
            Empresas
          </a>
        </nav>

        <div class="flex items-center gap-2.5">
          <template v-if="!authenticated">
            <NuxtLink
              v-if="route.path !== '/login'"
              to="/login"
              class="ui-btn-secondary h-10 px-4 text-xs sm:text-sm"
            >
              Iniciar sesión
            </NuxtLink>
            <NuxtLink
              v-if="route.path !== '/register'"
              to="/register"
              class="ui-btn-primary h-10 px-4 text-xs sm:text-sm"
            >
              Crear cuenta
            </NuxtLink>
          </template>

          <template v-else>
            <NuxtLink
              to="/profile"
              class="flex items-center gap-2.5 rounded-full border border-border bg-surface py-1 pl-1.5 pr-3.5 transition-colors hover:border-brand-accent hover:bg-canvas"
            >
              <span
                class="flex size-7 items-center justify-center rounded-full bg-brand-primary text-xs font-semibold text-white"
              >
                {{ displayInitials }}
              </span>
              <span class="hidden text-xs font-medium text-ink sm:inline">
                {{ displayName }}
              </span>
            </NuxtLink>

            <button
              type="button"
              class="ui-btn-secondary size-10 p-0 text-ink-secondary hover:text-brand-primary"
              title="Cerrar sesión"
              @click="handleLogout"
            >
              <LogOut class="size-4" :stroke-width="1.75" />
            </button>
          </template>
        </div>
      </div>
    </header>

    <main class="flex flex-1 flex-col">
      <slot />
    </main>

    <footer class="bg-brand-primary text-white">
      <div
        class="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-white/70 sm:flex-row sm:px-6 lg:px-8"
      >
        <div class="flex items-center gap-2">
          <span
            class="flex size-6 items-center justify-center rounded-lg bg-white/15 text-white"
          >
            <Briefcase class="size-3.5" :stroke-width="2" />
          </span>
          <span class="font-semibold text-white">Orrbi</span>
          <span>· Bolsa de Talento Universitario</span>
        </div>

        <div class="flex items-center gap-5">
          <NuxtLink to="/login" class="transition-colors hover:text-white">
            Acceso
          </NuxtLink>
          <NuxtLink to="/register" class="transition-colors hover:text-white">
            Registro
          </NuxtLink>
          <span>© 2026 Orrbi</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { Briefcase, LogOut } from "lucide-vue-next";

const route = useRoute();
const authStore = useAuthStore();
const candidateStore = useCandidateStore();
const companyStore = useCompanyStore();
const staffStore = useStaffStore();
const { authenticated, profileType } = storeToRefs(authStore);

const displayName = computed(() => {
  if (profileType.value === "candidate") {
    const full =
      `${candidateStore.profile.firstName} ${candidateStore.profile.lastName}`.trim();
    if (full) return full;
  }
  if (profileType.value === "company") {
    if (companyStore.profile.commercialName.trim()) {
      return companyStore.profile.commercialName.trim();
    }
  }
  if (profileType.value === "staff") {
    const full =
      `${staffStore.profile.firstName} ${staffStore.profile.lastName}`.trim();
    if (full) return full;
  }
  return authStore.authData?.email?.split("@")[0] || "Usuario";
});

const displayInitials = computed(() => {
  const parts = displayName.value.split(" ").filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
});

async function handleLogout() {
  await authStore.logout();
  candidateStore.resetState();
  companyStore.resetState();
  staffStore.resetState();
  navigateTo("/");
}
</script>
