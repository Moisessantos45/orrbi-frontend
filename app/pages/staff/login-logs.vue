<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-ink">
          Auditoría de inicios de sesión
        </h2>
        <p class="mt-0.5 text-xs text-ink-secondary">
          Consulta intentos de acceso exitosos y fallidos en web y móvil, filtrados por rol, fecha, correo o IP.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <span class="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-secondary">
          {{ loginLogsPaginated.total }} registros
        </span>

        <button
          v-if="hasActiveFilters"
          type="button"
          class="ui-btn-secondary px-3 py-1.5 text-xs"
          @click="clearFilters"
        >
          <RotateCcw class="size-3.5" :stroke-width="2" />
          Limpiar
        </button>

        <button
          type="button"
          class="ui-btn-secondary px-3 py-1.5 text-xs"
          :disabled="loginLogsLoading"
          @click="staffStore.getLoginLogs()"
        >
          <RefreshCw
            class="size-3.5"
            :class="loginLogsLoading ? 'animate-spin' : ''"
            :stroke-width="2"
          />
          Actualizar
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface p-4 md:grid-cols-12">
      <div class="relative md:col-span-4">
        <Search
          class="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
          :stroke-width="2"
        />
        <input
          v-model="searchInput"
          type="text"
          class="ui-input-pill pl-10 text-xs"
          placeholder="Buscar por correo o dirección IP..."
          @input="onSearchInput"
        />
      </div>

      <div class="md:col-span-2">
        <AtomsDynamicDropdown
          :model-value="loginLogsPaginated.role"
          :options="roleFilterOptions"
          placeholder="Rol"
          @update:model-value="handleRoleChange"
        />
      </div>

      <div class="md:col-span-2">
        <AtomsDynamicDropdown
          :model-value="loginLogsPaginated.success"
          :options="resultFilterOptions"
          placeholder="Resultado"
          @update:model-value="handleSuccessChange"
        />
      </div>

      <div class="md:col-span-2">
        <AtomsDynamicDropdown
          :model-value="loginLogsPaginated.platform"
          :options="platformFilterOptions"
          placeholder="Plataforma"
          @update:model-value="handlePlatformChange"
        />
      </div>

      <div class="md:col-span-1">
        <input
          v-model="loginLogsPaginated.from"
          type="date"
          class="ui-input-pill px-2.5 text-xs"
          title="Desde"
          @change="handleDateChange"
        />
      </div>

      <div class="md:col-span-1">
        <input
          v-model="loginLogsPaginated.to"
          type="date"
          class="ui-input-pill px-2.5 text-xs"
          title="Hasta"
          @change="handleDateChange"
        />
      </div>
    </div>

    <MoleculesListSkeleton
      v-if="loginLogsLoading && loginLogs.length === 0"
      :count="6"
    />

    <div
      v-else-if="loginLogs.length === 0"
      class="rounded-2xl border border-border bg-surface py-14 text-center"
    >
      <ShieldCheck
        class="mx-auto size-9 text-ink-muted"
        :stroke-width="1.6"
      />
      <p class="mt-2.5 text-sm font-semibold text-ink">
        No se encontraron registros de acceso
      </p>
      <p class="mt-1 text-xs text-ink-muted">
        Ajusta los filtros o el rango de fechas para consultar otros eventos.
      </p>
    </div>

    <template v-else>
      <div
        class="hidden overflow-hidden rounded-2xl border border-border bg-surface lg:block"
      >
        <div
          class="min-h-[26rem] max-h-[max(26rem,calc(100vh-17rem))] overflow-y-auto"
        >
          <table class="w-full border-collapse text-left text-xs">
            <thead
              class="sticky top-0 z-10 border-b border-border bg-canvas text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              <tr>
                <th class="px-4 py-3">Fecha y hora</th>
                <th class="px-4 py-3">Usuario / Rol</th>
                <th class="px-4 py-3">Resultado</th>
                <th class="px-4 py-3">Plataforma</th>
                <th class="px-4 py-3">IP</th>
                <th class="px-4 py-3">Dispositivo / User-Agent</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="item in loginLogs"
                :key="item.id"
                class="transition-colors hover:bg-canvas/70"
              >
                <td class="whitespace-nowrap px-4 py-3 text-ink-secondary tabular-nums">
                  {{ item.createdAt ? formatDateTime(item.createdAt) : "—" }}
                </td>

                <td class="px-4 py-3">
                  <p class="max-w-[14rem] truncate font-semibold text-ink">
                    {{ item.email || "Sin correo" }}
                  </p>
                  <p class="text-[11px] text-ink-muted">
                    {{ roleLabel(item.roleName) }}
                    <span v-if="item.authId"> · ID #{{ item.authId }}</span>
                  </p>
                </td>

                <td class="px-4 py-3">
                  <div class="flex flex-col items-start gap-1">
                    <span
                      class="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold"
                      :class="
                        item.success
                          ? 'border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg'
                          : 'border-tag-red-border bg-tag-red-bg text-tag-red-fg'
                      "
                    >
                      {{ item.success ? "Exitoso" : "Fallido" }}
                    </span>
                    <span
                      v-if="!item.success && item.failureReason"
                      class="text-[11px] text-tag-red-fg"
                    >
                      {{ loginFailureReasonLabel(item.failureReason) }}
                    </span>
                  </div>
                </td>

                <td class="px-4 py-3">
                  <span
                    class="inline-flex items-center gap-1 rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[10px] font-semibold text-ink-secondary"
                  >
                    <Smartphone
                      v-if="item.platform === 'mobile'"
                      class="size-3"
                      :stroke-width="2"
                    />
                    <Globe v-else class="size-3" :stroke-width="2" />
                    {{ item.platform === "mobile" ? "Móvil" : "Web" }}
                  </span>
                </td>

                <td class="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-ink">
                  {{ item.ipAddress || "—" }}
                </td>

                <td class="px-4 py-3">
                  <p
                    class="max-w-xs truncate text-[11px] text-ink-muted"
                    :title="item.userAgent"
                  >
                    {{ item.userAgent || "—" }}
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div
        class="grid min-h-[22rem] max-h-[max(22rem,calc(100vh-17rem))] grid-cols-1 content-start gap-3 overflow-y-auto lg:hidden"
      >
        <div
          v-for="item in loginLogs"
          :key="item.id"
          class="space-y-2.5 rounded-2xl border border-border bg-surface p-4 text-xs"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="truncate font-semibold text-ink">
                {{ item.email || "Sin correo" }}
              </p>
              <p class="text-[11px] text-ink-muted">
                {{ roleLabel(item.roleName) }} ·
                {{ item.createdAt ? formatDateTime(item.createdAt) : "—" }}
              </p>
            </div>
            <span
              class="shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold"
              :class="
                item.success
                  ? 'border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg'
                  : 'border-tag-red-border bg-tag-red-bg text-tag-red-fg'
              "
            >
              {{ item.success ? "Exitoso" : "Fallido" }}
            </span>
          </div>

          <p
            v-if="!item.success && item.failureReason"
            class="text-[11px] font-medium text-tag-red-fg"
          >
            Motivo: {{ loginFailureReasonLabel(item.failureReason) }}
          </p>

          <div class="flex flex-wrap items-center gap-2 text-[11px] text-ink-secondary">
            <span class="rounded-full border border-border bg-canvas px-2 py-0.5 text-[10px] font-semibold">
              {{ item.platform === "mobile" ? "Móvil" : "Web" }}
            </span>
            <span class="font-mono">{{ item.ipAddress || "—" }}</span>
          </div>

          <p
            v-if="item.userAgent"
            class="truncate text-[11px] text-ink-muted"
            :title="item.userAgent"
          >
            {{ item.userAgent }}
          </p>
        </div>
      </div>

      <MoleculesPageNavigator
        :page="loginLogsPaginated.page"
        :total-pages="loginLogsPaginated.totalPages"
        :total="loginLogsPaginated.total"
        :change-page="changePage"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  Globe,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
} from "lucide-vue-next";

