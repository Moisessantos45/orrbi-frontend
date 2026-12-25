<template>
  <div class="space-y-2.5">
    <div v-if="!readonly" class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-xs text-ink-muted">
        Haz clic en el mapa o arrastra el marcador para elegir la ubicación.
      </p>
      <button
        type="button"
        class="ui-btn-secondary h-8 px-3 text-xs"
        :disabled="locating"
        @click="useCurrentLocation"
      >
        <Crosshair class="size-3.5 text-brand-primary" :stroke-width="2" />
        <span>{{ locating ? "Ubicando..." : "Usar mi ubicación" }}</span>
      </button>
    </div>

    <div
      class="overflow-hidden rounded-2xl border border-border bg-canvas"
      :style="{ height: height }"
    >
      <ClientOnly>
        <LMap
          v-if="mapReady"
          :zoom="zoom"
          :center="mapCenter"
          :use-global-leaflet="false"
          class="z-0 h-full w-full"
          @click="handleMapClick"
        >
          <LTileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
            layer-type="base"
            name="OpenStreetMap"
          />
          <LMarker
            v-if="hasCoordinates"
            :lat-lng="[latitude!, longitude!]"
            :draggable="!readonly"
            @moveend="handleMarkerMoveEnd"
          />
        </LMap>
      </ClientOnly>
    </div>

    <div
      v-if="hasCoordinates"
      class="flex items-center justify-between px-1 text-[11px] font-mono text-ink-muted"
    >
      <span>Lat: {{ latitude }}</span>
      <span>Lng: {{ longitude }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Crosshair } from "lucide-vue-next";
import { useToast } from "vue-toastification";

const props = withDefaults(
  defineProps<{
    latitude: number | null;
    longitude: number | null;
    readonly?: boolean;
    height?: string;
  }>(),
  {
    readonly: false,
    height: "260px",
  },
);

const emit = defineEmits<{
  (e: "update:latitude", value: number | null): void;
  (e: "update:longitude", value: number | null): void;
}>();

const toast = useToast();
const defaultCenter: [number, number] = [24.8091, -107.394];
const zoom = ref(13);
const locating = ref(false);
const mapReady = ref(false);

onMounted(() => {
  nextTick(() => {
    mapReady.value = true;
  });
});

const hasCoordinates = computed(
  () =>
    props.latitude !== null &&
    props.longitude !== null &&
    !Number.isNaN(props.latitude) &&
    !Number.isNaN(props.longitude),
);

const mapCenter = computed<[number, number]>(() =>
  hasCoordinates.value
    ? [props.latitude as number, props.longitude as number]
    : defaultCenter,
);

const updatePoint = (lat: number, lng: number) => {
  emit("update:latitude", Number(lat.toFixed(6)));
  emit("update:longitude", Number(lng.toFixed(6)));
};

const handleMapClick = (event: { latlng?: { lat: number; lng: number } }) => {
  if (props.readonly || !event?.latlng) return;
  updatePoint(event.latlng.lat, event.latlng.lng);
};

const handleMarkerMoveEnd = (event: {
  target?: { getLatLng?: () => { lat: number; lng: number } };
}) => {
  if (props.readonly) return;
  const point = event?.target?.getLatLng?.();
  if (!point) return;
  updatePoint(point.lat, point.lng);
};

const useCurrentLocation = () => {
  if (!navigator.geolocation) {
    toast.error("Tu navegador no soporta geolocalización.");
    return;
  }

  locating.value = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      locating.value = false;
      updatePoint(pos.coords.latitude, pos.coords.longitude);
      zoom.value = 15;
    },
    () => {
      locating.value = false;
      toast.error("No se pudo obtener tu ubicación actual.");
    },
  );
};
</script>
