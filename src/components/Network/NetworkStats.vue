<script setup lang="ts">
import type { NetworkStat } from '@/types/network'
import StatTile from '@/components/Shared/StatTile.vue'

defineProps<{ stats: NetworkStat[] }>()
</script>

<template>
  <dl class="network-stats">
    <StatTile
      v-for="(stat, index) in stats"
      :key="stat.id"
      :label="stat.label"
      :value="stat.value"
      :lead="index === 0"
    />
  </dl>
</template>

<style scoped>
/* Three across on a phone, so the figures take two rows and leave the map room to show. */
.network-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(5rem, 1fr));
  gap: 1.25rem 1rem;
  margin: 0;
}

@media (min-width: 56rem) {
  .network-stats {
    grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr));
    column-gap: 1.5rem;
  }
}
</style>
