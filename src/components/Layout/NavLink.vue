<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { useSectionReclick } from '@/composables/useSectionReclick'

defineProps<{ to: RouteLocationRaw }>()

const onReclick = useSectionReclick()
</script>

<template>
  <RouterLink :to="to" class="nav-link" @click="onReclick(to)"><slot /></RouterLink>
</template>

<style scoped>
.nav-link {
  display: inline-block;
  padding: 0.35rem 0.75rem;
  border-radius: 0.25rem;
  color: var(--color-text);
  text-decoration: none;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

/* 65% keeps Medjool text above WCAG AA contrast on the blended box. */
.nav-link:hover,
.nav-link:focus-visible {
  background: color-mix(in srgb, var(--color-text) 65%, transparent);
  color: var(--color-medjool);
}

@media (prefers-reduced-motion: reduce) {
  .nav-link {
    transition: none;
  }
}
</style>
