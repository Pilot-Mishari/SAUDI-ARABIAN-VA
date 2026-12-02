<script setup lang="ts">
import backdropUrl from '@/assets/VA-Pictures/DescentSaudi.webp'
import PanelBackdrop from '@/components/Shared/PanelBackdrop.vue'
import ScreenPanel from '@/components/Shared/ScreenPanel.vue'
import VisuallyHidden from '@/components/Shared/VisuallyHidden.vue'
import { homeSections } from '@/router/sections'

const headingId = `${homeSections.about}-heading`
</script>

<template>
  <ScreenPanel>
    <template #backdrop>
      <PanelBackdrop
        :src="backdropUrl"
        :width="2278"
        :height="1139"
        class="about-section__backdrop"
      />
    </template>
    <section :id="homeSections.about" class="about-section" :aria-labelledby="headingId">
      <!-- A hidden title still names the section in screen-reader heading navigation. -->
      <VisuallyHidden :id="headingId" as="h2">About</VisuallyHidden>
      <div class="about-section__grid">
        <div class="about-section__network">
          <slot name="network" />
        </div>
        <div class="about-section__aside">
          <slot name="aside" />
        </div>
        <div class="about-section__flights">
          <slot name="flights" />
        </div>
        <div class="about-section__events">
          <slot name="events" />
          <slot name="crew" />
        </div>
      </div>
    </section>
  </ScreenPanel>
</template>

<style scoped>
.about-section__backdrop {
  /* Keeps the aircraft in frame when the panel is taller than the photo. */
  --backdrop-position: 65% 45%;
  /* The longer top fade keeps the night sky off the gradient's brightest green. */
  --backdrop-fade-in: 35%;
  --backdrop-fade-out: 85%;
}

/* Anchors the hidden title as VisuallyHidden requires. */
.about-section {
  position: relative;
}

/* Zero minimum so wide content in any tile can never push the page sideways on phones. */
.about-section__grid,
.about-section__aside,
.about-section__events {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

/* Fleet sits where the live flights card used to; the new board follows it directly. */
.about-section__grid {
  grid-template-areas:
    'network'
    'fleet'
    'flights'
    'events';
}

.about-section__network {
  grid-area: network;
  min-width: 0;
}

.about-section__aside {
  grid-area: fleet;
  min-width: 0;
}

.about-section__flights {
  grid-area: flights;
  min-width: 0;
}

.about-section__events {
  grid-area: events;
  min-width: 0;
}

/* Fleet takes the network card's row height, so the board starts straight beneath it. */
@media (min-width: 56rem) {
  .about-section__grid {
    --network-card-size: 28rem;

    grid-template-columns: minmax(0, var(--network-card-size)) minmax(18rem, 1fr);
    grid-template-rows: var(--network-card-size) auto auto;
    grid-template-areas:
      'network fleet'
      'flights flights'
      'events events';
    align-items: stretch;
  }
}
</style>
