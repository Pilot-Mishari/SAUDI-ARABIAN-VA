<script setup lang="ts">
import { computed, ref, toRef } from 'vue'
import type { EventsState, TimeZoneMode } from '@/types/events'
import EventListSection from '@/components/Events/EventListSection.vue'
import TimeZoneToggle from '@/components/Events/TimeZoneToggle.vue'
import StatusMessage from '@/components/Shared/StatusMessage.vue'
import { useEventSchedule } from '@/composables/useEventSchedule'

const props = defineProps<{ state: EventsState }>()

// Local by default as on the card and never remembered since the site stores nothing in the browser.
const mode = ref<TimeZoneMode>('local')
const events = useEventSchedule(toRef(props, 'state'), mode)
const upcoming = computed(() => events.value.filter((event) => !event.finished))
const past = computed(() => events.value.filter((event) => event.finished))
</script>

<template>
  <article class="event-list" aria-labelledby="event-list-heading">
    <header class="event-list__header">
      <h1 id="event-list-heading" class="event-list__title">Events</h1>
      <TimeZoneToggle
        v-if="state.status === 'ready' && events.length > 0"
        class="event-list__zone"
        :mode="mode"
        @change="mode = $event"
      />
    </header>
    <StatusMessage v-if="state.status === 'loading'" message="Loading events…" />
    <StatusMessage
      v-else-if="state.status === 'error'"
      message="Events are unavailable right now."
    />
    <template v-else>
      <EventListSection id="event-list-upcoming" label="Upcoming" :events="upcoming">
        <StatusMessage message="Nothing on the calendar yet. Check back soon!" />
      </EventListSection>
      <EventListSection
        v-if="past.length > 0"
        id="event-list-past"
        label="Past events"
        :events="past"
      />
    </template>
  </article>
</template>

<style scoped>
/* The bare page reaches Royal Green so muted text needs 85% Sand to pass AA. */
.event-list {
  --color-text-muted: color-mix(in srgb, var(--color-text) 85%, transparent);
  max-width: 45rem;
  margin: 3rem auto;
}

/* The toggle drops below the title only on the narrowest phones and stays on the right. */
.event-list__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  margin-bottom: 1.5rem;
}

.event-list__title {
  margin: 0;
}

.event-list__zone {
  margin-left: auto;
}
</style>