definePageMeta({
  layout: "dashboard",
  roles: ["admin", "manager"],
  title: "Auditoría de accesos",
});

const route = useRoute();
const router = useRouter();
const staffStore = useStaffStore();

const { loginLogs, loginLogsPaginated, loginLogsLoading } =
  storeToRefs(staffStore);

const searchInput = ref("");
let searchTimer: ReturnType<typeof setTimeout> | null = null;
const syncingFromRoute = ref(false);

const roleFilterOptions: DropdownOption[] = [
  { id: "", label: "Todos los roles" },
  { id: "admin", label: "Administrador" },
  { id: "manager", label: "Manager" },
  { id: "coordinator", label: "Coordinador" },
  { id: "company", label: "Empresa" },
  { id: "student", label: "Estudiante" },
  { id: "graduate", label: "Egresado" },
  { id: "external", label: "Externo" },
];

const resultFilterOptions: DropdownOption[] = [
  { id: "", label: "Todos los resultados" },
  { id: "true", label: "Exitosos" },
  { id: "false", label: "Fallidos" },
];

const platformFilterOptions: DropdownOption[] = [
  { id: "", label: "Todas las plataformas" },
  { id: "web", label: "Web" },
  { id: "mobile", label: "Móvil" },
];

const hasActiveFilters = computed(() =>
  Boolean(
    loginLogsPaginated.value.q.trim() ||
      loginLogsPaginated.value.role ||
      loginLogsPaginated.value.success ||
      loginLogsPaginated.value.platform ||
      loginLogsPaginated.value.from ||
      loginLogsPaginated.value.to ||
      loginLogsPaginated.value.authId > 0,
  ),
);

