<script setup lang="ts">
import { computed, ref, toRef } from 'vue'
import type { EventsState, TimeZoneMode } from '@/types/events'
import EventRow from '@/components/Events/EventRow.vue'
import TimeZoneToggle from '@/components/Events/TimeZoneToggle.vue'
import StatusMessage from '@/components/Shared/StatusMessage.vue'
import SurfaceCard from '@/components/Shared/SurfaceCard.vue'
import { useEventSchedule } from '@/composables/useEventSchedule'

// The About panel has room for the next five and the Events page lists the rest.
const MAX_EVENTS = 5

const props = defineProps<{ state: EventsState }>()

// Local by default so visitors read times on their own clock; pilots can switch to the Zulu they
// brief in. Not remembered, as the site stores nothing in the browser.
const mode = ref<TimeZoneMode>('local')
const schedule = useEventSchedule(toRef(props, 'state'), mode)
const events = computed(() =>
  schedule.value.filter((event) => !event.finished).slice(0, MAX_EVENTS),
)
</script>

<template>
  <SurfaceCard variant="panel" class="events-card" aria-labelledby="events-heading">
    <div class="events-card__header">
      <div>
        <h3 id="events-heading" class="events-card__title">Upcoming Events</h3>
        <p class="events-card__tagline">Join Us!</p>
      </div>
      <TimeZoneToggle v-if="events.length > 0" :mode="mode" @change="mode = $event" />
    </div>
    <StatusMessage v-if="state.status === 'loading'" message="Loading events…" />
    <StatusMessage
      v-else-if="state.status === 'error'"
      message="Events are unavailable right now."
    />
    <StatusMessage
      v-else-if="events.length === 0"
      message="Nothing on the calendar yet. Check back soon!"
    />
    <ul v-else class="events-card__list" aria-labelledby="events-heading">
      <EventRow v-for="event in events" :key="event.slug" :event="event" />
    </ul>
  </SurfaceCard>
</template>

<style scoped>
/* The card spans the whole About row, matching the live flights board above it. */
.events-card {
  box-sizing: border-box;
  width: 100%;
}

/* The toggle wraps under the title on the narrowest phones rather than squeezing it. */
.events-card__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  margin-bottom: 1.25rem;
}

.events-card__title {
  margin: 0;
  color: var(--color-sand);
  font-size: 1.25rem;
  font-weight: 600;
}

.events-card__tagline {
  margin: 0.15rem 0 0;
  color: var(--color-momentum-green);
  font-size: 0.9375rem;
  font-weight: 500;
}

/* Cards go side by side once each has room for a date and title and a line of description. */
.events-card__list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
  gap: 0.875rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
