<script setup lang="ts">
import type { EventCard } from '@/types/events'
import EventDateTile from '@/components/Events/EventDateTile.vue'
import EventDescription from '@/components/Events/EventDescription.vue'

defineProps<{ event: EventCard }>()
</script>

<template>
  <li class="event-row">
    <EventDateTile class="event-row__date" :date="event.date" :datetime="event.start" />
    <div class="event-row__heading">
      <h4 class="event-row__name">{{ event.name }}</h4>
      <p class="event-row__time">{{ event.time }}</p>
    </div>
    <EventDescription
      v-if="event.description"
      class="event-row__description"
      :text="event.description"
      :name="event.name"
      :to="{ name: 'event', params: { slug: event.slug } }"
    />
  </li>
</template>

<style scoped>
/* Date tile on the left, title and time beside it. Sized as a container so the description can
   follow the card's own width, which the list sets, rather than the screen's. */
.event-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 0.6rem 1rem;
  padding: 0.875rem;
  border: 1px solid var(--color-line);
  border-radius: 0.75rem;
  background: color-mix(in srgb, var(--color-emerald) 70%, transparent);
  container-type: inline-size;
}

.event-row__heading {
  display: grid;
  gap: 0.3rem;
  min-width: 0;
}

.event-row__name {
  margin: 0;
  color: var(--color-text);
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.event-row__time {
  margin: 0;
  color: var(--color-momentum-green);
  font-size: 0.875rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

/* On a narrow card the one line runs under the tile too, or it would show only a word or two. */
.event-row__description {
  grid-column: 1 / -1;
}

@container (min-width: 32rem) {
  .event-row__date {
    grid-row: span 2;
  }

  .event-row__description {
    grid-column: 2;
  }
}
</style>
