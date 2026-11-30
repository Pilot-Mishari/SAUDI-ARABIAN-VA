<script setup lang="ts">
import { useTemplateRef } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import VisuallyHidden from '@/components/Shared/VisuallyHidden.vue'
import { useOverflow } from '@/composables/useOverflow'

// One line fits the About card and three give the Events page a fuller preview.
withDefaults(defineProps<{ text: string; name: string; to: RouteLocationRaw; lines?: 1 | 3 }>(), {
  lines: 1,
})

const textEl = useTemplateRef<HTMLElement>('text')
const overflowing = useOverflow(textEl)
</script>

<template>
  <div class="event-description" :class="`event-description--lines-${lines}`">
    <p ref="text" class="event-description__text">{{ text }}</p>
    <!-- Named after the event so a screen reader's link list can tell each See more apart. -->
    <RouterLink v-if="overflowing" :to="to" class="event-description__link">
      See more<VisuallyHidden> about {{ name }}</VisuallyHidden>
    </RouterLink>
  </div>
</template>

<style scoped>
.event-description__text {
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: var(--color-text-muted);
}

/* The link sits at the end of the single line and the full text waits on the event's page. */
.event-description--lines-1 {
  display: flex;
  align-items: baseline;
  column-gap: 0.75rem;
  font-size: 0.875rem;
}

.event-description--lines-1 .event-description__text {
  flex: 1 1 0;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The link drops beneath the three lines so it never hides the end of the preview. */
.event-description--lines-3 {
  display: grid;
  justify-items: start;
  row-gap: 0.4rem;
  font-size: 0.9375rem;
  line-height: 1.6;
}

.event-description--lines-3 .event-description__text {
  display: -webkit-box;
  justify-self: stretch;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  white-space: pre-line;
}

/* No card sits behind the Events page so its link takes Futuristic Green to pass AA. */
.event-description--lines-3 .event-description__link {
  color: var(--color-futuristic-green);
}

/* Positioned so the hidden event name cannot stretch the page. */
.event-description__link {
  position: relative;
  flex: none;
  color: var(--color-momentum-green);
  font-weight: 600;
  text-decoration: none;
}

.event-description__link:hover {
  text-decoration: underline;
}

.event-description__link:focus-visible {
  border-radius: 0.2rem;
  outline: 2px solid var(--color-text);
  outline-offset: 2px;
}
</style>
