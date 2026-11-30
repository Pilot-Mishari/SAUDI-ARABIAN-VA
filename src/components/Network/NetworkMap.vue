<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import type { NetworkMapData } from '@/types/network'
import { MAP_HEIGHT, MAP_WIDTH, buildMapLayers } from '@/components/Network/networkMap'
import { useInView } from '@/composables/useInView'

const props = defineProps<{ data: NetworkMapData; paused: boolean }>()

// Only every third arc carries a pulse, which keeps the repaint cost sane on phones.
const PULSE_EVERY = 3
const DRAW_STAGGER_MS = 12
const PULSE_MS = 3200

const layers = computed(() => buildMapLayers(props.data))
const cities = computed(() => layers.value.markers.filter((m) => !m.hub))
const hubs = computed(() => layers.value.markers.filter((m) => m.hub))
const pulses = computed(() => layers.value.arcs.filter((_, index) => index % PULSE_EVERY === 0))

const root = useTemplateRef<SVGSVGElement>('root')
const { inView, seen } = useInView(root)
</script>

<template>
  <!-- Decorative: the figures beside it carry the information. -->
  <svg
    ref="root"
    class="network-map"
    :class="{
      'network-map--drawn': seen,
      'network-map--still': paused || !inView,
    }"
    :viewBox="`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    <path class="network-map__coast" :d="layers.coastline" />
    <path
      v-for="(arc, index) in layers.arcs"
      :key="arc.id"
      class="network-map__arc"
      :d="arc.d"
      pathLength="1"
      :style="{ '--delay': `${index * DRAW_STAGGER_MS}ms` }"
    />
    <path
      v-for="(arc, index) in pulses"
      :key="`pulse-${arc.id}`"
      class="network-map__pulse"
      :d="arc.d"
      pathLength="1"
      :style="{
        '--delay': `${1500 + ((index * 431) % PULSE_MS)}ms`,
        '--pulse-ms': `${PULSE_MS}ms`,
      }"
    />
    <circle
      v-for="city in cities"
      :key="city.id"
      class="network-map__city"
      :cx="city.x"
      :cy="city.y"
      r="0.45"
    />
    <g v-for="hub in hubs" :key="hub.id">
      <circle class="network-map__halo" :cx="hub.x" :cy="hub.y" r="1" />
      <circle class="network-map__hub" :cx="hub.x" :cy="hub.y" r="1" />
    </g>
  </svg>
</template>

<style scoped>
.network-map {
  display: block;
  width: 100%;
  height: 100%;
}

/* Stroke widths are in map units and one unit is roughly 2.4px on the card. */
.network-map__coast {
  fill: none;
  stroke: var(--color-futuristic-green);
  stroke-opacity: 0.14;
  stroke-width: 0.2;
  stroke-linejoin: round;
}

.network-map__arc {
  fill: none;
  stroke: var(--color-sand);
  stroke-opacity: 0.3;
  stroke-width: 0.22;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
}

.network-map__pulse {
  fill: none;
  stroke: var(--color-sunrise);
  stroke-width: 0.45;
  stroke-linecap: round;
  stroke-dasharray: 0.04 0.96;
  opacity: 0;
}

.network-map__city {
  fill: var(--color-sand);
  fill-opacity: 0.75;
}

.network-map__hub {
  fill: var(--color-sunrise);
}

.network-map__halo {
  fill: var(--color-sunrise);
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
}

.network-map--drawn .network-map__arc {
  animation: arc-draw 1.2s ease-out var(--delay) forwards;
}

.network-map--drawn .network-map__pulse {
  animation: pulse-travel var(--pulse-ms) linear var(--delay) infinite;
}

.network-map--drawn .network-map__halo {
  animation: halo 2.4s ease-out infinite;
}

/* Paused by the visitor, or spared while scrolled away. The draw-in is over in seconds, so it
   always finishes. */
.network-map--still :is(.network-map__pulse, .network-map__halo) {
  animation-play-state: paused;
}

@keyframes arc-draw {
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes pulse-travel {
  0% {
    stroke-dashoffset: 0.04;
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    stroke-dashoffset: -0.96;
    opacity: 0;
  }
}

@keyframes halo {
  0% {
    opacity: 0.6;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(3.5);
  }
}

@media (prefers-reduced-motion: reduce) {
  .network-map__arc {
    stroke-dashoffset: 0;
  }

  .network-map--drawn :is(.network-map__arc, .network-map__pulse, .network-map__halo) {
    animation: none;
  }
}
</style>
