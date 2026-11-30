<script setup lang="ts">
import UnknownValue from '@/components/Shared/UnknownValue.vue'
import VisuallyHidden from '@/components/Shared/VisuallyHidden.vue'

defineProps<{ distance: string | null; time: string | null }>()
</script>

<template>
  <!-- Both values stay in the markup, so screen readers hear them together; only the eye sees them take turns. -->
  <span v-if="distance && time" class="flight-remaining">
    <span class="flight-remaining__value">{{ distance }}</span>
    <VisuallyHidden>, </VisuallyHidden>
    <span class="flight-remaining__separator" aria-hidden="true">·</span>
    <span class="flight-remaining__value flight-remaining__value--second">{{ time }}</span>
  </span>
  <template v-else-if="distance || time">{{ distance ?? time }}</template>
  <UnknownValue v-else />
</template>

<style scoped>
/* Both values share one grid cell, so the row never shifts as they swap. */
.flight-remaining {
  display: inline-grid;
}

.flight-remaining__value {
  grid-area: 1 / 1;
  animation: flight-remaining-swap 8s ease-in-out infinite;
}

/* Half a cycle behind, so it rolls in as the first value rolls out. */
.flight-remaining__value--second {
  animation-delay: -4s;
}

.flight-remaining:hover .flight-remaining__value {
  animation-play-state: paused;
}

.flight-remaining__separator {
  display: none;
}

@keyframes flight-remaining-swap {
  0% {
    opacity: 0;
    transform: translateY(0.5em);
  }
  5%,
  45% {
    opacity: 1;
    transform: none;
  }
  50%,
  100% {
    opacity: 0;
    transform: translateY(-0.5em);
  }
}

/* No motion: show both values side by side instead of taking turns. */
@media (prefers-reduced-motion: reduce) {
  .flight-remaining {
    display: inline-flex;
    gap: 0.4rem;
  }

  .flight-remaining__value {
    animation: none;
  }

  .flight-remaining__separator {
    display: inline;
  }
}
</style>
