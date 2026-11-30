<script setup lang="ts">
import { computed } from 'vue'
import type { EventCard } from '@/types/events'
import EventDescription from '@/components/Events/EventDescription.vue'
import EyebrowLabel from '@/components/Shared/EyebrowLabel.vue'

const props = defineProps<{ event: EventCard }>()

const page = computed(() => ({ name: 'event', params: { slug: props.event.slug } }))
</script>

<template>
  <li class="event-list-item">
    <EyebrowLabel as="time" :datetime="event.start" class="event-list-item__date">
      {{ event.fullDate }}
    </EyebrowLabel>
    <h3 class="event-list-item__name">
      <RouterLink :to="page" class="event-list-item__link">{{ event.name }}</RouterLink>
    </h3>
    <p class="event-list-item__time">{{ event.time }}</p>
    <EventDescription
      v-if="event.summary"
      class="event-list-item__description"
      :text="event.summary"
      :name="event.name"
      :to="page"
      :lines="3"
    />
  </li>
</template>

<style scoped>
.event-list-item {
  display: grid;
  gap: 0.35rem;
  padding-block: 1.25rem;
  border-top: 1px solid var(--color-line);
}

.event-list-item__name {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.event-list-item__link {
  color: var(--color-text);
  text-decoration: none;
}

.event-list-item__link:hover {
  text-decoration: underline;
}

.event-list-item__link:focus-visible {
  border-radius: 0.2rem;
  outline: 2px solid var(--color-text);
  outline-offset: 2px;
}

/* Futuristic rather than Momentum Green as no card sits between it and the Royal Green page. */
.event-list-item__time {
  margin: 0;
  color: var(--color-futuristic-green);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.event-list-item__description {
  margin-top: 0.4rem;
}
</style>
