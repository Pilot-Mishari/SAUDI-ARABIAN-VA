<script setup lang="ts">
// Tiles sit in the About side column and panels run its full width.
withDefaults(defineProps<{ as?: 'section' | 'aside'; variant?: 'tile' | 'panel' }>(), {
  as: 'section',
  variant: 'tile',
})
</script>

<template>
  <component :is="as" class="surface-card" :class="`surface-card--${variant}`">
    <slot />
  </component>
</template>

<style scoped>
/* Any thinner tint or lighter blur drops the muted labels below AA over the About photo. */
.surface-card {
  /* Exposed so a card with its own photo can lay the same green over it. */
  --surface-card-tint: color-mix(in srgb, var(--color-royal-green) 25%, var(--color-emerald));

  border: 1px solid var(--color-line);
  background: color-mix(in srgb, var(--surface-card-tint) 60%, transparent);
  backdrop-filter: blur(20px);
}

.surface-card--tile {
  padding: 1.25rem 1.5rem;
  border-radius: 0.75rem;
}

.surface-card--panel {
  padding: clamp(1.25rem, 1rem + 1.25vw, 2rem);
  border-radius: 1.25rem;
}
</style>
