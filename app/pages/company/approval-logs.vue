<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-bold tracking-tight text-ink">
        Historial de Aprobaciones
      </h2>
      <p class="mt-0.5 text-xs text-ink-muted">
        Consulta las revisiones y cambios de estatus realizados sobre tu empresa
        por el staff universitario.
      </p>
    </div>

    <div class="ui-workspace-card space-y-4 p-5">
      <div v-if="subLoading" class="py-10 text-center text-xs text-ink-muted">
        Cargando historial...
      </div>

      <div
        v-else-if="approvalLogs.length === 0"
        class="rounded-2xl border border-border bg-canvas py-12 text-center text-xs text-ink-muted"
      >
        Sin movimientos de revisión registrados aún.
      </div>

      <div
        v-else
        class="min-h-[26rem] max-h-[max(26rem,calc(100vh-17rem))] space-y-3 overflow-y-auto pr-1"
      >
        <div
          v-for="log in approvalLogs"
          :key="log.id"
          class="rounded-2xl border border-border bg-canvas p-4 text-xs"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-semibold capitalize text-brand-primary">
              {{ log.fromStatusName || "inicio" }} → {{ log.toStatusName }}
            </span>
            <span class="text-[11px] text-ink-muted">
              {{ formatDateTime(log.createdAt) }}
            </span>
          </div>
          <p v-if="log.comment" class="mt-1.5 text-ink-secondary">
            {{ log.comment }}
          </p>
          <p class="mt-1 text-[11px] text-ink-muted">
            Revisado por: {{ log.reviewedByName || log.reviewedByEmail || "Sistema" }}
          </p>
        </div>
      </div>

      <MoleculesPageNavigator
        :total="logsPagination.total"
        :page="logsPagination.page"
        :total-pages="logsPagination.totalPages"
        :change-page="changePage"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["company"],
});

const route = useRoute();
const router = useRouter();
const companyStore = useCompanyStore();
const { approvalLogs, logsPagination, subLoading } = storeToRefs(companyStore);

const changePage = (newPage: number) => {
  if (subLoading.value) return;
  if (newPage < 1) return;
  if (newPage > logsPagination.value.totalPages && newPage !== 1) return;

  companyStore.getApprovalLogs(newPage, 10);
  const query: Record<string, string | number> = {};
  if (newPage > 1) query.page = newPage;
  router.replace({ query });
};

onMounted(() => {
  const initialPage = route.query.page ? Number(route.query.page) : 1;
  companyStore.getApprovalLogs(initialPage, 10);
});
</script>
