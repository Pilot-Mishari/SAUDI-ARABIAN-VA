<script setup lang="ts">
import type { CrewFigure } from '@/types/airlineStats'
import EyebrowLabel from '@/components/Shared/EyebrowLabel.vue'
import StatTile from '@/components/Shared/StatTile.vue'
import SurfaceCard from '@/components/Shared/SurfaceCard.vue'

defineProps<{ figures: CrewFigure[] }>()
</script>

<template>
  <SurfaceCard class="crew-panel" aria-labelledby="crew-heading">
    <EyebrowLabel as="h3" id="crew-heading" class="crew-panel__title">
      <!-- Stretched over the card, so the whole card opens the roster while the link's name stays
           just "Crew" rather than every figure inside it. -->
      <RouterLink :to="{ name: 'crew' }" class="crew-panel__link">
        Crew <span class="crew-panel__arrow" aria-hidden="true">→</span>
      </RouterLink>
    </EyebrowLabel>
    <dl class="crew-panel__figures">
      <StatTile
        v-for="(figure, index) in figures"
        :key="figure.id"
        :label="figure.label"
        :value="figure.value"
        :lead="index === 0"
      />
    </dl>
  </SurfaceCard>
</template>

<style scoped>
/* Positioned to anchor the stretched link and sized to its figures rather than the column. */
.crew-panel {
  position: relative;
  width: fit-content;
  max-width: 100%;
  transition: border-color 0.15s ease;
}

.crew-panel:hover {
  border-color: var(--color-text-muted);
}

.crew-panel__title {
  margin: 0 0 0.75rem;
}

.crew-panel__link {
  color: inherit;
  text-decoration: none;
}

/* Raised above the stat tiles, which are positioned too and would otherwise swallow the click. */
.crew-panel__link::after {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: 0.75rem;
  content: '';
}

/* The ring is drawn round the whole card, matching what the click covers. */
.crew-panel__link:focus-visible {
  outline: none;
}

.crew-panel__link:focus-visible::after {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.crew-panel__arrow {
  display: inline-block;
  transition: transform 0.15s ease;
}

.crew-panel:hover .crew-panel__arrow,
.crew-panel__link:focus-visible .crew-panel__arrow {
  transform: translateX(0.2rem);
}

/* A step below the network card's figures and stacked only once the card runs out of room. */
.crew-panel__figures {
  --stat-tile-value-size: clamp(1.5rem, 1.25rem + 0.8vw, 2rem);

  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2.5rem;
  margin: 0;
}

@media (prefers-reduced-motion: reduce) {
  .crew-panel,
  .crew-panel__arrow {
    transition: none;
  }
}
</style>
