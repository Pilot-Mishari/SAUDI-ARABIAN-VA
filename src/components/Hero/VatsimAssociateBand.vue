<script setup lang="ts">
import vatsimLogo from '@/assets/VATSIM-Logo/VATSIM_LOGO_WHITE_TAGLINE.svg'
import links from '@/data/external-links.json'
</script>

<template>
  <section class="vatsim-band" aria-label="VATSIM">
    <a :href="links.vatsim" target="_blank" rel="noopener noreferrer" class="vatsim-band__link">
      <img :src="vatsimLogo" alt="VATSIM" width="160" height="62" class="vatsim-band__logo" />
    </a>
    <p class="vatsim-band__text">A VATSIM Virtual Airline Partner</p>
  </section>
</template>

<style scoped>
.vatsim-band {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.5rem 0.25rem;
}

/* Sits on the logo's tagline line: matches the link's clear space, less the font's descent. */
.vatsim-band__text {
  margin: 0 0 calc(0.75rem - 0.13em);
  color: var(--color-text);
  font-size: 0.75rem;
  line-height: 1;
}

/* Clear space around the mark per VATSIM brand guidance. */
.vatsim-band__link {
  display: block;
  padding: 0.75rem;
  border-radius: 0.25rem;
}

.vatsim-band__link:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.vatsim-band__logo {
  display: block;
  width: 160px;
  max-width: 100%;
  height: auto;
}
</style>
