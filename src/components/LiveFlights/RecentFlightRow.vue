<script setup lang="ts">
import type { RecentFlight } from '@/types/recentFlights'
import RoutePair from '@/components/LiveFlights/RoutePair.vue'
import UnknownValue from '@/components/Shared/UnknownValue.vue'
import VisuallyHidden from '@/components/Shared/VisuallyHidden.vue'

defineProps<{ flight: RecentFlight }>()
</script>

<template>
  <!-- With no public name the callsign stands in so it is not repeated beneath. -->
  <li class="recent-flight">
    <p class="recent-flight__cell">
      <span class="recent-flight__name">{{ flight.pilot.name ?? flight.pilot.callsign }}</span>
      <span v-if="flight.pilot.name" class="recent-flight__detail">
        {{ flight.pilot.callsign }}
      </span>
    </p>
    <p class="recent-flight__cell">
      <span class="recent-flight__callsign">
        <VisuallyHidden>Flight </VisuallyHidden>
        <template v-if="flight.callsign">{{ flight.callsign }}</template>
        <UnknownValue v-else />
      </span>
      <span v-if="flight.aircraft" class="recent-flight__detail">{{ flight.aircraft }}</span>
    </p>
    <p class="recent-flight__cell">
      <RoutePair separator="–" :from="flight.departure.icao" :to="flight.arrival.icao" />
      <RoutePair
        separator="–"
        class="recent-flight__detail"
        :from="flight.departure.city"
        :to="flight.arrival.city"
      />
    </p>
    <!-- The list heading names the zone once so each row says UTC only to screen readers. -->
    <p class="recent-flight__cell recent-flight__times">
      <span>
        <time :datetime="flight.departed.datetime">{{ flight.departed.label }}</time
        ><span aria-hidden="true">–</span><VisuallyHidden> to </VisuallyHidden
        ><time :datetime="flight.landed.datetime">{{ flight.landed.label }}</time
        ><VisuallyHidden> UTC</VisuallyHidden>
      </span>
      <span class="recent-flight__detail">{{ flight.date }}</span>
    </p>
  </li>
</template>

<style scoped>
/* Two by two with a tight gap so a pair of airport codes fits one line on most phones. */
.recent-flight {
  /* Keeps the hidden labels inside the row. */
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem 0.75rem;
  box-sizing: border-box;
  padding-block: 0.35rem;
  border-top: 1px solid var(--color-line);
  /* Matches the route line on the live flight above. */
  font-size: 0.9375rem;
  line-height: 1.25;
}

.recent-flight__cell {
  display: grid;
  align-content: start;
  margin: 0;
  overflow-wrap: anywhere;
}

.recent-flight__name {
  font-weight: 600;
}

.recent-flight__callsign {
  font-weight: 700;
  letter-spacing: 0.04em;
}

.recent-flight__times {
  font-variant-numeric: tabular-nums;
}

.recent-flight__detail {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}

/* One line of four columns once the card is wide enough to keep each cell readable. */
@container (min-width: 36rem) {
  .recent-flight {
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1.2fr) minmax(0, 1.1fr) minmax(0, 0.9fr);
  }

  /* Every row keeps to two lines so five fit beside the network card. */
  .recent-flight__cell > * {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
