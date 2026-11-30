<script setup lang="ts">
import RevealOnScroll from '@/components/Shared/RevealOnScroll.vue'
</script>

<template>
  <!-- The data attribute lets section links land on the panel's top, not the section inside it. -->
  <div class="screen-panel" data-screen-panel>
    <slot name="backdrop" />
    <!-- The content rises in rather than the panel, so a section link measures a panel that never
         moves and lands exactly. -->
    <RevealOnScroll class="screen-panel__content">
      <slot />
    </RevealOnScroll>
  </div>
</template>

<style scoped>
/* A full screen like the hero: the fixed header overlays the top padding and the content centres
   in the space beneath it. Isolated so a backdrop's negative z-index stays inside the panel. */
.screen-panel {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-sizing: border-box;
  min-height: 100svh;
  padding-top: var(--site-header-height, 0px);
  overflow: hidden;
}

/* One gutter for every panel so their cards line up. */
.screen-panel__content {
  padding: 3rem 1.75rem;
}
</style>
