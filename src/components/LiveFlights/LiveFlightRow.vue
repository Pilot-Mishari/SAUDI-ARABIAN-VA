<script setup lang="ts">
import type { LiveFlight } from '@/types/liveFlights'
import FlightAircraft from '@/components/LiveFlights/FlightAircraft.vue'
import FlightProgressBar from '@/components/LiveFlights/FlightProgressBar.vue'
import FlightRemaining from '@/components/LiveFlights/FlightRemaining.vue'
import FlightRoute from '@/components/LiveFlights/FlightRoute.vue'
import UnknownValue from '@/components/Shared/UnknownValue.vue'

defineProps<{ flight: LiveFlight }>()
</script>

<template>
  <div class="live-flight">
    <div class="live-flight__top">
      <p class="live-flight__header">
        <span class="live-flight__callsign">{{ flight.callsign }}</span>
        <FlightAircraft :aircraft="flight.aircraft" />
      </p>
      <FlightRoute :departure="flight.departure" :arrival="flight.arrival" />
    </div>
    <FlightProgressBar :percent="flight.progressPercent" :label="`${flight.callsign} progress`" />
    <dl class="live-flight__details">
      <div class="live-flight__detail">
        <dt>To go</dt>
        <dd>
          <FlightRemaining
            :distance="flight.distanceRemainingLabel"
            :time="flight.timeRemainingLabel"
          />
        </dd>
      </div>
      <div class="live-flight__detail">
        <dt><abbr title="Estimated time of arrival">ETA</abbr></dt>
        <dd>
          <time v-if="flight.estimatedArrival" :datetime="flight.estimatedArrival.datetime">
            {{ flight.estimatedArrival.label }}
          </time>
          <UnknownValue v-else />
        </dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
/* Positioned so visually hidden labels stay inside the row; the zero minimum stops long
   content from widening the row past the card. */
.live-flight {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.6rem;
  padding-block: 0.75rem;
}

/* Callsign line on top, route right-aligned beneath it at full width so long names can scroll. */
.live-flight__top {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.3rem;
}

.live-flight__header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.6rem;
  margin: 0;
}

.live-flight__callsign {
  font-weight: 700;
  letter-spacing: 0.04em;
}

.live-flight__details {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  margin: 0;
  font-size: 0.875rem;
}

.live-flight__detail {
  display: flex;
  gap: 0.4rem;
}

.live-flight__detail dt {
  color: var(--color-text-muted);
}

.live-flight__detail dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
}

.live-flight__detail abbr {
  text-decoration: none;
}
</style>
