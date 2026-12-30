<template>
  <div class="flex h-screen overflow-hidden bg-canvas text-ink">
    <aside
      v-show="!sidebarCollapsed"
      class="fixed inset-y-0 left-0 z-40 hidden w-sidebar flex-col border-r border-border bg-surface lg:flex"
    >
      <div class="flex h-topbar items-center gap-2.5 border-b border-border px-5">
        <NuxtLink to="/" class="flex items-center gap-2.5">
          <span
            class="flex size-9 items-center justify-center rounded-xl bg-brand-primary text-white shadow-ui-btn"
          >
            <Briefcase class="size-4.5" :stroke-width="2" />
          </span>
          <div>
            <span class="block text-base font-bold leading-none tracking-tight text-brand-primary">
              Orrbi
            </span>
            <span class="mt-0.5 block text-[11px] font-medium text-ink-muted">
              {{ roleDisplayLabel }}
            </span>
          </div>
        </NuxtLink>
      </div>

      <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <template v-for="item in navItems" :key="item.to">
          <NuxtLink
            v-if="!isNavItemDisabled(item.to)"
            :to="item.to"
            class="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors"
            :class="
              isActiveRoute(item.to)
                ? 'bg-accent-soft font-semibold text-brand-primary'
                : 'font-medium text-ink-secondary hover:bg-canvas hover:text-ink'
            "
          >
            <component
              :is="item.icon"
              class="size-4.5 shrink-0"
              :class="
                isActiveRoute(item.to) ? 'text-brand-accent' : 'text-ink-muted'
              "
              :stroke-width="1.9"
            />
            <span class="truncate">{{ item.label }}</span>
          </NuxtLink>

          <div
            v-else
            class="flex cursor-not-allowed items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-muted/60"
            title="Completa tu perfil para desbloquear esta sección"
          >
            <component
              :is="item.icon"
              class="size-4.5 shrink-0"
              :stroke-width="1.9"
            />
            <span class="truncate">{{ item.label }}</span>
          </div>
        </template>
      </nav>

      <div class="border-t border-border p-3">
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-tag-red-bg hover:text-tag-red-fg"
          @click="handleLogout"
        >
          <LogOut class="size-4.5 shrink-0" :stroke-width="1.9" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>

    <Teleport to="body">
      <div
        v-if="mobileMenuOpen"
        class="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs lg:hidden"
        @click="mobileMenuOpen = false"
      />
      <aside
        v-if="mobileMenuOpen"
        class="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-surface shadow-ui-modal lg:hidden"
      >
        <div
          class="flex h-topbar items-center justify-between border-b border-border px-5"
        >
          <NuxtLink
            to="/"
            class="flex items-center gap-2.5"
            @click="mobileMenuOpen = false"
          >
            <span
              class="flex size-8 items-center justify-center rounded-xl bg-brand-primary text-white"
            >
              <Briefcase class="size-4" :stroke-width="2" />
            </span>
            <span class="text-base font-bold tracking-tight text-brand-primary">
              Orrbi
            </span>
          </NuxtLink>

          <button
            type="button"
            class="ui-btn-secondary size-9 p-0 text-ink-secondary"
            @click="mobileMenuOpen = false"
          >
            <X class="size-4" :stroke-width="2" />
          </button>
        </div>

        <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <template v-for="item in navItems" :key="item.to">
            <NuxtLink
              v-if="!isNavItemDisabled(item.to)"
              :to="item.to"
              class="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors"
              :class="
                isActiveRoute(item.to)
                  ? 'bg-accent-soft font-semibold text-brand-primary'
                  : 'font-medium text-ink-secondary hover:bg-canvas hover:text-ink'
              "
              @click="mobileMenuOpen = false"
            >
              <component
                :is="item.icon"
                class="size-4.5 shrink-0"
                :class="
                  isActiveRoute(item.to)
                    ? 'text-brand-accent'
                    : 'text-ink-muted'
                "
                :stroke-width="1.9"
              />
              <span class="truncate">{{ item.label }}</span>
            </NuxtLink>

            <div
              v-else
              class="flex cursor-not-allowed items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-muted/60"
            >
              <component
                :is="item.icon"
                class="size-4.5 shrink-0"
                :stroke-width="1.9"
              />
              <span class="truncate">{{ item.label }}</span>
            </div>
          </template>
        </nav>

        <div class="border-t border-border p-3">
          <button
            type="button"
            class="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-tag-red-bg hover:text-tag-red-fg"
            @click="handleLogout"
          >
            <LogOut class="size-4.5 shrink-0" :stroke-width="1.9" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>
    </Teleport>

    <div
      class="flex h-screen flex-1 flex-col overflow-hidden transition-[padding] duration-200"
      :class="sidebarCollapsed ? 'lg:pl-0' : 'lg:pl-sidebar'"
    >
      <header
        class="z-30 flex h-topbar shrink-0 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-md sm:px-6 lg:px-8"
      >
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="ui-btn-secondary size-9 p-0 text-ink-secondary lg:hidden"
            @click="mobileMenuOpen = true"
          >
            <Menu class="size-4.5" :stroke-width="2" />
          </button>

          <button
            type="button"
            class="ui-btn-secondary hidden size-9 p-0 text-ink-secondary lg:inline-flex"
            :title="sidebarCollapsed ? 'Mostrar menú lateral' : 'Ocultar menú lateral'"
            @click="sidebarCollapsed = !sidebarCollapsed"
          >
            <PanelLeftOpen
              v-if="sidebarCollapsed"
              class="size-4.5"
              :stroke-width="1.9"
            />
            <PanelLeftClose v-else class="size-4.5" :stroke-width="1.9" />
          </button>

          <div>
            <h1 class="text-sm font-bold tracking-tight text-ink sm:text-base">
              {{ currentSectionTitle }}
            </h1>
          </div>
        </div>

        <div class="flex items-center gap-2.5">
          <NuxtLink
            to="/profile"
            class="flex items-center gap-2.5 rounded-full border border-border bg-canvas py-1 pl-1.5 pr-3.5 transition-colors hover:border-brand-accent"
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
            class="ui-btn-secondary size-9 p-0 text-ink-secondary hover:text-brand-primary lg:hidden"
            title="Cerrar sesión"
            @click="handleLogout"
          >
            <LogOut class="size-4" :stroke-width="1.75" />
          </button>
        </div>
      </header>

      <main
        class="min-h-0 flex-1"
        :class="
          isFullBleed
            ? 'flex flex-col overflow-hidden p-0'
            : 'overflow-y-auto px-4 py-5 sm:px-6 lg:px-8'
        "
      >
        <div
          :class="
            isFullBleed
              ? 'flex h-full min-h-0 w-full flex-1 flex-col'
              : 'mx-auto w-full max-w-6xl'
          "
        >
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Component } from "vue";
import {
  BarChart3,
  Bookmark,
  Briefcase,
  Building2,
  ClipboardCheck,
  ClipboardList,
  Database,
  FileCode2,
  GraduationCap,
  History,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  Users,
  X,
} from "lucide-vue-next";

