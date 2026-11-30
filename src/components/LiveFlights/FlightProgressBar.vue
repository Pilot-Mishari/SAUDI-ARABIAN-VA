<script setup lang="ts">
import ProgressTrack from '@/components/LiveFlights/ProgressTrack.vue'

defineProps<{ percent: number | null; label: string }>()
</script>

<template>
  <div
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="percent ?? undefined"
    :aria-valuetext="percent === null ? 'Not known' : `${percent}% flown`"
  >
    <ProgressTrack :percent="percent" />
  </div>
</template>
