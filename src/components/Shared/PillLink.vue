<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

// One or the other, so a pill can never be both an in-site route and an external page.
type Props = { to: RouteLocationRaw; href?: never } | { href: string; to?: never }

defineProps<Props>()
</script>

<template>
  <a v-if="href" :href="href" target="_blank" rel="noopener noreferrer" class="pill-link">
    <slot />
  </a>
  <RouterLink v-else-if="to" :to="to" class="pill-link"><slot /></RouterLink>
</template>

<style scoped>
.pill-link {
  display: inline-flex;
  align-items: center;
  padding: 0.45rem 1.25rem;
  border-radius: 999px;
  background: var(--pill-link-bg, var(--color-logo));
  color: var(--pill-link-text, var(--color-text));
  text-decoration: none;
  /* Colours ease too so the header pill follows the bar as the menu opens. */
  transition:
    background-color 0.25s ease,
    color 0.25s ease,
    box-shadow 0.2s ease;
}

.pill-link:hover,
.pill-link:focus-visible {
  box-shadow:
    0 0 12px 2px var(--color-on-accent),
    0 0 24px 6px color-mix(in srgb, var(--color-on-accent) 50%, transparent);
}

/* Keeps a visible focus ring for keyboard users. */
.pill-link:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .pill-link {
    transition: none;
  }
}
</style>
