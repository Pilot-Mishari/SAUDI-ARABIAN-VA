<script setup lang="ts">
import type { NetworkDestination } from '@/types/network'

defineProps<{ destination: NetworkDestination }>()
</script>

<template>
  <li class="ticker-destination">
    <span class="ticker-destination__codes">{{ destination.codes.join(' · ') }}</span>
    {{ destination.city }}
  </li>
</template>

<style scoped>
.ticker-destination {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  white-space: nowrap;
}

.ticker-destination__codes {
  margin-inline-end: 0.35rem;
  color: var(--color-accent);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}
</style>
