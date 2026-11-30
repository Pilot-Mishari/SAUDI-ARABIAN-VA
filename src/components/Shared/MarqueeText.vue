<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useMarquee } from '@/composables/useMarquee'

const viewport = useTemplateRef<HTMLElement>('viewport')
const item = useTemplateRef<HTMLElement>('item')
const { scrolling, durationSeconds, reducedMotion } = useMarquee(viewport, item)
</script>

<template>
  <span
    ref="viewport"
    class="marquee"
    :class="{ 'marquee--scrolling': scrolling, 'marquee--wrap': reducedMotion }"
  >
    <span class="marquee__track" :style="{ '--marquee-duration': `${durationSeconds}s` }">
      <span ref="item" class="marquee__item"><slot /></span>
      <!-- The second copy closes the loop seamlessly; screen readers only get the first. -->
      <span v-if="scrolling" class="marquee__item" aria-hidden="true"><slot /></span>
    </span>
  </span>
</template>

<style scoped>
/* Containment stops long text from widening whatever holds it, so it overflows here and
   scrolls instead; the full width then comes from the container. */
.marquee {
  --marquee-gap: 3rem;
  --marquee-fade: 0.75rem;

  display: block;
  width: 100%;
  contain: inline-size;
  overflow: hidden;
  white-space: nowrap;
}

.marquee__track {
  display: inline-flex;
}

/* Soft edges so the text slides in and out rather than being cut off. */
.marquee--scrolling {
  mask-image: linear-gradient(
    to right,
    transparent,
    black var(--marquee-fade),
    black calc(100% - var(--marquee-fade)),
    transparent
  );
}

.marquee--scrolling .marquee__track {
  animation: marquee-scroll var(--marquee-duration) linear infinite;
}

.marquee--scrolling .marquee__item {
  padding-inline-end: var(--marquee-gap);
}

.marquee:hover .marquee__track {
  animation-play-state: paused;
}

/* Moves right to left. Two identical copies, so shifting by half the track lands exactly
   where it started. */
@keyframes marquee-scroll {
  0%,
  15% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-50%);
  }
}

/* No motion: long text wraps instead of scrolling. */
.marquee--wrap {
  white-space: normal;
}
</style>
