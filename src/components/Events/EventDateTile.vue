<script setup lang="ts">
import type { EventDate } from '@/types/events'

defineProps<{ date: EventDate; datetime: string }>()
</script>

<template>
  <time class="event-date-tile" :datetime="datetime">
    <span class="event-date-tile__weekday">{{ date.weekday }}</span>
    <span class="event-date-tile__day">{{ date.day }}</span>
    <span class="event-date-tile__month">{{ date.month }}</span>
  </time>
</template>

<style scoped>
/* Sand on Royal Green passes AA at every size used here. */
.event-date-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 3.75rem;
  padding: 0.5rem 0.25rem;
  border-radius: 0.5rem;
  background: var(--color-royal-green);
  color: var(--color-sand);
  line-height: 1.1;
  text-align: center;
}

.event-date-tile__weekday,
.event-date-tile__month {
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.event-date-tile__day {
  font-size: 1.5rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
</style>
