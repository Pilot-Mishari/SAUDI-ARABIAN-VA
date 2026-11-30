<script setup lang="ts">
defineProps<{ src: string; width: number; height: number }>()
</script>

<template>
  <!-- Decorative only because the panel's content carries the meaning. -->
  <div class="panel-backdrop" aria-hidden="true">
    <!-- Lazy so the photo never competes with the hero image on first paint. -->
    <img
      :src="src"
      alt=""
      :width="width"
      :height="height"
      class="panel-backdrop__image"
      loading="lazy"
      decoding="async"
    />
  </div>
</template>

<style scoped>
.panel-backdrop {
  position: absolute;
  inset: 0;
  z-index: -1;
}

/* A mask rather than a colour overlay lets the photo melt into the page gradient with no edge. */
.panel-backdrop__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: var(--backdrop-position, 50% 50%);
  opacity: var(--backdrop-opacity, 1);
  mask-image: linear-gradient(
    to bottom,
    transparent,
    black var(--backdrop-fade-in, 25%),
    black var(--backdrop-fade-out, 75%),
    transparent
  );
}
</style>
