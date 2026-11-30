<script setup lang="ts">
import type { TimeZoneMode } from '@/types/events'

defineProps<{ mode: TimeZoneMode }>()

const emit = defineEmits<{ change: [mode: TimeZoneMode] }>()

const options: { value: TimeZoneMode; label: string }[] = [
  { value: 'local', label: 'Local' },
  { value: 'zulu', label: 'Zulu' },
]
</script>

<template>
  <div class="time-zone-toggle" role="group" aria-label="Show event times in">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="time-zone-toggle__option"
      :aria-pressed="mode === option.value"
      @click="emit('change', option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.time-zone-toggle {
  display: inline-flex;
  flex: none;
  padding: 0.2rem;
  border: 1px solid var(--color-line);
  border-radius: 999px;
}

.time-zone-toggle__option {
  padding: 0.3rem 0.85rem;
  border: 0;
  border-radius: 999px;
  background: none;
  color: var(--color-text-muted);
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.time-zone-toggle__option:hover {
  color: var(--color-text);
}

/* Emerald on Momentum Green, so the chosen zone stands out well above AA. */
.time-zone-toggle__option[aria-pressed='true'] {
  background: var(--color-momentum-green);
  color: var(--color-emerald);
}

.time-zone-toggle__option:focus-visible {
  outline: 2px solid var(--color-text);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .time-zone-toggle__option {
    transition: none;
  }
}
</style>
