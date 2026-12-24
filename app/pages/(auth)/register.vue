<template>
  <div class="w-full">
    <div class="mb-7">
      <p class="text-xs font-semibold uppercase tracking-wider text-brand-accent">
        Nuevo registro
      </p>
      <h1 class="mt-2 text-3xl font-extrabold tracking-tight text-ink">
        Crear cuenta
      </h1>
      <p class="mt-2 text-sm text-ink-muted">
        Selecciona tu perfil y completa tus datos para unirte a Orrbi.
      </p>
    </div>

    <form class="space-y-5" @submit.prevent="handleSubmit">
      <div>
        <div class="mb-2 flex items-center justify-between px-1">
          <p class="text-xs font-medium text-ink-secondary">
            Tipo de cuenta
          </p>
          <span
            v-if="rolesLoading"
            class="text-[11px] font-medium text-ink-muted"
          >
            Cargando roles...
          </span>
        </div>

        <div
          v-if="rolesLoading"
          class="grid grid-cols-2 gap-2.5"
        >
          <div
            v-for="n in 4"
            :key="n"
            class="h-14 animate-pulse rounded-xl border border-border bg-canvas"
          />
        </div>

        <div
          v-else-if="availableRoleOptions.length === 0"
          class="flex items-center justify-between gap-3 rounded-xl border border-border bg-canvas p-3.5 text-xs text-ink-muted"
        >
          <span>No hay tipos de cuenta disponibles en este momento.</span>
          <button
            type="button"
            class="font-semibold text-brand-primary hover:text-brand-accent"
            @click="loadRoles"
          >
            Reintentar
          </button>
        </div>

        <div v-else class="grid grid-cols-2 gap-2.5">
          <button
            v-for="roleOption in availableRoleOptions"
            :key="roleOption.id"
            type="button"
            class="flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all"
            :class="
              selectedRole === roleOption.value
                ? 'border-brand-primary bg-accent-soft/70 ring-2 ring-brand-primary/15'
                : 'border-border bg-canvas hover:border-brand-accent'
            "
            @click="selectedRole = roleOption.value"
          >
            <span
              class="flex size-8 shrink-0 items-center justify-center rounded-lg"
              :class="
                selectedRole === roleOption.value
                  ? 'bg-brand-primary text-white'
                  : 'bg-surface text-brand-primary'
              "
            >
              <component
                :is="roleOption.icon"
                class="size-4"
                :stroke-width="1.9"
              />
            </span>
            <span class="min-w-0">
              <span class="block truncate text-xs font-semibold text-ink">
                {{ roleOption.label }}
              </span>
              <span
                v-if="roleOption.hint"
                class="block truncate text-[11px] text-ink-muted"
              >
                {{ roleOption.hint }}
              </span>
            </span>
          </button>
        </div>
      </div>

      <MoleculesInputField
        id="email"
        v-model="email"
        label="Correo electrónico"
        required
        type="email"
        inputmode="email"
        autocomplete="email"
        placeholder="nombre@uas.mx"
      />

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MoleculesInputField
          id="password"
          v-model="password"
          label="Contraseña"
          required
          type="password"
          inputmode="text"
          autocomplete="new-password"
          placeholder="6 a 72 caracteres"
        />

        <MoleculesInputField
          id="confirmPassword"
          v-model="confirmPassword"
          label="Confirmar contraseña"
          required
          type="password"
          inputmode="text"
          autocomplete="new-password"
          placeholder="Repite tu contraseña"
        />
      </div>

      <div class="space-y-2 rounded-xl border border-border bg-canvas p-3.5">
        <p class="text-[11px] font-semibold text-ink-secondary">
          Requisitos de contraseña
        </p>
        <div class="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          <div
            v-for="req in requirements"
            :key="req.label"
            class="flex items-center gap-1.5 text-[11px] font-medium"
            :class="req.met ? 'text-tag-emerald-fg' : 'text-ink-muted'"
          >
            <Check
              v-if="req.met"
              class="size-3.5 shrink-0"
              :stroke-width="2.2"
            />
            <span v-else class="size-1.5 shrink-0 rounded-full bg-border" />
            <span>{{ req.label }}</span>
          </div>
        </div>
      </div>

      <label
        for="terms-check"
        class="flex cursor-pointer items-start gap-2.5 text-xs leading-snug text-ink-secondary"
      >
        <input
          id="terms-check"
          v-model="acceptTerms"
          type="checkbox"
          class="mt-0.5 size-4 cursor-pointer rounded border-border accent-brand-primary"
        />
        <span>Acepto los términos de uso y política de privacidad de Orrbi.</span>
      </label>

      <button
        type="submit"
        :disabled="loading || rolesLoading || availableRoleOptions.length === 0"
        class="ui-btn-primary h-12 w-full text-sm disabled:opacity-60"
      >
        <UserPlus class="size-4" :stroke-width="2" />
        <span>{{ loading ? "Creando cuenta..." : "Crear cuenta" }}</span>
      </button>
    </form>

    <p class="mt-7 text-center text-sm text-ink-muted">
      ¿Ya tienes una cuenta?
      <NuxtLink
        to="/login"
        class="ml-1 font-semibold text-brand-primary transition-colors hover:text-brand-accent hover:underline"
      >
        Iniciar sesión
      </NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import {
  Award,
  Briefcase,
  Building2,
  Check,
  GraduationCap,
  UserCheck,
  UserPlus,
} from "lucide-vue-next";

