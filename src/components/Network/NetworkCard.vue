<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import type { NetworkStat, NetworkState } from '@/types/network'
import DestinationTicker from '@/components/Network/DestinationTicker.vue'
import MotionToggle from '@/components/Network/MotionToggle.vue'
import NetworkStats from '@/components/Network/NetworkStats.vue'
import StatusMessage from '@/components/Shared/StatusMessage.vue'

defineProps<{ state: NetworkState; stats: NetworkStat[]; hubs: string }>()

// Keeps the coastline data out of the main bundle.
const NetworkMap = defineAsyncComponent(
  () => import('@/components/Network/NetworkMap.vue'),
)

// One switch for the map and the ticker, so nothing on the card keeps moving once it is pressed.
const paused = ref(false)
</script>

<template>
  <section class="network-card" aria-labelledby="network-heading">
    <div class="network-card__map">
      <NetworkMap v-if="state.status === 'ready'" :data="state.network.map" :paused="paused" />
    </div>
    <div class="network-card__header">
      <h3 id="network-heading" class="network-card__title">
        Network <span class="network-card__hubs">from {{ hubs }}</span>
      </h3>
      <MotionToggle v-if="state.status === 'ready'" :paused="paused" @toggle="paused = !paused" />
    </div>
    <div class="network-card__figures">
      <NetworkStats :stats="stats" />
      <!-- Holds its height while loading, so the card never jumps when the network arrives. -->
      <div class="network-card__ticker">
        <DestinationTicker
          v-if="state.status === 'ready'"
          :destinations="state.network.destinations"
          :paused="paused"
        />
        <StatusMessage
          v-else-if="state.status === 'error'"
          class="network-card__status"
          message="The route network is unavailable right now."
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Deep keeps the Sunrise codes in the ticker above AA wherever they sit. */
.network-card {
  --card-glow: color-mix(in srgb, var(--color-royal-green) 70%, var(--color-emerald));
  --card-deep: color-mix(in srgb, var(--color-emerald) 80%, var(--color-midnight-blue));

  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2rem;
  box-sizing: border-box;
  min-height: clamp(26rem, 18rem + 16vw, 32rem);
  padding: clamp(1.25rem, 1rem + 1.25vw, 2rem);
  border: 1px solid var(--color-line);
  border-radius: 1.25rem;
  overflow: hidden;
  /* Lit in Royal Green from behind the hubs, falling away to deep Emerald at the edges. Translucent
     so the About photo shows through; the blur stops city lights breaking up the map. */
  background: radial-gradient(
    ellipse 70% 80% at 62% 38%,
    color-mix(in srgb, var(--card-glow) 30%, transparent),
    color-mix(in srgb, var(--card-deep) 65%, transparent) 75%
  );
  backdrop-filter: blur(8px);
  box-shadow: 0 1.5rem 3rem color-mix(in srgb, var(--color-midnight-blue) 55%, transparent);
}

/* Square on desktop so the card stands level with the side column. */
@media (min-width: 56rem) {
  .network-card {
    min-height: 0;
    aspect-ratio: 1;
  }
}

/* The figures fill the lower half so the map keeps to the top and the hubs stay clear. */
.network-card__map {
  position: absolute;
  inset: 0 0 35%;
  z-index: -2;
}

/* Keeps the figures and title legible wherever an arc runs beneath them. */
.network-card::after {
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(
      to top,
      var(--card-deep),
      color-mix(in srgb, var(--card-deep) 80%, transparent) 30%,
      transparent 60%
    ),
    linear-gradient(
      to bottom,
      color-mix(in srgb, var(--card-deep) 70%, transparent),
      transparent 25%
    );
  pointer-events: none;
  content: '';
}

.network-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

/* A gap rather than a margin, so the hubs line starts flush when it wraps. */
.network-card__title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 0.5rem;
  margin: 0;
  color: var(--color-sand);
  font-size: 1.25rem;
  font-weight: 600;
}

/* Wraps as one phrase rather than leaving a hub stranded on the next line. */
.network-card__hubs {
  color: var(--color-text-muted);
  font-size: 0.9375rem;
  font-weight: 400;
}

/* Zero minimum, or the ticker's full-length track would widen the column past the card. */
.network-card__figures {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

.network-card__ticker {
  min-height: 1.5rem;
}

.network-card__status {
  font-size: 0.875rem;
}
</style>
