<script setup lang="ts">
import { computed, ref, toRef } from 'vue'
import type { EventsState, TimeZoneMode } from '@/types/events'
import EventDateTile from '@/components/Events/EventDateTile.vue'
import TimeZoneToggle from '@/components/Events/TimeZoneToggle.vue'
import FeatureCard from '@/components/Shared/FeatureCard.vue'
import StatusMessage from '@/components/Shared/StatusMessage.vue'
import { useEventSchedule } from '@/composables/useEventSchedule'

const props = defineProps<{ state: EventsState; slug: string }>()

// Local by default to match the About card and the Events page.
const mode = ref<TimeZoneMode>('local')
const events = useEventSchedule(toRef(props, 'state'), mode)
const event = computed(() => events.value.find((item) => item.slug === props.slug))
</script>

<template>
  <div class="event-detail">
    <RouterLink :to="{ name: 'events' }" class="event-detail__back">
      <span aria-hidden="true">←</span> All events
    </RouterLink>
    <FeatureCard
      as="article"
      :title="event?.name ?? 'Events'"
      heading-id="event-detail-heading"
      :level="1"
    >
      <StatusMessage v-if="state.status === 'loading'" message="Loading the event…" centred />
      <StatusMessage
        v-else-if="state.status === 'error'"
        message="Events are unavailable right now."
        centred
      />
      <StatusMessage
        v-else-if="!event"
        message="This event is no longer on the calendar."
        centred
      />
      <template v-else>
        <div class="event-detail__when">
          <EventDateTile :date="event.date" :datetime="event.start" />
          <div class="event-detail__times">
            <p class="event-detail__time">{{ event.time }}</p>
            <p v-if="event.finished" class="event-detail__finished">This event has finished.</p>
          </div>
          <TimeZoneToggle :mode="mode" @change="mode = $event" />
        </div>
        <p v-if="event.description" class="event-detail__description">
          {{ event.description }}
        </p>
      </template>
    </FeatureCard>
  </div>
</template>

<style scoped>
/* Narrower than the crew roster so a long briefing keeps a readable line length. */
.event-detail {
  max-width: 48rem;
  margin: 3rem auto;
}

/* Sand rather than Momentum Green as the page behind it reaches full Royal Green. */
.event-detail__back {
  display: inline-block;
  margin-bottom: 1rem;
  color: var(--color-text);
  font-weight: 600;
  text-decoration: none;
}

.event-detail__back:hover {
  text-decoration: underline;
}

.event-detail__back:focus-visible {
  border-radius: 0.2rem;
  outline: 2px solid var(--color-text);
  outline-offset: 2px;
}

/* The toggle wraps under the time on the narrowest phones rather than squeezing it. */
.event-detail__when {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  margin-bottom: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--color-line);
}

.event-detail__times {
  display: grid;
  flex: 1 1 auto;
  gap: 0.25rem;
}

.event-detail__time {
  margin: 0;
  color: var(--color-momentum-green);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.event-detail__finished {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

/* Keeps the line breaks staff wrote in vAMSYS. */
.event-detail__description {
  margin: 0;
  color: var(--color-text);
  line-height: 1.6;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
</style>