definePageMeta({
  layout: "auth",
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();
const { loading, publicRoles, rolesLoading } = storeToRefs(authStore);

const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const acceptTerms = ref(true);
const selectedRole = ref("");

const rolePresentation: Record<
  string,
  { label: string; hint: string; icon: Component }
> = {
  student: {
    label: "Estudiante",
    hint: "Prácticas y primer empleo",
    icon: GraduationCap,
  },
  graduate: {
    label: "Egresado",
    hint: "Vacantes profesionales",
    icon: Award,
  },
  external: {
    label: "Externo",
    hint: "Talento independiente",
    icon: UserCheck,
  },
  company: {
    label: "Empresa",
    hint: "Publica ofertas laborales",
    icon: Building2,
  },
};

const availableRoleOptions = computed(() => {
  return publicRoles.value.map((role) => {
    const key = role.label.trim().toLowerCase();
    const meta = rolePresentation[key];
    return {
      id: role.id,
      value: key,
      label: meta?.label ?? role.label,
      hint: meta?.hint ?? "",
      icon: meta?.icon ?? Briefcase,
    };
  });
});

const requirements = computed(() => [
  {
    label: "Entre 6 y 72 caracteres",
    met: password.value.length >= 6 && password.value.length <= 72,
  },
  {
    label: "Coincide con la confirmación",
    met:
      password.value.length >= 6 &&
      password.value === confirmPassword.value,
  },
  { label: "Al menos un número (opcional)", met: /\d/.test(password.value) },
  {
    label: "Una mayúscula (opcional)",
    met: /[A-Z]/.test(password.value),
  },
]);

const loadRoles = async () => {
  await authStore.getPublicRoles();
  const options = availableRoleOptions.value;
  if (options.length === 0) {
    selectedRole.value = "";
    return;
  }

  const queryRole =
    typeof route.query.role === "string"
      ? route.query.role.trim().toLowerCase()
      : "";
  const matchFromQuery = options.find((opt) => opt.value === queryRole);
  if (matchFromQuery) {
    selectedRole.value = matchFromQuery.value;
    return;
  }

  const defaultStudent = options.find((opt) => opt.value === "student");
  selectedRole.value = defaultStudent?.value ?? options[0]!.value;
};

onMounted(() => {
  loadRoles();
});

const handleSubmit = async () => {
  if (!selectedRole.value) {
    toast.error("Selecciona un tipo de cuenta.");
    return;
  }

  if (!acceptTerms.value) {
    toast.error("Debes aceptar los términos de uso y privacidad.");
    return;
  }

  if (password.value.length < 6 || password.value.length > 72) {
    toast.error("La contraseña debe tener entre 6 y 72 caracteres.");
    return;
  }

  if (password.value !== confirmPassword.value) {
    toast.error("Las contraseñas no coinciden.");
    return;
  }

  const result = await authStore.register(
    email.value.trim(),
    password.value,
    selectedRole.value,
  );

  if (result.isSuccess) {
    toast.success(
      result.getMessage ||
        "Usuario registrado exitosamente, por favor verifica tu correo para activar tu cuenta.",
    );
    router.push("/login");
  } else {
    toast.error(
      result.getError?.msg ||
        "Error al registrar. Por favor, intenta nuevamente.",
    );
  }
};
</script>
