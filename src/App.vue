<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Analytics } from '@vercel/analytics/vue'
import SiteHeader from '@/components/Layout/SiteHeader.vue'
import SiteFooter from '@/components/Layout/SiteFooter.vue'
import RevealOnScroll from '@/components/Shared/RevealOnScroll.vue'
import { legalNav, primaryNav } from '@/router/navigation'

const route = useRoute()
const fullBleed = computed(() => route.meta.fullBleedHero === true)
</script>

<template>
  <div class="page">
    <SiteHeader :items="primaryNav" :overlay="fullBleed" />
    <main :class="{ 'main--flush': fullBleed }">
      <RouterView />
    </main>
    <RevealOnScroll>
      <SiteFooter :items="legalNav" />
    </RevealOnScroll>
    <Analytics />
  </div>
</template>

<style scoped>
/* One continuous background behind every section, so no two sections ever meet at an edge. Starts
   and ends on the body's Emerald so overscroll at either end matches. The footer is pinned to the
   bottom of short pages, so its muted text always lands on Emerald and never on Royal Green. */
.page {
  display: flex;
  flex-direction: column;
  min-height: 100svh;
  background: linear-gradient(
    to bottom,
    var(--color-emerald),
    var(--color-royal-green) 30%,
    var(--color-emerald) 70%
  );
}

main {
  flex: 1 0 auto;
  padding: 0 1rem;
}

.main--flush {
  padding: 0;
}
</style>