interface NavItem {
  label: string;
  to: string;
  icon: Component;
}

const route = useRoute();
const authStore = useAuthStore();
const candidateStore = useCandidateStore();
const companyStore = useCompanyStore();
const staffStore = useStaffStore();
const formStore = useFormStore();
const cvStore = useCvStore();
const analyticsStore = useAnalyticsStore();

const { authData, currentRoleName, profileType } = storeToRefs(authStore);
const mobileMenuOpen = ref(false);
const sidebarCollapsed = ref(false);
const isFullBleed = computed(() => Boolean(route.meta.fullBleed));

const profileIncomplete = computed(
  () => authData.value.fullProfile === false && profileType.value !== "staff",
);

const roleDisplayLabel = computed(() => {
  const labels: Record<string, string> = {
    admin: "Administrador",
    manager: "Manager",
    coordinator: "Coordinador",
    company: "Empresa",
    student: "Estudiante",
    graduate: "Egresado",
    external: "Externo",
  };
  return labels[currentRoleName.value] ?? "Usuario";
});

const navItems = computed<NavItem[]>(() => {
  const role = currentRoleName.value;

  if (role === "student" || role === "graduate" || role === "external") {
    return [
      { label: "Para ti", to: "/feed", icon: Sparkles },
      { label: "Explorar vacantes", to: "/jobs", icon: Search },
      { label: "Guardadas", to: "/saved", icon: Bookmark },
      { label: "Mis postulaciones", to: "/applications", icon: ClipboardList },
      { label: "Formularios", to: "/forms", icon: ClipboardCheck },
      { label: "Qué aprender", to: "/skill-recommendations", icon: GraduationCap },
      { label: "Editor CV", to: "/cv-editor", icon: FileCode2 },
      { label: "Mi perfil", to: "/profile", icon: UserIcon },
      { label: "Seguridad", to: "/security", icon: ShieldCheck },
    ];
  }

  if (role === "company") {
    return [
      { label: "Analíticas", to: "/company/analytics", icon: BarChart3 },
      { label: "Mis vacantes", to: "/company/jobs", icon: Briefcase },
      { label: "Formularios", to: "/forms", icon: ClipboardCheck },
      { label: "Reclutadores", to: "/company/members", icon: Users },
      { label: "Historial", to: "/company/approval-logs", icon: History },
      { label: "Mi empresa", to: "/profile", icon: Building2 },
      { label: "Seguridad", to: "/security", icon: ShieldCheck },
    ];
  }

  if (role === "coordinator") {
    return [
      { label: "Analíticas", to: "/staff/analytics", icon: BarChart3 },
      { label: "Empresas", to: "/staff/companies", icon: Building2 },
      { label: "Candidatos", to: "/staff/candidates", icon: GraduationCap },
      { label: "Formularios", to: "/staff/forms", icon: ClipboardCheck },
      { label: "Vacantes", to: "/staff/jobs", icon: Briefcase },
      { label: "Mi perfil", to: "/profile", icon: UserIcon },
      { label: "Seguridad", to: "/security", icon: ShieldCheck },
    ];
  }

  if (role === "admin" || role === "manager") {
    return [
      { label: "Analíticas", to: "/staff/analytics", icon: BarChart3 },
      { label: "Empresas", to: "/staff/companies", icon: Building2 },
      { label: "Candidatos", to: "/staff/candidates", icon: GraduationCap },
      { label: "Formularios", to: "/staff/forms", icon: ClipboardCheck },
      { label: "Vacantes", to: "/staff/jobs", icon: Briefcase },
      { label: "Personal", to: "/staff/users", icon: Users },
      { label: "Catálogos", to: "/staff/catalogs", icon: Database },
      { label: "Auditoría", to: "/staff/login-logs", icon: History },
      { label: "Mi perfil", to: "/profile", icon: UserIcon },
      { label: "Seguridad", to: "/security", icon: ShieldCheck },
    ];
  }

  return [
    { label: "Mi perfil", to: "/profile", icon: UserIcon },
    { label: "Seguridad", to: "/security", icon: ShieldCheck },
  ];
});

const isNavItemDisabled = (to: string) => {
  return profileIncomplete.value && to !== "/profile";
};

const isActiveRoute = (to: string) => {
  if (to === "/profile") return route.path === "/profile";
  return route.path === to || route.path.startsWith(`${to}/`);
};

const currentSectionTitle = computed(() => {
  const active = navItems.value.find((item) => isActiveRoute(item.to));
  if (active) return active.label;
  if (typeof route.meta.title === "string") return route.meta.title;
  return "Panel";
});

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

watch(
  () => route.path,
  () => {
    mobileMenuOpen.value = false;
  },
);

async function handleLogout() {
  mobileMenuOpen.value = false;
  await authStore.logout();
  candidateStore.resetState();
  companyStore.resetState();
  staffStore.resetState();
  formStore.resetState();
  cvStore.resetState();
  analyticsStore.resetState();
  navigateTo("/");
}
</script>
