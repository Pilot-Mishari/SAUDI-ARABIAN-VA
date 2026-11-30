<script setup lang="ts">
defineProps<{ active: boolean }>()
</script>

<template>
  <!-- Decorative: the heading already says "Live flights". -->
  <span class="live-indicator" :class="{ 'live-indicator--active': active }" aria-hidden="true" />
</template>

<style scoped>
.live-indicator {
  --live-red: var(--color-medjool);

  position: relative;
  flex-shrink: 0;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--color-line);
}

/* Medjool is the brand red but too dark to glow on green, so brighten it where supported. */
@supports (color: oklch(from white l c h)) {
  .live-indicator {
    --live-red: oklch(from var(--color-medjool) calc(l + 0.22) calc(c + 0.06) h);
  }
}

.live-indicator--active {
  background: var(--live-red);
  box-shadow: 0 0 0.5rem var(--live-red);
  animation: live-blink 1.6s ease-in-out infinite;
}

/* An "on air" ripple, so the feed reads as live at a glance. */
.live-indicator--active::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--live-red);
  animation: live-ripple 1.6s ease-out infinite;
  content: '';
}

@keyframes live-blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.45;
  }
}

@keyframes live-ripple {
  from {
    opacity: 0.6;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(2.6);
  }
}

/* Still glows, but never blinks or ripples. */
@media (prefers-reduced-motion: reduce) {
  .live-indicator--active {
    animation: none;
  }

  .live-indicator--active::after {
    display: none;
  }
}
</style>
