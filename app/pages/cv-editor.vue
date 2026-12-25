<template>
  <div class="flex h-full min-h-0 w-full flex-col overflow-hidden bg-surface">
    <div
      class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2.5 lg:px-6"
    >
      <div class="flex flex-wrap items-center gap-2.5">
        <div class="w-32">
          <AtomsDynamicDropdown
            v-model="selectedEngine"
            :options="engineOptions"
            :disabled="enginesLoading || engineOptions.length === 0"
            default-label="Motor"
            rounded-class="rounded-xl"
          />
        </div>

        <div class="w-36">
          <AtomsDynamicDropdown
            v-model="selectedTemplate"
            :options="templateOptions"
            :disabled="enginesLoading || templateOptions.length === 0"
            default-label="Plantilla"
            rounded-class="rounded-xl"
          />
        </div>

        <button
          type="button"
          class="ui-btn-secondary h-10 px-3.5 text-xs disabled:opacity-50"
          :disabled="isBusy || !canCompile"
          @click="handleGenerateFromProfile"
        >
          <Sparkles class="size-3.5 text-brand-accent" :stroke-width="2" />
          <span>{{ generating ? "Generando..." : "Desde mi perfil" }}</span>
        </button>
      </div>

      <div
        class="hidden items-center rounded-xl border border-border bg-canvas p-1 lg:inline-flex"
      >
        <button
          type="button"
          class="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors"
          :class="
            viewMode === 'editor'
              ? 'bg-surface text-brand-primary shadow-ui-xs'
              : 'text-ink-secondary hover:text-ink'
          "
          @click="viewMode = 'editor'"
        >
          <Code2 class="size-3.5" :stroke-width="2" />
          Código
        </button>
        <button
          type="button"
          class="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors"
          :class="
            viewMode === 'split'
              ? 'bg-surface text-brand-primary shadow-ui-xs'
              : 'text-ink-secondary hover:text-ink'
          "
          @click="viewMode = 'split'"
        >
          <Columns2 class="size-3.5" :stroke-width="2" />
          Dividido
        </button>
        <button
          type="button"
          class="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors"
          :class="
            viewMode === 'preview'
              ? 'bg-surface text-brand-primary shadow-ui-xs'
              : 'text-ink-secondary hover:text-ink'
          "
          @click="viewMode = 'preview'"
        >
          <FileText class="size-3.5" :stroke-width="2" />
          PDF
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="ui-btn-secondary h-10 px-4 text-xs disabled:opacity-50"
          :disabled="isBusy || !canCompile || !sourceCode.trim()"
          @click="handleCompilePreview"
        >
          <Play class="size-3.5 text-brand-primary" :stroke-width="2" />
          <span>{{ compiling ? "Compilando..." : "Compilar" }}</span>
        </button>

        <button
          type="button"
          class="ui-btn-primary h-10 px-4 text-xs disabled:opacity-50"
          :disabled="isBusy || !canCompile || !sourceCode.trim()"
          @click="handleSaveAsCv"
        >
          <Save class="size-3.5" :stroke-width="2" />
          <span>{{ saving ? "Guardando..." : "Guardar CV" }}</span>
        </button>
      </div>
    </div>

    <div class="flex shrink-0 items-center gap-2 border-b border-border bg-canvas px-4 py-2 lg:hidden">
      <button
        type="button"
        class="h-9 flex-1 rounded-xl text-xs font-semibold transition-colors"
        :class="
          mobileTab === 'editor'
            ? 'bg-brand-primary text-white'
            : 'border border-border bg-surface text-ink-secondary'
        "
        @click="mobileTab = 'editor'"
      >
        Editor de código
      </button>
      <button
        type="button"
        class="h-9 flex-1 rounded-xl text-xs font-semibold transition-colors"
        :class="
          mobileTab === 'preview'
            ? 'bg-brand-primary text-white'
            : 'border border-border bg-surface text-ink-secondary'
        "
        @click="mobileTab = 'preview'"
      >
        Vista previa PDF
      </button>
    </div>

    <div
      ref="workspaceRef"
      class="flex min-h-0 flex-1 overflow-hidden"
    >
      <section
        class="min-h-0 flex-col overflow-hidden bg-surface"
        :class="editorPaneClasses"
        :style="editorPaneStyle"
      >
        <div
          class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0b1222] px-4 py-2 text-slate-300"
        >
          <div class="flex items-center gap-2">
            <Code2 class="size-4 text-brand-accent" :stroke-width="2" />
            <span class="text-xs font-semibold text-white">
              main.{{ selectedEngine === "typst" ? "typ" : "tex" }}
            </span>
          </div>

          <div class="flex items-center gap-3 text-[11px] text-slate-400">
            <span>{{ sourceByteSizeKb }} KB / 1024 KB</span>
            <span class="hidden sm:inline">·</span>
            <span class="hidden sm:inline">Ctrl+Enter para compilar</span>
          </div>
        </div>

        <div
          v-if="selectedEngine === 'typst'"
          class="flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-slate-800 bg-[#111b31] px-4 py-2"
        >
          <span class="mr-1 shrink-0 text-[11px] font-medium text-slate-400">
            Insertar:
          </span>
          <button
            v-for="snippet in typstSnippets"
            :key="snippet.label"
            type="button"
            class="shrink-0 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:border-brand-accent hover:text-white"
            @click="insertSnippet(snippet.code)"
          >
            + {{ snippet.label }}
          </button>

          <button
            type="button"
            class="ml-auto shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-brand-accent transition-colors hover:bg-slate-800"
            @click="loadStarterTemplate"
          >
            Restablecer plantilla
          </button>
        </div>

        <div class="relative flex min-h-0 flex-1 overflow-hidden bg-[#0f172a] text-slate-100">
          <div
            ref="gutterRef"
            class="w-12 shrink-0 select-none overflow-hidden border-r border-slate-800 bg-[#0b1222] py-4 pr-3 text-right font-mono text-[13px] leading-6 text-slate-500"
          >
            <div v-for="n in lineCount" :key="n">{{ n }}</div>
          </div>

          <textarea
            ref="editorRef"
            v-model="sourceCode"
            spellcheck="false"
            autocomplete="off"
            autocapitalize="off"
            class="min-h-0 flex-1 resize-none overflow-auto bg-transparent p-4 font-mono text-[13px] leading-6 text-slate-100 placeholder:text-slate-500 focus:outline-none"
            placeholder="Escribe aquí tu código Typst..."
            @scroll="syncGutterScroll"
            @keydown="handleEditorKeydown"
          />
        </div>

        <div
          v-if="compileError || compileLog"
          class="max-h-44 shrink-0 overflow-y-auto border-t border-tag-red-border bg-tag-red-bg px-4 py-3 text-xs"
        >
          <div class="flex items-start justify-between gap-2">
            <p class="font-semibold text-tag-red-fg">
              {{ compileError || "Error de compilación" }}
            </p>
            <button
              type="button"
              class="text-tag-red-fg/70 hover:text-tag-red-fg"
              @click="cvStore.clearCompileErrors()"
            >
              <X class="size-3.5" :stroke-width="2" />
            </button>
          </div>
          <pre
            v-if="compileLog"
            class="mt-1.5 whitespace-pre-wrap wrap-break-words font-mono text-[11px] text-tag-red-fg/90"
          >{{ compileLog }}</pre>
        </div>
      </section>

      <div
        v-if="viewMode === 'split'"
        class="hidden w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-border/80 transition-colors hover:bg-brand-accent lg:flex"
        :class="isResizing ? 'bg-brand-accent' : ''"
        @mousedown="startResize"
      >
        <div class="h-10 w-0.5 rounded-full bg-surface/80" />
      </div>

      <section
        class="min-h-0 flex-1 flex-col overflow-hidden bg-canvas"
        :class="previewPaneClasses"
      >
        <div
          class="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2"
        >
          <div class="flex items-center gap-2">
            <FileText class="size-4 text-brand-primary" :stroke-width="2" />
            <span class="text-xs font-semibold text-ink">Vista previa PDF</span>
            <span
              v-if="previewMode === 'saved'"
              class="rounded-full border border-tag-emerald-border bg-tag-emerald-bg px-2.5 py-0.5 text-[10px] font-semibold text-tag-emerald-fg"
            >
              CV oficial
            </span>
            <span
              v-else-if="previewMode === 'blob'"
              class="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-semibold text-brand-primary"
            >
              Borrador
            </span>
          </div>

          <div v-if="previewUrl" class="flex items-center gap-2">
            <a
              :href="previewUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-canvas px-2.5 text-[11px] font-medium text-ink-secondary transition-colors hover:border-brand-accent hover:text-brand-primary"
            >
              <ExternalLink class="size-3" :stroke-width="2" />
              Abrir pestaña
            </a>
            <a
              :href="previewUrl"
              download="cv-orrbi.pdf"
              class="inline-flex h-7 items-center gap-1.5 rounded-lg bg-brand-primary px-2.5 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              <Download class="size-3" :stroke-width="2" />
              Descargar
            </a>
          </div>
        </div>

        <div class="relative min-h-0 flex-1 bg-[#e5e7eb]">
          <div
            v-if="compiling || generating"
            class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-surface/85 backdrop-blur-xs"
          >
            <Loader2 class="size-8 animate-spin text-brand-primary" :stroke-width="2" />
            <p class="text-xs font-semibold text-ink">
              {{ generating ? "Generando CV desde tu perfil..." : "Compilando PDF..." }}
            </p>
          </div>

          <iframe
            v-if="iframePreviewSrc"
            :src="iframePreviewSrc"
            title="Vista previa del CV en PDF"
            class="h-full w-full border-0"
            :class="isResizing ? 'pointer-events-none' : ''"
          />

          <div
            v-else
            class="flex h-full flex-col items-center justify-center bg-canvas p-8 text-center"
          >
            <div
              class="flex size-16 items-center justify-center rounded-2xl bg-accent-soft text-brand-primary"
            >
              <FileText class="size-8" :stroke-width="1.6" />
            </div>
            <p class="mt-4 text-sm font-bold text-ink">
              Tu vista previa aparecerá aquí
            </p>
            <p class="mt-1.5 max-w-sm text-xs leading-relaxed text-ink-muted">
              Edita el código Typst a la izquierda y presiona
              <strong>Compilar</strong> (o <strong>Ctrl+Enter</strong>), o usa
              <strong>Desde mi perfil</strong> para generar una plantilla automática.
            </p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Code2,
  Columns2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Play,
  Save,
  Sparkles,
  X,
} from "lucide-vue-next";
import { useToast } from "vue-toastification";

