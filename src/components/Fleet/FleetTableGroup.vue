<script setup lang="ts">
import type { FleetGroup } from '@/types/fleet'
import FleetTableRow from '@/components/Fleet/FleetTableRow.vue'
import EyebrowLabel from '@/components/Shared/EyebrowLabel.vue'

defineProps<{ group: FleetGroup }>()
</script>

<template>
  <tbody class="fleet-table-group">
    <tr>
      <EyebrowLabel
        as="th"
        scope="rowgroup"
        colspan="2"
        tone="green"
        caps
        class="fleet-table-group__label"
      >
        {{ group.label }}
      </EyebrowLabel>
    </tr>
    <FleetTableRow v-for="aircraft in group.aircraft" :key="aircraft.name" :aircraft="aircraft" />
  </tbody>
</template>

<style scoped>
.fleet-table-group__label {
  padding: 1.75rem 0 0.5rem;
  text-align: start;
}

.fleet-table-group:first-of-type .fleet-table-group__label {
  padding-top: 1rem;
}
</style>
