<script setup lang="ts">
import type { EventCard } from '@/types/events'
import EventListItem from '@/components/Events/EventListItem.vue'
import EyebrowLabel from '@/components/Shared/EyebrowLabel.vue'

defineProps<{ id: string; label: string; events: EventCard[] }>()
</script>

<template>
  <section class="event-list-section" :aria-labelledby="id">
    <EyebrowLabel as="h2" :id="id" tone="pale-green" caps class="event-list-section__label">
      {{ label }}
    </EyebrowLabel>
    <ul v-if="events.length > 0" class="event-list-section__list">
      <EventListItem v-for="event in events" :key="event.slug" :event="event" />
    </ul>
    <slot v-else />
  </section>
</template>

<style scoped>
.event-list-section + .event-list-section {
  margin-top: 1.5rem;
}

.event-list-section__label {
  margin: 0 0 0.5rem;
}

.event-list-section__list {
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
