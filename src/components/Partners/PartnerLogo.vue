<script setup lang="ts">
import type { Partner } from '@/types/partners'

defineProps<{ partner: Partner }>()
</script>

<template>
  <a
    v-if="partner.url"
    :href="partner.url"
    target="_blank"
    rel="noopener noreferrer"
    class="partner-logo"
  >
    <img
      :src="partner.logo"
      :alt="partner.name"
      :width="partner.width"
      :height="partner.height"
      :style="{ '--partner-ratio': partner.width / partner.height }"
      class="partner-logo__image"
    />
  </a>
  <span v-else class="partner-logo">
    <img
      :src="partner.logo"
      :alt="partner.name"
      :width="partner.width"
      :height="partner.height"
      :style="{ '--partner-ratio': partner.width / partner.height }"
      class="partner-logo__image"
    />
  </span>
</template>

<style scoped>
/* Padding gives the hover tint room and the negative margin keeps the logo in line with the caption. */
.partner-logo {
  display: block;
  margin: -0.5rem -0.75rem;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  transition: background-color 0.15s ease;
}

a.partner-logo:hover,
.partner-logo:focus-visible {
  background-color: color-mix(in srgb, var(--color-sand) 10%, transparent);
}

.partner-logo:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.partner-logo__image {
  display: block;
  /* Wide marks share one width and taller ones stop at one height so no logo outweighs the rest. */
  width: min(8rem, 2.75rem * var(--partner-ratio));
  max-width: 100%;
  height: auto;
}
</style>
