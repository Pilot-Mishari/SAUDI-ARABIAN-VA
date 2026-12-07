<script setup lang="ts">
import heroUrl from '@/assets/VA-Pictures/SunsetAircraft-AhmadGhandoora.webp'
import VatsimAssociateBand from '@/components/Hero/VatsimAssociateBand.vue'
import PillLink from '@/components/Shared/PillLink.vue'
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <img
      :src="heroUrl"
      alt="A Saudia Virtual Boeing 777 in Formula E livery cruising above the mountains at sunset."
      width="1845"
      height="715"
      class="hero__image"
      fetchpriority="high"
      decoding="async"
    />
    <div class="hero__content">
      <h1 id="hero-title" class="hero__title">Saudia Virtual</h1>
      <p class="hero__lead">The Jewel of the Middle East</p>
      <p class="hero__summary">A virtual airline fuelled by passion and community.</p>
      <div class="hero__row">
        <PillLink :to="{ name: 'join' }" class="hero__join">How to Join</PillLink>
        <div class="hero__affiliations">
          <VatsimAssociateBand />
          <slot name="partners" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  display: flex;
  align-items: center;
  /* svh so mobile browser chrome never pushes the hero past the first screen. */
  min-height: 100svh;
  /* Reserves the overlaid header's height so the text centres in the space beneath the nav. */
  padding-top: 9rem;
  box-sizing: border-box;
  overflow: hidden;
  isolation: isolate;
}

.hero__image {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 50%;
  /* Lets the page gradient beneath tint the photo. */
  opacity: 0.4;
  /* A mask rather than a colour overlay, so the photo melts into whatever colour the page gradient
     is at this point, with no edge above or below. */
  mask-image: linear-gradient(
    to bottom,
    transparent,
    black 12%,
    black 45%,
    rgb(0 0 0 / 30%) 75%,
    transparent
  );
}

.hero__content {
  flex: 1;
  padding: 3rem clamp(1.75rem, 8vw, 8rem);
}

/* Wraps rather than squeezes, so the marks never crowd the button on narrow screens. */
.hero__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 2rem;
  margin-top: 1.5rem;
}

.hero__affiliations {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 2.5rem;
}

/* Lifts the partner marks onto the VATSIM caption's baseline without changing the row's height. */
.hero__affiliations > :slotted(*) {
  position: relative;
  top: -0.25rem;
}

/* The nav wraps onto extra rows here, making the header taller. */
@media (max-width: 48rem) {
  .hero {
    padding-top: 13rem;
  }
}

.hero__title {
  margin: 0 0 0.75rem;
  font-size: clamp(2.5rem, 1.5rem + 4vw, 4.5rem);
  line-height: 1.05;
  color: var(--color-text);
}

.hero__lead {
  margin: 0;
  /* Small offset optically aligns the tagline with the title's larger side bearing. */
  padding-inline-start: 0.25rem;
  font-size: clamp(1.6rem, 1.2rem + 1.4vw, 2.4rem);
  font-weight: 600;
  color: var(--color-hospitality);
}

.hero__summary {
  max-width: 32rem;
  margin: 0.5rem 0 0;
  padding-inline-start: 0.25rem;
  font-size: clamp(1rem, 0.9rem + 0.4vw, 1.25rem);
  line-height: 1.5;
  color: var(--color-text);
}

/* Palm rather than Royal Green, which would sink into the photo's greens at this height. */
.hero__join {
  --pill-link-bg: var(--color-on-accent);
  --pill-link-text: var(--color-bg);

  margin-inline-start: 0.25rem;
  font-weight: 600;
}
</style>
