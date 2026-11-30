<script setup lang="ts">
import type { RouteNavItem } from '@/types/navigation'
import FooterDisclaimer from '@/components/Layout/FooterDisclaimer.vue'

defineProps<{ items: RouteNavItem[] }>()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <div class="site-footer__about">
        <p class="site-footer__name">Saudia Virtual</p>
        <!-- Required on every page so the community is never mistaken for the airline. -->
        <FooterDisclaimer />
      </div>
      <nav aria-label="Legal">
        <ul class="site-footer__legal">
          <li v-for="item in items" :key="item.label">
            <RouterLink :to="item.to" class="site-footer__link">{{ item.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
/* Fine-print scale, so the footer stays a quiet sign-off rather than another section. In rem, so
   it still grows with the reader's browser text size. */
.site-footer {
  padding: 1.5rem 1rem 1.25rem;
  color: var(--color-text-muted);
  font-size: 0.625rem;
}

.site-footer__inner {
  display: grid;
  gap: 1rem;
  max-width: 1200px;
  margin: 0 auto;
}

.site-footer__name {
  margin: 0 0 0.25rem;
  color: var(--color-text);
  font-size: 0.875rem;
}

.site-footer__legal {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.site-footer__link {
  color: inherit;
}

.site-footer__link:hover,
.site-footer__link:focus-visible {
  color: var(--color-text);
}

.site-footer__link:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

@media (min-width: 48rem) {
  .site-footer__inner {
    grid-template-columns: 1fr auto;
    align-items: start;
  }
}
</style>