const roleLabel = (role: string) => {
  const map: Record<string, string> = {
    admin: "Administrador",
    manager: "Manager",
    coordinator: "Coordinador",
    company: "Empresa",
    student: "Estudiante",
    graduate: "Egresado",
    external: "Externo",
  };
  return map[(role || "").toLowerCase()] ?? (role || "Sin rol");
};

const syncUrlQuery = () => {
  if (syncingFromRoute.value) return;
  const query: Record<string, string> = {};
  if (loginLogsPaginated.value.q.trim()) {
    query.q = loginLogsPaginated.value.q.trim();
  }
  if (loginLogsPaginated.value.role) query.role = loginLogsPaginated.value.role;
  if (loginLogsPaginated.value.success) {
    query.success = loginLogsPaginated.value.success;
  }
  if (loginLogsPaginated.value.platform) {
    query.platform = loginLogsPaginated.value.platform;
  }
  if (loginLogsPaginated.value.from) query.from = loginLogsPaginated.value.from;
  if (loginLogsPaginated.value.to) query.to = loginLogsPaginated.value.to;
  if (loginLogsPaginated.value.authId > 0) {
    query.auth_id = String(loginLogsPaginated.value.authId);
  }
  if (loginLogsPaginated.value.page > 1) {
    query.page = String(loginLogsPaginated.value.page);
  }
  router.replace({ query });
};

const fetchLogs = async () => {
  syncUrlQuery();
  await staffStore.getLoginLogs();
};

const onSearchInput = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    loginLogsPaginated.value.q = searchInput.value;
    loginLogsPaginated.value.page = 1;
    fetchLogs();
  }, 500);
};

const handleRoleChange = (value: string | number | null) => {
  loginLogsPaginated.value.role = String(value ?? "");
  loginLogsPaginated.value.page = 1;
  fetchLogs();
};

const handleSuccessChange = (value: string | number | null) => {
  loginLogsPaginated.value.success = String(value ?? "");
  loginLogsPaginated.value.page = 1;
  fetchLogs();
};

const handlePlatformChange = (value: string | number | null) => {
  loginLogsPaginated.value.platform = String(value ?? "");
  loginLogsPaginated.value.page = 1;
  fetchLogs();
};

const handleDateChange = () => {
  loginLogsPaginated.value.page = 1;
  fetchLogs();
};

const clearFilters = () => {
  searchInput.value = "";
  Object.assign(
    loginLogsPaginated.value,
    structuredClone(initialStaffLoginLogPagination),
  );
  fetchLogs();
};

const changePage = (page: number) => {
  if (
    loginLogsLoading.value ||
    page < 1 ||
    page > loginLogsPaginated.value.totalPages
  ) {
    return;
  }
  loginLogsPaginated.value.page = page;
  fetchLogs();
};

watch(
  () => [
    loginLogsPaginated.value.q,
    loginLogsPaginated.value.role,
    loginLogsPaginated.value.success,
    loginLogsPaginated.value.platform,
    loginLogsPaginated.value.from,
    loginLogsPaginated.value.to,
    loginLogsPaginated.value.authId,
    loginLogsPaginated.value.page,
  ],
  () => {
    syncUrlQuery();
  },
);

onMounted(async () => {
  syncingFromRoute.value = true;
  loginLogsPaginated.value.q =
    typeof route.query.q === "string" ? route.query.q : "";
  searchInput.value = loginLogsPaginated.value.q;
  loginLogsPaginated.value.role =
    typeof route.query.role === "string" ? route.query.role : "";
  loginLogsPaginated.value.success =
    typeof route.query.success === "string" ? route.query.success : "";
  loginLogsPaginated.value.platform =
    typeof route.query.platform === "string" ? route.query.platform : "";
  loginLogsPaginated.value.from =
    typeof route.query.from === "string" ? route.query.from : "";
  loginLogsPaginated.value.to =
    typeof route.query.to === "string" ? route.query.to : "";
  loginLogsPaginated.value.authId = Number(route.query.auth_id) || 0;
  loginLogsPaginated.value.page = Math.max(1, Number(route.query.page) || 1);
  syncingFromRoute.value = false;

  await staffStore.getLoginLogs();
});

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>
