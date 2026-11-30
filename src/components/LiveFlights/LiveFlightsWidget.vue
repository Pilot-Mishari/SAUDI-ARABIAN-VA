<script setup lang="ts">
import type { LiveFlightsState } from '@/types/liveFlights'
import type { RecentFlightsState } from '@/types/recentFlights'
import LiveFlightSlideshow from '@/components/LiveFlights/LiveFlightSlideshow.vue'
import LiveFlightsEmpty from '@/components/LiveFlights/LiveFlightsEmpty.vue'
import LiveIndicator from '@/components/LiveFlights/LiveIndicator.vue'
import RecentFlights from '@/components/LiveFlights/RecentFlights.vue'
import EyebrowLabel from '@/components/Shared/EyebrowLabel.vue'
import StatusMessage from '@/components/Shared/StatusMessage.vue'
import SurfaceCard from '@/components/Shared/SurfaceCard.vue'

defineProps<{ state: LiveFlightsState; recent: RecentFlightsState }>()
</script>

<template>
  <SurfaceCard as="aside" aria-labelledby="live-flights-heading" class="live-flights-widget">
    <EyebrowLabel as="h3" id="live-flights-heading" class="live-flights-widget__title">
      <LiveIndicator :active="state.status === 'ready'" />
      Live flights
    </EyebrowLabel>
    <StatusMessage v-if="state.status === 'loading'" message="Loading live flights…" />
    <StatusMessage
      v-else-if="state.status === 'error'"
      message="Live flights are unavailable right now"
    />
    <LiveFlightsEmpty v-else-if="state.flights.length === 0" />
    <LiveFlightSlideshow v-else :flights="state.flights" />
    <RecentFlights :state="recent" class="live-flights-widget__recent" />
  </SurfaceCard>
</template>

<style scoped>
/* A column so recent activity can take whatever height the About grid leaves it. */
.live-flights-widget {
  display: flex;
  flex-direction: column;
}

.live-flights-widget__title {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin: 0 0 0.75rem;
}

.live-flights-widget__recent {
  flex: 1 1 auto;
  min-height: 0;
  margin-top: 0.75rem;
}
</style>
