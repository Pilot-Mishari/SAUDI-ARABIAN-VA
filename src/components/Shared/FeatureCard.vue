<script setup lang="ts">
defineProps<{ as: 'section' | 'article'; title: string; headingId: string; level: 1 | 2 }>()
</script>

<template>
  <component :is="as" class="feature-card" :aria-labelledby="headingId">
    <component :is="`h${level}`" :id="headingId" class="feature-card__title">{{ title }}</component>
    <slot />
  </component>
</template>

<style scoped>
/* Any lighter tint drops the Sunrise title and Momentum Green labels below AA over a bright photo. */
.feature-card {
  box-sizing: border-box;
  padding: clamp(1.5rem, 1rem + 2vw, 2.5rem);
  border: 1px solid var(--color-line);
  border-radius: 1.25rem;
  background: color-mix(
    in srgb,
    color-mix(in srgb, var(--color-royal-green) 25%, var(--color-emerald)) 70%,
    transparent
  );
  box-shadow: 0 1.5rem 3rem color-mix(in srgb, var(--color-midnight-blue) 55%, transparent);
}

.feature-card__title {
  margin: 0 0 1.25rem;
  color: var(--color-accent);
  font-size: clamp(2rem, 1.5rem + 2vw, 3rem);
  line-height: 1.1;
  text-align: center;
}
</style>
