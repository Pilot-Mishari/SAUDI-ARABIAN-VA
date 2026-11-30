<script setup lang="ts">
import { ref } from 'vue'
import { useReveal } from '@/composables/useReveal'

const root = ref<HTMLElement | null>(null)
const revealed = useReveal(root)
</script>

<template>
  <div ref="root" class="reveal" :class="{ 'reveal--pending': !revealed }">
    <slot />
  </div>
</template>

<style scoped>
.reveal {
  transition:
    opacity 0.7s ease,
    transform 0.7s ease;
}

/* Opacity and offset only, never visibility or display, so the content stays in the DOM and in
   reach of screen readers before it is revealed. */
.reveal--pending {
  opacity: 0;
  transform: translateY(1rem);
}

/* Also covers the moment before the script runs, so nothing waits on JavaScript to appear. */
@media (prefers-reduced-motion: reduce) {
  .reveal,
  .reveal--pending {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
