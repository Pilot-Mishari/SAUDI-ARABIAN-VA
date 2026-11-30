<script setup lang="ts">
import type { FleetGroup } from '@/types/fleet'
import FleetTableGroup from '@/components/Fleet/FleetTableGroup.vue'
import EyebrowLabel from '@/components/Shared/EyebrowLabel.vue'

defineProps<{ groups: FleetGroup[]; labelledBy: string }>()
</script>

<template>
  <table class="fleet-table" :aria-labelledby="labelledBy">
    <thead>
      <tr>
        <EyebrowLabel as="th" scope="col" caps class="fleet-table__heading">Aircraft</EyebrowLabel>
        <EyebrowLabel
          as="th"
          scope="col"
          caps
          class="fleet-table__heading fleet-table__heading--count"
        >
          In service
        </EyebrowLabel>
      </tr>
    </thead>
    <FleetTableGroup v-for="group in groups" :key="group.role" :group="group" />
  </table>
</template>

<style scoped>
.fleet-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 1.0625rem;
}

.fleet-table__heading {
  padding: 0 0 0.75rem;
  text-align: start;
}

.fleet-table__heading--count {
  /* Keeps the label on one line so it never squeezes the aircraft names on phones. */
  padding-inline-start: 1.5rem;
  text-align: end;
  white-space: nowrap;
}
</style>
