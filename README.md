# Orrbi — Plataforma Inteligente de Empleabilidad Universitaria (Frontend)

Aplicación web desarrollada en **Nuxt 4** y **Vue 3** que materializa la experiencia de **Orrbi** para **estudiantes, egresados, candidatos externos, empresas aliadas y personal universitario (staff)**. Consume la API REST del backend oficial en Go:

- **Repositorio Backend:** [Moisessantos45/orrbi-backend](https://github.com/Moisessantos45/orrbi-backend) (`https://github.com/Moisessantos45/orrbi-backend.git`)

---

## Qué Resuelve la Interfaz

El frontend traduce cada módulo del ecosistema Orrbi en flujos separados por rol, sin saturación visual y con transparencia de extremo a extremo:

| Rol | Funcionalidades principales en la aplicación |
| :--- | :--- |
| **Candidato** (`student`, `graduate`, `external`) | Feed inteligente **Para ti** con desglose de afinidad y modal de **Explicabilidad del Match** (`highlights`, `gaps`, skills/idiomas/preferencias), explorador público de vacantes con filtro geográfico (`PostGIS`), **Vacantes guardadas**, seguimiento de **Mis postulaciones** con feedback, historial de estatus y **evaluación anónima** de procesos, recomendador **Qué aprender** con gráfica de impacto, **Editor de CV en Typst/LaTeX** a pantalla completa con vista previa PDF en vivo, perfil completo y seguridad (2FA TOTP). |
| **Empresa** (`owner`, `recruiter`) | **Analíticas de empresa** (KPIs, embudo de postulaciones filtrable por vacante, tendencias y estatus), gestión de **Mis vacantes** con mapa interactivo Leaflet, **auto-etiquetado de habilidades** y **pre-evaluación de viabilidad** antes de publicar, vista de **Talento y Postulantes** con ranking por afinidad (`?sort=match`), **Candidatos sugeridos** (match inverso), notas de feedback e historial de seguimiento, gestión de **Reclutadores**, **Historial de aprobación**, perfil institucional y seguridad. |
| **Staff Universitario** (`admin`, `manager`, `coordinator`) | **Analíticas universitarias** (KPIs globales, tendencias, 4 donas de distribución, **Skills Gap** por facultad/carrera, estadísticas salariales y mapa geolocalizado de vacantes), revisión de **Empresas** (ficha completa + tarjeta de transparencia + historial + alta directa), revisión de **Vacantes** en modal (ficha completa, **alerta de posibles duplicados** con umbral configurable y **reporte de viabilidad Top 20**), gestión de **Personal interno** y **Catálogos** con alta/baja lógica. |

---

## Arquitectura y Flujo de Datos

```mermaid
flowchart LR
    UI["Pages / Components (.vue)"] -->|"storeToRefs + Actions"| Store["Pinia Stores (app/stores)"]
    Store -->|"useApiResult()"| HTTP["Axios Clients (apiAuth / apiPublic)"]
    HTTP -->|"Bearer PASETO + Cookies"| API["Orrbi Backend (Go / Gin)"]
    API -->|"snake_case JSON"| Mapper["Mappers (app/helpers/mappers)"]
    Mapper -->|"camelCase Entities"| Store
```

### Flujo Obligatorio en 4 Capas (`Entity → Mapper → Store → UI`)

Cada funcionalidad se construye siguiendo estrictamente cuatro capas desacopladas:

1. **Entidades (`app/entities/`)**: interfaces TypeScript en `camelCase` y estados iniciales (`initial<Module>State`). Los catálogos simples `{ id, name }` reutilizan `BaseEntity` y `BaseDropdownOption`.
2. **Mappers (`app/helpers/mappers/`)**: transformación estricta entre `snake_case` del backend y `camelCase` del frontend usando utilidades comunes (`formatters.ts`, `parse.ts`, `paginated.ts`, `generic.ts`).
3. **Stores Pinia (`app/stores/`)**: Composition API (`defineStore`) usando `useApiResult()` con instancias separadas para listados, acciones secundarias y catálogos (evitando bloqueos de UI).
4. **UI (`app/pages/`, `app/components/`)**: las vistas jamás llaman a Axios directamente ni acceden a claves `snake_case` del backend.

---

## Decisiones Técnicas Clave

- **SPA enfocada en panel interactivo (`ssr: false`) + Code Splitting con Rolldown:** configuración en `nuxt.config.ts` con separación de chunks para `leaflet`, `lucide-vue-next`, `vue-vendor` y `vendor`, manteniendo tiempos rápidos de compilación y carga.
- **Paginación, búsqueda y filtros 100 % en API:** prohibido filtrar arreglos en cliente con `computed`. Todos los módulos extienden `Pagination` con filtros reactivos en Pinia, debounce de `500 ms`, sincronización con `route.query` / `router.replace` y navegación uniforme con `MoleculesPageNavigator`.
- **Selectores avanzados sin `<select>` nativos (`AtomsDynamicDropdown`):** componente propio con búsqueda debounced hacia la API, **paginación por scroll infinito** para catálogos grandes (países, estados, ciudades, habilidades) y reposicionamiento automático hacia arriba cuando se abre cerca del borde inferior del navegador.
- **Autenticación segura y opcional:** `apiAuth` gestiona tokens PASETO en memoria, refresh automático por cookie y soporte de **2FA TOTP**; endpoints públicos con contexto opcional (`GET /job-offers`, `GET /job-offers/:id`) seleccionan `apiAuth` automáticamente si hay sesión activa para mostrar `is_saved`, `has_applied` y `postulation_status`.
- **Middleware de rutas y redirección inteligente (`auth.global.ts`):** protege rutas por rol (`admin`, `manager`, `coordinator`, `company`, `student`, `graduate`, `external`), fuerza `/profile` únicamente cuando `fullProfile === false` (para roles no-staff) y dirige a cada rol a su vista principal (`defaultHomeRoute`).
- **Separación de vistas para evitar saturación:** el perfil de empresa se dividió en **Mi empresa** (`/profile`), **Reclutadores** (`/company/members`), **Historial** (`/company/approval-logs`) y **Seguridad** (`/security`); en staff, el detalle de empresas y vacantes se abre en modales sin perder la tabla ni los filtros.
- **Editor de CV a pantalla completa (`fullBleed`):** layout con barra lateral colapsable, modo **Código / Dividido / PDF**, divisor vertical arrastrable, snippets de Typst y escapado seguro de `@` (`\@`).
- **Gráficas y mapas resilientes:** integración de **ApexCharts** (`apexcharts.client.ts`) y **Leaflet** (`@nuxtjs/leaflet`) protegidos con `<ClientOnly>` y `mapReady` tras la carga de datos para evitar condiciones de carrera al montar contenedores del mapa.
- **Sistema de diseño Tailwind CSS v4:** paleta institucional centralizada en `app/assets/css/style.css` (`#003a99` primario, `#00b2e3` acento, `#f8f8f8` lienzo, `#ffffff` superficie, `#969696` texto secundario) con tablas con encabezado fijo en escritorio, tarjetas en móvil y alturas mínimas consistentes.

---

## Estructura del Proyecto

```text
orrbi/
├── nuxt.config.ts                     # Módulos, auto-imports, code splitting y runtimeConfig
├── package.json                       # Dependencias y scripts
├── AGENTS.md                          # Reglas de arquitectura y estilo del repositorio
├── docs/
│   ├── api/                           # Contratos de la API del backend (referencia)
│   ├── plans/                         # Bitácora de fases del backend (Fases 01–18)
│   └── frontend-plans/                # Plan y bitácora del frontend (FE-00 a FE-05)
└── app/
    ├── app.vue                        # Raíz de la aplicación
    ├── assets/css/style.css           # Tokens de marca Tailwind CSS v4 y utilidades UI
    ├── plugins/
    │   ├── apexcharts.client.ts       # Registro global de vue3-apexcharts en cliente
    │   └── vue-toastification.client.ts
    ├── middleware/
    │   └── auth.global.ts             # Guard global de sesión, roles y perfil completo
    ├── layouts/
    │   ├── default.vue                # Sitio público y explorador de vacantes
    │   ├── auth.vue                   # Layout split para autenticación (sin tarjetas flotantes)
    │   └── dashboard.vue              # Shell con sidebar por rol, colapsable y modo fullBleed
    ├── entities/                      # 15 archivos de contratos TypeScript e initialStates
    ├── helpers/mappers/               # Mappers snake_case ↔ camelCase y formateadores
    ├── services/
    │   ├── api.ts                     # Instancias Axios (apiPublic / apiAuth) e interceptores
    │   ├── errorHandler.ts            # Normalización de errores HTTP
    │   └── result.ts                  # Envoltorio tipado Result<T>
    ├── composables/                   # useApiResult, useUploadFile, useViewTransition, etc.
    ├── stores/                        # 10 Pinia stores (auth, candidate, company, staff, catalog,
    │                                  # jobOffer, match, postulation, cv, analytics)
    ├── components/
    │   ├── atoms/                     # DynamicDropdown, InputAtom, LabelAtom, iconos
    │   ├── molecules/                 # BaseModal, PageNavigator, LocationMapPicker, InputField
    │   ├── company/                   # TransparencyCard
    │   ├── match/                     # ExplainModal
    │   ├── postulation/               # ApplyModal, ReviewModal, StatusLogsModal
    │   ├── profile/                   # Candidate/Company/StaffProfileSection, SecuritySection
    │   └── staff/                     # CompanyDetailModal, JobOfferDetailModal
    └── pages/
        ├── index.vue                  # Landing page institucional
        ├── (auth)/                    # login, register, confirm-account, forgot-password
        ├── jobs/                      # Explorador público (index.vue) y detalle ([id].vue)
        ├── feed.vue                   # Recomendaciones inteligentes (Para ti)
        ├── saved.vue                  # Vacantes guardadas
        ├── applications.vue           # Mis postulaciones, seguimiento y evaluación anónima
        ├── skill-recommendations.vue  # Recomendador de habilidades (Qué aprender)
        ├── cv-editor.vue              # Editor de CV Typst/LaTeX + visor PDF
        ├── profile.vue                # Perfil dinámico por rol
        ├── security.vue               # Cambio de contraseña y 2FA TOTP
        ├── company/                   # analytics, jobs (index + [id]/postulations), members, approval-logs
        └── staff/                     # analytics, companies, jobs, users, catalogs
```

---

## Tecnologías Principales

| Categoría | Tecnología |
| :--- | :--- |
| **Framework y UI** | Nuxt (`4.7.1`), Vue (`3.5.46`), Vue Router (`5.5.3`) |
| **Estado Global** | Pinia (`4.1.1`), `@pinia/nuxt` (`1.0.4`) |
| **Estilos e Iconos** | Tailwind CSS v4 (`4.3.5`, `@tailwindcss/vite`), `@tailwindcss/typography`, `lucide-vue-next` (`1.0.0`) |
| **Gráficas y Mapas** | ApexCharts (`8.10.1`), `vue3-apexcharts` (`1.11.3`), `@nuxtjs/leaflet` (`1.3.3`) |
| **HTTP y Notificaciones** | Axios (`1.23.0`), `vue-toastification` (`2.0.0-rc.5`) |
| **Runtime / Empaquetado** | Bun / Node.js, Vite + Rolldown |

---

## Instalación y Puesta en Marcha

### 1. Requisitos previos
- **Bun** (recomendado) o **Node.js 20+**
- Backend de Orrbi en ejecución: [github.com/Moisessantos45/orrbi-backend](https://github.com/Moisessantos45/orrbi-backend)

### 2. Clonar e instalar dependencias

```bash
git clone <url-de-este-repositorio>
cd orrbi
bun install
```

### 3. Configurar variables de entorno (`.env`)

Crea un archivo `.env` en la raíz del proyecto apuntando a la instancia del backend en Go:

```env
NUXT_PUBLIC_API_BASE=http://localhost:4113/api/v1
NUXT_PUBLIC_API_AUTH_BASE=http://localhost:4113/api/v1
```

### 4. Ejecutar y compilar

```bash
# Servidor de desarrollo (http://localhost:3000)
bun run dev

# Build de producción
bun run build

# Previsualizar build de producción
bun run preview
```

---

## Documentación Relacionada

- **Backend (Go / Gin / PostgreSQL + pgvector + PostGIS / Redis):** [https://github.com/Moisessantos45/orrbi-backend](https://github.com/Moisessantos45/orrbi-backend)
- **Planes de Frontend:** [docs/frontend-plans/README.md](docs/frontend-plans/README.md)
- **Reglas de arquitectura y estilo del proyecto:** [AGENTS.md](AGENTS.md)

---

## Licencia

Consulta el archivo [LICENSE](LICENSE) para más detalles.
