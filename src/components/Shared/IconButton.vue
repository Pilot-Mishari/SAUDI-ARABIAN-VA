<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <button type="button" class="icon-button" :aria-label="label">
    <slot />
  </button>
</template>

<style scoped>
.icon-button {
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  padding: 0;
  border: 1px solid var(--color-line);
  border-radius: 50%;
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
  transition:
    color 0.15s ease,
    border-color 0.15s ease;
}

.icon-button :deep(svg) {
  width: 0.75rem;
  height: 0.75rem;
}

.icon-button:hover {
  border-color: var(--color-text-muted);
  color: var(--color-text);
}

.icon-button:focus-visible {
  outline: 2px solid var(--color-text);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .icon-button {
    transition: none;
  }
}
</style>
