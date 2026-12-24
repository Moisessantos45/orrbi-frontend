<template>
  <div class="flex flex-1 flex-col bg-canvas">
    <section class="relative overflow-hidden bg-linear-to-br from-accent-soft via-surface to-canvas">
      <div
        class="pointer-events-none absolute -right-32 -top-32 size-136 rounded-full bg-brand-accent/15 blur-3xl"
      />

      <div
        class="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24"
      >
        <div>
          <h1
            class="text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl"
          >
            Encuentra el empleo que
            <span class="text-brand-primary">impulsa tu carrera</span>
          </h1>

          <p class="mt-5 max-w-md text-base leading-relaxed text-ink-secondary">
            La bolsa de talento universitario que conecta estudiantes y egresados con
            empresas verificadas.
          </p>

          <form
            class="mt-9 flex flex-col gap-2 rounded-2xl border border-border bg-surface p-2 shadow-ui-card sm:flex-row sm:items-center sm:rounded-full"
            @submit.prevent="handleHeroSearch"
          >
            <div class="flex flex-1 items-center gap-2.5 px-4 py-2">
              <Search class="size-4 shrink-0 text-ink-muted" :stroke-width="2" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Puesto, habilidad o empresa"
                class="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
              />
            </div>

            <div class="hidden h-6 w-px bg-border sm:block" />

            <div class="flex flex-1 items-center gap-2.5 px-4 py-2">
              <MapPin class="size-4 shrink-0 text-ink-muted" :stroke-width="2" />
              <input
                v-model="locationQuery"
                type="text"
                placeholder="Ciudad o remoto"
                class="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
              />
            </div>

            <button type="submit" class="ui-btn-primary h-12 shrink-0 px-7 text-sm">
              Buscar
            </button>
          </form>

          <p class="mt-4 text-xs text-ink-muted">
            Populares:
            <span class="font-medium text-ink-secondary">
              Desarrollo, Diseño, Marketing, Finanzas
            </span>
          </p>
        </div>

        <div class="relative mx-auto hidden h-112 w-full max-w-lg lg:block">
          <div
            class="absolute right-0 top-4 h-28 w-[88%] rounded-full bg-brand-primary"
          />
          <div
            class="absolute left-0 top-40 h-28 w-[88%] rounded-full bg-brand-accent"
          />
          <div
            class="absolute right-0 top-76 h-28 w-[88%] rounded-full bg-brand-primary/15"
          />

          <div
            class="absolute left-6 top-0 w-64 rounded-2xl border border-border bg-surface p-4 shadow-ui-modal"
          >
            <div class="flex items-center gap-3">
              <span
                class="flex size-10 items-center justify-center rounded-xl bg-brand-primary text-xs font-bold text-white"
              >
                NT
              </span>
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold text-ink">
                  Desarrollador Frontend
                </p>
                <p class="text-xs text-ink-muted">NorteTech · Remoto</p>
              </div>
            </div>
            <div class="mt-3 flex items-center justify-between">
              <span
                class="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-brand-primary"
              >
                94% match
              </span>
              <span class="text-xs font-semibold text-ink">$28k MXN</span>
            </div>
          </div>

          <div
            class="absolute bottom-6 right-4 flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-ui-modal"
          >
            <span
              class="flex size-10 items-center justify-center rounded-full bg-accent-soft text-brand-accent"
            >
              <ShieldCheck class="size-5" :stroke-width="2" />
            </span>
            <div>
              <p class="text-sm font-semibold text-ink">Empresas verificadas</p>
              <p class="text-xs text-ink-muted">Validadas por la universidad</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="border-y border-border bg-surface">
      <dl
        class="mx-auto grid w-full max-w-7xl grid-cols-3 divide-x divide-border px-4 py-8 text-center sm:px-6 lg:px-8"
      >
        <div v-for="stat in stats" :key="stat.label" class="px-2">
          <dt class="text-2xl font-extrabold text-brand-primary sm:text-3xl">
            {{ stat.value }}
          </dt>
          <dd class="mt-1 text-xs text-ink-muted sm:text-sm">{{ stat.label }}</dd>
        </div>
      </dl>
    </section>

    <section id="categorias" class="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div class="mb-10 flex items-end justify-between gap-4">
        <h2 class="text-3xl font-extrabold tracking-tight text-ink">
          Explora por <span class="text-brand-primary">categoría</span>
        </h2>
        <NuxtLink
          :to="authenticated ? '/profile' : '/register'"
          class="hidden items-center gap-1 text-sm font-semibold text-brand-primary hover:text-brand-accent sm:inline-flex"
        >
          Ver todas
          <ArrowRight class="size-4" :stroke-width="2" />
        </NuxtLink>
      </div>

      <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <NuxtLink
          v-for="cat in categories"
          :key="cat.name"
          :to="authenticated ? '/profile' : '/register'"
          class="group rounded-2xl border border-border bg-surface p-6 transition-all duration-200 hover:border-brand-accent hover:shadow-ui-card"
        >
          <component
            :is="cat.icon"
            class="size-7 text-brand-primary transition-colors group-hover:text-brand-accent"
            :stroke-width="1.7"
          />
          <h3 class="mt-5 text-base font-bold text-ink">{{ cat.name }}</h3>
          <p class="mt-1 flex items-center justify-between text-sm text-ink-muted">
            {{ cat.count }} vacantes
            <ArrowRight
              class="size-4 opacity-0 transition-opacity group-hover:opacity-100"
              :stroke-width="2"
            />
          </p>
        </NuxtLink>
      </div>
    </section>

    <section id="como-funciona" class="border-t border-border bg-surface py-20">
      <div class="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mx-auto mb-14 max-w-xl text-center">
          <h2 class="text-3xl font-extrabold tracking-tight text-ink">
            Cómo <span class="text-brand-primary">funciona</span>
          </h2>
          <p class="mt-3 text-sm text-ink-muted">
            Tres pasos para llegar a tu próxima oportunidad.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div v-for="step in workflowSteps" :key="step.number" class="text-center">
            <div
              class="mx-auto flex size-16 items-center justify-center rounded-full bg-accent-soft text-brand-primary"
            >
              <component :is="step.icon" class="size-7" :stroke-width="1.7" />
            </div>
            <p class="mt-5 text-xs font-bold tracking-widest text-brand-accent">
              PASO {{ step.number }}
            </p>
            <h3 class="mt-1 text-lg font-bold text-ink">{{ step.title }}</h3>
            <p class="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-secondary">
              {{ step.description }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <section id="empresas" class="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div class="rounded-3xl border border-border bg-surface p-10">
          <GraduationCap class="size-9 text-brand-primary" :stroke-width="1.6" />
          <h3 class="mt-5 text-2xl font-extrabold text-ink">Para candidatos</h3>
          <p class="mt-2 text-sm leading-relaxed text-ink-secondary">
            Crea tu perfil y recibe vacantes compatibles con tu carrera.
          </p>
          <NuxtLink
            to="/register?role=student"
            class="ui-btn-primary mt-7 h-11 px-6 text-sm"
          >
            Crear mi perfil
          </NuxtLink>
        </div>

        <div class="rounded-3xl bg-brand-primary p-10 text-white">
          <Building2 class="size-9 text-brand-accent" :stroke-width="1.6" />
          <h3 class="mt-5 text-2xl font-extrabold">Para empresas</h3>
          <p class="mt-2 text-sm leading-relaxed text-white/80">
            Publica vacantes y encuentra talento universitario listo para crecer.
          </p>
          <NuxtLink
            to="/register?role=company"
            class="ui-btn-accent mt-7 h-11 px-6 text-sm"
          >
            Publicar vacantes
          </NuxtLink>
        </div>
      </div>
    </section>

    <section class="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div
        class="flex flex-col items-center justify-between gap-6 rounded-3xl bg-accent-soft px-8 py-12 text-center md:flex-row md:text-left"
      >
        <div>
          <h2 class="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            ¿Listo para dar el siguiente paso?
          </h2>
          <p class="mt-2 text-sm text-ink-secondary">
            Crea tu cuenta gratis en menos de un minuto.
          </p>
        </div>
        <NuxtLink
          :to="authenticated ? '/profile' : '/register'"
          class="ui-btn-primary h-12 shrink-0 px-8 text-sm"
        >
          {{ authenticated ? "Ir a mi perfil" : "Comenzar ahora" }}
          <ArrowRight class="size-4" :stroke-width="2" />
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowRight,
  BarChart3,
  Building2,
  Code2,
  GraduationCap,
  HeartPulse,
  Landmark,
  MapPin,
  Megaphone,
  Palette,
  Search,
  ShieldCheck,
  Send,
  UserPlus,
  Sparkles,
} from "lucide-vue-next";