definePageMeta({
  layout: "dashboard",
  requiresAuth: true,
  roles: ["student", "graduate", "external"],
  fullBleed: true,
});

const toast = useToast();
const authStore = useAuthStore();
const candidateStore = useCandidateStore();
const cvStore = useCvStore();

const { authData } = storeToRefs(authStore);
const { profile } = storeToRefs(candidateStore);
const {
  engines,
  previewUrl,
  previewMode,
  enginesLoading,
  compiling,
  saving,
  generating,
  compileError,
  compileLog,
} = storeToRefs(cvStore);

const selectedEngine = ref<CvEngine>("typst");
const selectedTemplate = ref("harvard");
const viewMode = ref<"editor" | "split" | "preview">("split");
const mobileTab = ref<"editor" | "preview">("editor");
const sourceCode = ref("");
const editorRef = ref<HTMLTextAreaElement | null>(null);
const gutterRef = ref<HTMLElement | null>(null);
const workspaceRef = ref<HTMLElement | null>(null);
const splitPercent = ref(46);
const isResizing = ref(false);

const isBusy = computed(
  () => compiling.value || saving.value || generating.value,
);

const engineOptions = computed<DropdownOption[]>(() => {
  const list: DropdownOption[] = [];
  if (engines.value.typst) list.push({ id: "typst", label: "Typst" });
  if (engines.value.latex) list.push({ id: "latex", label: "LaTeX" });
  return list;
});

