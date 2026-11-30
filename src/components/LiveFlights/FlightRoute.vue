<script setup lang="ts">
import type { LiveFlightAirport } from '@/types/liveFlights'
import RoutePair from '@/components/LiveFlights/RoutePair.vue'
import MarqueeText from '@/components/Shared/MarqueeText.vue'

defineProps<{ departure: LiveFlightAirport; arrival: LiveFlightAirport }>()
</script>

<template>
  <!-- A missing name falls back to its code; the code line is dropped when it would only repeat it. -->
  <p class="flight-route">
    <MarqueeText class="flight-route__names">
      <RoutePair
        separator="–"
        :from="departure.name ?? departure.identifier"
        :to="arrival.name ?? arrival.identifier"
      />
    </MarqueeText>
    <RoutePair
      v-if="departure.name || arrival.name"
      class="flight-route__codes"
      :from="departure.identifier"
      :to="arrival.identifier"
    />
  </p>
</template>

<style scoped>
.flight-route {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.15rem;
  margin: 0;
  text-align: end;
}

.flight-route__names {
  font-size: 0.9375rem;
  line-height: 1.35;
}

.flight-route__codes {
  color: var(--color-text-muted);
  font-size: 0.75rem;
  letter-spacing: 0.06em;
}
</style>