definePageMeta({
  layout: "default",
});

const authStore = useAuthStore();
const { authenticated } = storeToRefs(authStore);

const searchQuery = ref("");
const locationQuery = ref("");

const stats = [
  { value: "1,250+", label: "Vacantes activas" },
  { value: "340+", label: "Empresas aliadas" },
  { value: "12k+", label: "Candidatos" },
];

const categories = [
  { name: "Tecnología", count: "420", icon: Code2 },
  { name: "Diseño y UX", count: "180", icon: Palette },
  { name: "Marketing", count: "210", icon: Megaphone },
  { name: "Finanzas", count: "145", icon: BarChart3 },
  { name: "Salud", count: "95", icon: HeartPulse },
  { name: "Educación", count: "110", icon: GraduationCap },
  { name: "Administración", count: "190", icon: Landmark },
  { name: "Más áreas", count: "300+", icon: Sparkles },
];

const workflowSteps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Crea tu perfil",
    description: "Regístrate y completa tus datos en pocos minutos.",
  },
  {
    number: "02",
    icon: Search,
    title: "Descubre vacantes",
    description: "Recibe ofertas ordenadas por afinidad contigo.",
  },
  {
    number: "03",
    icon: Send,
    title: "Postúlate",
    description: "Envía tu candidatura y da seguimiento en un solo lugar.",
  },
];

function handleHeroSearch() {
  const q = searchQuery.value.trim();
  navigateTo(q ? { path: "/jobs", query: { search: q } } : "/jobs");
}
</script>
