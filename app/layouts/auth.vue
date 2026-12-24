<template>
  <div class="grid min-h-screen w-full grid-cols-1 bg-surface lg:grid-cols-12">
    <aside
      class="relative hidden flex-col justify-between overflow-hidden bg-brand-primary p-12 text-white lg:col-span-5 lg:flex xl:col-span-5 xl:p-14"
    >
      <div
        class="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-brand-accent/25 blur-3xl"
      />
      <div
        class="pointer-events-none absolute -bottom-28 -left-20 size-96 rounded-full bg-black/20 blur-3xl"
      />

      <div class="relative flex items-center justify-between">
        <NuxtLink to="/" class="inline-flex items-center gap-3">
          <span
            class="flex size-10 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-xs"
          >
            <Briefcase class="size-5" :stroke-width="2" />
          </span>
          <span class="text-xl font-bold tracking-tight">Orrbi</span>
        </NuxtLink>

        <NuxtLink
          to="/"
          class="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 transition-colors hover:text-white"
        >
          <ArrowLeft class="size-3.5" :stroke-width="2" />
          Inicio
        </NuxtLink>
      </div>

      <div class="relative my-auto space-y-8 py-12">
        <div class="space-y-4">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            <Sparkles class="size-3.5 text-brand-accent" :stroke-width="2" />
            Bolsa de Talento Universitario
          </span>
          <h2 class="text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
            Conecta tu talento con las mejores empresas
          </h2>
          <p class="max-w-md text-sm leading-relaxed text-white/80">
            Accede a vacantes compatibles con tu perfil académico, prácticas
            profesionales y oportunidades verificadas con seguimiento claro.
          </p>
        </div>

        <div class="grid grid-cols-2 gap-4 border-t border-white/15 pt-8">
          <div>
            <p class="text-2xl font-bold text-white">340+</p>
            <p class="mt-0.5 text-xs text-white/75">Empresas verificadas</p>
          </div>
          <div>
            <p class="text-2xl font-bold text-brand-accent">1,250+</p>
            <p class="mt-0.5 text-xs text-white/75">Vacantes activas</p>
          </div>
        </div>
      </div>

      <div class="relative flex items-center justify-between text-xs text-white/65">
        <span>© 2026 Orrbi</span>
        <span class="inline-flex items-center gap-1.5">
          <ShieldCheck class="size-4 text-brand-accent" :stroke-width="2" />
          Sesión segura PASETO
        </span>
      </div>
    </aside>

    <div class="flex min-h-screen flex-col bg-surface lg:col-span-7 xl:col-span-7">
      <header
        class="flex items-center justify-between border-b border-border px-6 py-4 lg:hidden"
      >
        <NuxtLink to="/" class="inline-flex items-center gap-2.5">
          <span
            class="flex size-8 items-center justify-center rounded-xl bg-brand-primary text-white"
          >
            <Briefcase class="size-4" :stroke-width="2" />
          </span>
          <span class="text-base font-bold tracking-tight text-brand-primary">
            Orrbi
          </span>
        </NuxtLink>

        <NuxtLink
          to="/"
          class="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-brand-primary"
        >
          <ArrowLeft class="size-3.5" :stroke-width="2" />
          Volver
        </NuxtLink>
      </header>

      <main
        class="flex flex-1 flex-col items-center justify-center px-6 py-10 sm:px-12 lg:px-16"
      >
        <div class="w-full max-w-md">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, Briefcase, ShieldCheck, Sparkles } from "lucide-vue-next";
</script>
