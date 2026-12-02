<script setup lang="ts">
import { computed } from 'vue'
import type { FleetGroup } from '@/types/fleet'

const props = defineProps<{ groups: FleetGroup[] }>()

// One card per aircraft type in one row; the role stays with the type it came from.
const cards = computed(() =>
  props.groups.flatMap((group) =>
    group.aircraft.map((aircraft) => ({
      key: `${group.role}-${aircraft.name}`,
      name: aircraft.name,
      count: aircraft.count,
      role: group.label,
    })),
  ),
)
</script>

<template>
  <ul class="fleet-cards" aria-label="Aircraft in service">
    <li v-for="card in cards" :key="card.key" class="fleet-card-item">
      <p class="fleet-card-item__role">{{ card.role }}</p>
      <p class="fleet-card-item__name">{{ card.name }}</p>
      <p class="fleet-card-item__count">
        <span class="fleet-card-item__number">{{ card.count }}</span>
        <span class="fleet-card-item__caption">in service</span>
      </p>
    </li>
  </ul>
</template>

<style scoped>
/* A single row of fixed-minimum cards; when they do not fit the row scrolls instead of shrinking. */
.fleet-cards {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(7rem, 1fr);
  gap: 0.5rem;
  align-items: stretch;
  margin: 0;
  padding: 0 0 0.5rem;
  overflow-x: auto;
  overscroll-behavior-inline: contain;
  list-style: none;
  scrollbar-width: thin;
}

/* Equal heights come from the grid row; the count sits on the baseline at the bottom. */
.fleet-card-item {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-width: 0;
  padding: 0.9rem 0.85rem;
  border: 1px solid color-mix(in srgb, var(--color-futuristic-green) 22%, transparent);
  border-radius: 0.625rem;
  background: color-mix(in srgb, var(--color-emerald) 62%, transparent);
}

.fleet-card-item__role {
  margin: 0 0 0.5rem;
  color: var(--color-momentum-green);
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.fleet-card-item__name {
  margin: 0;
  color: var(--color-text);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.35;
  hyphens: auto;
  overflow-wrap: break-word;
}

.fleet-card-item__count {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  margin: auto 0 0;
  padding-top: 1rem;
}

.fleet-card-item__number {
  color: var(--color-sand);
  font-size: 1.5rem;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  line-height: 1;
}

.fleet-card-item__caption {
  color: var(--color-text-muted);
  font-size: 0.75rem;
}
</style>
