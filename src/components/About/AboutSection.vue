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
        <slot name="network" />
        <div class="about-section__aside">
          <slot name="aside" />
        </div>
        <div class="about-section__events">
          <slot name="events" />
          <slot name="crew" />
        </div>
        <div class="about-section__fleet">
          <slot name="fleet" />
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

/* Stack all sections naturally on small screens. */
@media (min-width: 56rem) {
  /* The network card is a square as wide as its column. */
  .about-section__grid {
    --network-card-size: 28rem;

    grid-template-columns: minmax(0, var(--network-card-size)) minmax(18rem, 1fr);
    grid-template-rows: var(--network-card-size) auto;
    align-items: start;
  }

  /* The live-flights widget fills the height of the network card. */
  .about-section__aside {
    grid-row: 1;
    grid-column: 2;
    grid-template-rows: var(--network-card-size);
  }

  /* The second row is fully used: Fleet on the left, Events/Crew on the right. */
  .about-section__fleet {
    grid-row: 2;
    grid-column: 1;
  }

  .about-section__events {
    grid-row: 2;
    grid-column: 2;
  }
}

/* On very wide screens, Events/Crew take the third column and span both rows. */
@media (min-width: 85rem) {
  .about-section__grid {
    grid-template-columns: minmax(0, var(--network-card-size)) minmax(0, 3fr) minmax(0, 2fr);
  }

  .about-section__events {
    grid-row: 1 / span 2;
    grid-column: 3;
  }
}
</style>
