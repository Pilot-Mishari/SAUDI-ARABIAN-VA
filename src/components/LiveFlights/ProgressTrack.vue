<script setup lang="ts">
import PlaneIcon from '@/components/LiveFlights/PlaneIcon.vue'

defineProps<{ percent: number | null }>()
</script>

<template>
  <!-- Visual only; FlightProgressBar adds the progress semantics where the figure is real. -->
  <div class="progress-track">
    <div v-if="percent !== null" class="progress-track__fill" :style="{ width: `${percent}%` }">
      <PlaneIcon class="progress-track__plane" />
    </div>
  </div>
</template>

<style scoped>
/* Margins leave room for the plane, which stands well clear of the thin track. */
.progress-track {
  --plane-size: 1.75rem;
  --dash: 0.5rem;
  --dash-gap: 0.375rem;

  height: 0.375rem;
  margin-block: 0.75rem;
  border-radius: 999px;
  /* The distance still to fly reads as a dashed route on a chart; the solid fill covers it as the
     flight progresses. */
  background: repeating-linear-gradient(
      to right,
      color-mix(in srgb, var(--color-sand) 45%, transparent) 0 var(--dash),
      transparent var(--dash) calc(var(--dash) + var(--dash-gap))
    )
    left center / 100% 2px no-repeat;
}

.progress-track__fill {
  position: relative;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(to right, var(--color-royal-green), var(--color-palm-green));
  transition: width 0.6s ease;
}

/* Centred on the progress point so the bar stays honest at any size; it overhangs the ends into the card padding. */
.progress-track__plane {
  position: absolute;
  top: 50%;
  right: 0;
  width: var(--plane-size);
  height: var(--plane-size);
  color: var(--color-text);
  filter: drop-shadow(0 0 0.2rem var(--color-emerald));
  transform: translate(50%, -50%);
}

@media (prefers-reduced-motion: reduce) {
  .progress-track__fill {
    transition: none;
  }
}
</style>