const templateOptions = computed<DropdownOption[]>(() =>
  engines.value.templates.map((tpl) => ({
    id: tpl,
    label: tpl.charAt(0).toUpperCase() + tpl.slice(1),
  })),
);

const canCompile = computed(() => engineOptions.value.length > 0);

const lineCount = computed(() =>
  Math.max(1, sourceCode.value.split("\n").length),
);

const sourceByteSizeKb = computed(() => {
  const bytes = new Blob([sourceCode.value]).size;
  return (bytes / 1024).toFixed(1);
});

const iframePreviewSrc = computed(() => {
  if (!previewUrl.value) return "";
  return previewUrl.value.includes("#")
    ? previewUrl.value
    : `${previewUrl.value}#view=FitH`;
});

const editorPaneClasses = computed(() => {
  const mobile = mobileTab.value === "editor" ? "flex w-full" : "hidden";
  if (viewMode.value === "preview") return `${mobile} lg:hidden`;
  if (viewMode.value === "editor") return `${mobile} lg:flex lg:w-full`;
  return `${mobile} lg:flex lg:shrink-0 cv-editor-split`;
});

const editorPaneStyle = computed(() => {
  if (viewMode.value === "split") {
    return { "--editor-width": `${splitPercent.value}%` };
  }
  return {};
});

