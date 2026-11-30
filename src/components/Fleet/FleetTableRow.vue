<script setup lang="ts">
import type { AircraftType } from '@/types/fleet'

defineProps<{ aircraft: AircraftType }>()
</script>

<template>
  <tr class="fleet-table-row">
    <th scope="row" class="fleet-table-row__name">{{ aircraft.name }}</th>
    <td class="fleet-table-row__count">{{ aircraft.count }}</td>
  </tr>
</template>

<style scoped>
.fleet-table-row > * {
  padding: 0.7rem 0;
  border-top: 1px solid var(--color-line);
}

.fleet-table-row__name {
  font-weight: 400;
  text-align: start;
}

/* Tabular figures keep the counts lined up down the column. */
.fleet-table-row__count {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  text-align: end;
}
</style>
