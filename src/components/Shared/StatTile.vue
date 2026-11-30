<script setup lang="ts">
import UnknownValue from '@/components/Shared/UnknownValue.vue'

defineProps<{ label: string; value: string | null; lead?: boolean }>()
</script>

<template>
  <div class="stat-tile" :class="{ 'stat-tile--lead': lead }">
    <dt class="stat-tile__label">{{ label }}</dt>
    <dd class="stat-tile__value">
      <template v-if="value !== null">{{ value }}</template>
      <UnknownValue v-else />
    </dd>
  </div>
</template>

<style scoped>
/* Positioned so the visually hidden fallback stays inside the tile. */
.stat-tile {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.stat-tile__label {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  letter-spacing: 0.02em;
}

/* Side panels set their own size through the custom property; the network card keeps the default. */
.stat-tile__value {
  margin: 0;
  color: var(--color-sand);
  font-size: var(--stat-tile-value-size, clamp(1.75rem, 1.35rem + 1.6vw, 2.75rem));
  font-weight: 300;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.stat-tile--lead .stat-tile__value {
  color: var(--color-accent);
}
</style>
