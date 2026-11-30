<script setup lang="ts">
import type { LiveFlightAircraft } from '@/types/liveFlights'
import VisuallyHidden from '@/components/Shared/VisuallyHidden.vue'

defineProps<{ aircraft: LiveFlightAircraft }>()
</script>

<template>
  <span v-if="aircraft.name || aircraft.registration" class="flight-aircraft">
    <span v-if="aircraft.name">{{ aircraft.name }}</span>
    <span v-if="aircraft.name && aircraft.registration" aria-hidden="true">|</span>
    <span v-if="aircraft.registration">
      <VisuallyHidden>registration </VisuallyHidden>{{ aircraft.registration }}
    </span>
  </span>
</template>

<style scoped>
.flight-aircraft {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4rem;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}
</style>