const previewPaneClasses = computed(() => {
  const mobile = mobileTab.value === "preview" ? "flex w-full" : "hidden";
  if (viewMode.value === "editor") return `${mobile} lg:hidden`;
  return `${mobile} lg:flex`;
});

const escapeTypstText = (value: string) => value.replace(/@/g, "\\@");

const typstSnippets = [
  {
    label: "Encabezado",
    code: '\n#align(center)[\n  #text(size: 18pt, weight: "bold")[Tu Nombre Completo] \\\n  #v(2pt)\n  correo\\@uas.mx | 667-000-0000 | Culiacán, Sinaloa\n]\n#line(length: 100%, stroke: 0.5pt + rgb("#003a99"))\n',
  },
  {
    label: "Experiencia",
    code: '\n== Experiencia Profesional\n*Desarrollador Backend* — Empresa S.A. #h(1fr) _2024 – Actual_\n- Diseño e implementación de APIs REST con Go y PostgreSQL.\n- Optimización de consultas SQL y despliegues en Docker.\n',
  },
  {
    label: "Educación",
    code: '\n== Formación Académica\n*Ingeniería en Software* — Universidad Autónoma de Sinaloa #h(1fr) _2021 – 2025_\n',
  },
  {
    label: "Habilidades",
    code: '\n== Habilidades Técnicas\n*Lenguajes:* Go, TypeScript, SQL #h(8pt) | #h(8pt) *Herramientas:* Vue, Nuxt, Docker, Git\n',
  },
];

const buildStarterTemplate = () => {
  const fullName = escapeTypstText(
    `${profile.value.firstName} ${profile.value.lastName}`.trim() ||
      "Tu Nombre Completo",
  );
  const email = escapeTypstText(
    profile.value.email || authData.value.email || "correo@uas.mx",
  );
  const phone = escapeTypstText(
    profile.value.cellPhone || profile.value.phone || "667-000-0000",
  );
  const summary = escapeTypstText(
    profile.value.description ||
      "Estudiante / Profesional apasionado por el desarrollo de software y la resolución de problemas.",
  );
  const career = escapeTypstText(
    profile.value.academicProfile?.careerName || "Licenciatura / Ingeniería",
  );
  const faculty = escapeTypstText(
    profile.value.academicProfile?.facultyName || "Universidad",
  );

  return `#set page(margin: 1.8cm, paper: "us-letter")
#set text(font: "New Computer Modern", size: 10.5pt, lang: "es")
#show heading.where(level: 2): it => [
  #v(6pt)
  #text(size: 11.5pt, weight: "bold", fill: rgb("#003a99"))[#upper(it.body)]
  #v(-4pt)
  #line(length: 100%, stroke: 0.6pt + rgb("#00b2e3"))
  #v(2pt)
]

#align(center)[
  #text(size: 19pt, weight: "bold", fill: rgb("#003a99"))[${fullName}] \\
  #v(3pt)
  #text(size: 9.5pt, fill: rgb("#555555"))[${email}  |  ${phone}]
]

== Perfil Profesional
${summary}

== Experiencia y Proyectos
*Proyecto Destacado* — Universidad / Empresa #h(1fr) _2024 – Actual_
- Desarrollo de funcionalidades clave enfocadas en rendimiento y calidad.
- Colaboración en equipo con control de versiones y buenas prácticas.

== Formación Académica
*${career}* — ${faculty} #h(1fr) _En curso / Egresado_

== Habilidades
*Técnicas:* Trabajo en equipo, comunicación efectiva, resolución de problemas.
`;
};

