<script setup lang="ts">
import type { RecentFlightsState } from '@/types/recentFlights'
import RecentFlightRow from '@/components/LiveFlights/RecentFlightRow.vue'
import EyebrowLabel from '@/components/Shared/EyebrowLabel.vue'
import StatusMessage from '@/components/Shared/StatusMessage.vue'

defineProps<{ state: RecentFlightsState }>()
</script>

<template>
  <section class="recent-flights" aria-labelledby="recent-flights-heading">
    <div class="recent-flights__header">
      <EyebrowLabel as="h4" id="recent-flights-heading" class="recent-flights__title">
        Recent Activity
      </EyebrowLabel>
      <!-- Each row says UTC to screen readers already. -->
      <p class="recent-flights__zone" aria-hidden="true">Times in UTC</p>
    </div>
    <StatusMessage v-if="state.status === 'loading'" message="Loading recent flights…" />
    <StatusMessage
      v-else-if="state.status === 'error'"
      message="Recent flights are unavailable right now"
    />
    <StatusMessage v-else-if="state.flights.length === 0" message="No flights have landed yet" />
    <ol v-else class="recent-flights__list" aria-labelledby="recent-flights-heading">
      <RecentFlightRow v-for="flight in state.flights" :key="flight.id" :flight="flight" />
    </ol>
  </section>
</template>

<style scoped>
/* The rows switch layout on the card's width rather than the screen's. */
.recent-flights {
  display: flex;
  flex-direction: column;
  container-type: inline-size;
}

.recent-flights__header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  margin-bottom: 0.25rem;
}

.recent-flights__title {
  margin: 0;
}

.recent-flights__zone {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.75rem;
}

/* Beside the network card the list never scrolls since rows that do not fit wrap into a clipped
   second column. */
.recent-flights__list {
  display: flex;
  flex: 1 1 auto;
  flex-flow: column wrap;
  align-content: flex-start;
  min-height: 0;
  margin: 0;
  padding: 0;
  overflow: hidden;
  list-style: none;
}

/* Full width so a row that wraps lands wholly outside the clip. */
.recent-flights__list > * {
  width: 100%;
}
</style>
