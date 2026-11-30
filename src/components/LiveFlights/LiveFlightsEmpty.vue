<script setup lang="ts">
import ProgressTrack from '@/components/LiveFlights/ProgressTrack.vue'
import StatusMessage from '@/components/Shared/StatusMessage.vue'
</script>

<template>
  <div class="live-flights-empty">
    <StatusMessage message="No one’s in the sky yet!" />
    <!-- Decorative: a plane waiting at the start of an empty track. -->
    <ProgressTrack :percent="0" aria-hidden="true" />
  </div>
</template>

<style scoped>
.live-flights-empty {
  display: grid;
  gap: 0.25rem;
}
</style>
