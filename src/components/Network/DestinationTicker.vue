<script setup lang="ts">
import { computed } from 'vue'
import type { NetworkDestination } from '@/types/network'
import TickerDestination from '@/components/Network/TickerDestination.vue'

const props = defineProps<{ destinations: NetworkDestination[]; paused: boolean }>()

// Slow enough to read a city as it passes, at much the same pace whatever the network size.
const SECONDS_PER_DESTINATION = 2.5

const duration = computed(() => `${props.destinations.length * SECONDS_PER_DESTINATION}s`)
</script>

<template>
  <div
    class="ticker"
    :class="{ 'ticker--paused': paused }"
    :style="{ '--ticker-duration': duration }"
  >
    <div class="ticker__track">
      <ul class="ticker__list" aria-label="Destinations">
        <TickerDestination
          v-for="destination in destinations"
          :key="destination.id"
          :destination="destination"
        />
      </ul>
      <!-- The second copy closes the loop seamlessly; screen readers only get the first. -->
      <ul class="ticker__list ticker__list--repeat" aria-hidden="true">
        <TickerDestination
          v-for="destination in destinations"
          :key="destination.id"
          :destination="destination"
        />
      </ul>
    </div>
  </div>
</template>

<style scoped>
.ticker {
  --ticker-gap: 1.75rem;
  --ticker-fade: 2.5rem;

  overflow: hidden;
  mask-image: linear-gradient(
    to right,
    transparent,
    black var(--ticker-fade),
    black calc(100% - var(--ticker-fade)),
    transparent
  );
}

.ticker__track {
  display: flex;
  width: max-content;
  animation: ticker-scroll var(--ticker-duration) linear infinite;
}

/* Hover holds a city in place long enough to read it. */
.ticker--paused .ticker__track,
.ticker:hover .ticker__track {
  animation-play-state: paused;
}

.ticker__list {
  display: flex;
  gap: var(--ticker-gap);
  margin: 0;
  /* Matches the gap, so the join between the two copies is invisible. */
  padding: 0 var(--ticker-gap) 0 0;
  list-style: none;
}

/* Two identical copies, so shifting by half the track lands exactly where it started. */
@keyframes ticker-scroll {
  to {
    transform: translateX(-50%);
  }
}

/* No motion: one still row that can be scrolled by hand. */
@media (prefers-reduced-motion: reduce) {
  .ticker {
    overflow-x: auto;
    scrollbar-width: none;
  }

  .ticker__track {
    animation: none;
  }

  .ticker__list--repeat {
    display: none;
  }
}
</style>
