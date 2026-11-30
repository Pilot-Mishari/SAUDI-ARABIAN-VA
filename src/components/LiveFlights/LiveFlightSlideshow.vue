<script setup lang="ts">
import { computed, toRef } from 'vue'
import type { LiveFlight } from '@/types/liveFlights'
import LiveFlightRow from '@/components/LiveFlights/LiveFlightRow.vue'
import SlideshowControls from '@/components/LiveFlights/SlideshowControls.vue'
import VisuallyHidden from '@/components/Shared/VisuallyHidden.vue'
import { useSlideshow } from '@/composables/useSlideshow'

const props = defineProps<{ flights: LiveFlight[] }>()

// Long enough to read a flight and see its airport names start to scroll.
const SLIDE_MS = 8_000

const { current, position, count, direction, playing, next, prev, toggle, hover, onFocusIn } =
  useSlideshow(toRef(props, 'flights'), SLIDE_MS)

// Announced only when stepping through by hand, never on every automatic turn.
const announcement = computed(() =>
  playing.value || count.value < 2 || !current.value
    ? ''
    : `Flight ${position.value} of ${count.value}: ${current.value.callsign}`,
)
</script>

<template>
  <section
    class="flight-slideshow"
    aria-roledescription="carousel"
    aria-label="Flights in the air"
    @mouseenter="hover(true)"
    @mouseleave="hover(false)"
    @focusin="onFocusIn"
  >
    <div class="flight-slideshow__stage">
      <Transition :name="`slide-${direction}`">
        <div
          v-if="current"
          :key="current.id"
          class="flight-slideshow__slide"
          role="group"
          aria-roledescription="slide"
          :aria-label="`${position} of ${count}`"
        >
          <LiveFlightRow :flight="current" />
        </div>
      </Transition>
    </div>
    <SlideshowControls
      v-if="count > 1"
      :position="position"
      :count="count"
      :playing="playing"
      @prev="prev"
      @next="next"
      @toggle="toggle"
    />
    <VisuallyHidden aria-live="polite">{{ announcement }}</VisuallyHidden>
  </section>
</template>

<style scoped>
/* Positioned so the visually hidden announcer stays inside the card. */
.flight-slideshow {
  position: relative;
}

/* Incoming and outgoing slides share one cell, so the card never jumps in height mid-slide. */
.flight-slideshow__stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.flight-slideshow__slide {
  grid-area: 1 / 1;
  min-width: 0;
}

.slide-next-enter-active,
.slide-next-leave-active,
.slide-prev-enter-active,
.slide-prev-leave-active {
  transition:
    opacity 0.35s ease,
    transform 0.35s ease;
}

.slide-next-enter-from,
.slide-prev-leave-to {
  opacity: 0;
  transform: translateX(1.5rem);
}

.slide-next-leave-to,
.slide-prev-enter-from {
  opacity: 0;
  transform: translateX(-1.5rem);
}

@media (prefers-reduced-motion: reduce) {
  .slide-next-enter-active,
  .slide-next-leave-active,
  .slide-prev-enter-active,
  .slide-prev-leave-active {
    transition: none;
  }
}
</style>