const loadStarterTemplate = () => {
  sourceCode.value = buildStarterTemplate();
};

const syncGutterScroll = () => {
  if (!editorRef.value || !gutterRef.value) return;
  gutterRef.value.scrollTop = editorRef.value.scrollTop;
};

const insertSnippet = (snippet: string) => {
  const el = editorRef.value;
  if (!el) {
    sourceCode.value += snippet;
    return;
  }
  const start = el.selectionStart;
  const end = el.selectionEnd;
  sourceCode.value =
    sourceCode.value.slice(0, start) + snippet + sourceCode.value.slice(end);
  nextTick(() => {
    el.focus();
    const pos = start + snippet.length;
    el.setSelectionRange(pos, pos);
  });
};

const handleEditorKeydown = (event: KeyboardEvent) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    if (!isBusy.value && canCompile.value && sourceCode.value.trim()) {
      handleCompilePreview();
    }
    return;
  }

  if (event.key === "Tab") {
    event.preventDefault();
    insertSnippet("  ");
  }
};

const onResizeMove = (event: MouseEvent) => {
  if (!isResizing.value || !workspaceRef.value) return;
  const rect = workspaceRef.value.getBoundingClientRect();
  if (rect.width <= 0) return;
  const percent = ((event.clientX - rect.left) / rect.width) * 100;
  splitPercent.value = Math.min(72, Math.max(28, Math.round(percent)));
};

const stopResize = () => {
  if (!isResizing.value) return;
  isResizing.value = false;
  window.removeEventListener("mousemove", onResizeMove);
  window.removeEventListener("mouseup", stopResize);
};

const startResize = (event: MouseEvent) => {
  event.preventDefault();
  isResizing.value = true;
  window.addEventListener("mousemove", onResizeMove);
  window.addEventListener("mouseup", stopResize);
};

const handleGenerateFromProfile = async () => {
  const res = await cvStore.generateFromProfile(
    selectedEngine.value,
    selectedTemplate.value,
  );
  if (res.isSuccess) {
    mobileTab.value = "preview";
    if (viewMode.value === "editor") viewMode.value = "split";
    toast.success("CV generado y guardado en tu perfil.");
  } else {
    toast.error(res.getError?.msg || "No se pudo generar el CV.");
  }
};

const handleCompilePreview = async () => {
  if (!sourceCode.value.trim()) {
    toast.error("El contenido del documento está vacío.");
    return;
  }
  const res = await cvStore.compilePreview(
    selectedEngine.value,
    sourceCode.value,
  );
  if (res.isSuccess) {
    mobileTab.value = "preview";
    if (viewMode.value === "editor") viewMode.value = "split";
  } else {
    toast.error("Error de compilación.");
  }
};

const handleSaveAsCv = async () => {
  if (!sourceCode.value.trim()) {
    toast.error("El contenido del documento está vacío.");
    return;
  }
  const res = await cvStore.compileAndSave(
    selectedEngine.value,
    sourceCode.value,
  );
  if (res.isSuccess) {
    mobileTab.value = "preview";
    if (viewMode.value === "editor") viewMode.value = "split";
    toast.success("CV compilado y guardado como tu CV oficial.");
  } else {
    toast.error(res.getError?.msg || "No se pudo guardar el CV.");
  }
};

onMounted(async () => {
  await Promise.allSettled([
    cvStore.getEngines(),
    !profile.value.id ? candidateStore.getProfile() : Promise.resolve(),
  ]);

  if (engineOptions.value.length > 0) {
    selectedEngine.value = String(engineOptions.value[0]!.id) as CvEngine;
  }
  if (templateOptions.value.length > 0) {
    selectedTemplate.value = String(templateOptions.value[0]!.id);
  }

  if (!sourceCode.value) {
    loadStarterTemplate();
  }
});

onBeforeUnmount(() => {
  stopResize();
});
</script>

<style scoped>
@media (min-width: 1024px) {
  .cv-editor-split {
    width: var(--editor-width, 46%);
  }
}
</style>
