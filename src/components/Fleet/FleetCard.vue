<script setup lang="ts">
import type { FleetState } from '@/types/fleet'
import photoUrl from '@/assets/VA-Pictures/Ezekiel-A320.webp'
import FleetCards from '@/components/Fleet/FleetCards.vue'
import EyebrowLabel from '@/components/Shared/EyebrowLabel.vue'
import PanelBackdrop from '@/components/Shared/PanelBackdrop.vue'
import StatusMessage from '@/components/Shared/StatusMessage.vue'
import SurfaceCard from '@/components/Shared/SurfaceCard.vue'

defineProps<{ state: FleetState }>()
</script>

<template>
  <SurfaceCard variant="panel" class="fleet-card" aria-labelledby="fleet-heading">
    <PanelBackdrop :src="photoUrl" :width="1919" :height="1079" class="fleet-card__photo" />
    <EyebrowLabel as="h3" id="fleet-heading" class="fleet-card__title">Fleet</EyebrowLabel>
    <StatusMessage v-if="state.status === 'loading'" message="Loading the fleet…" />
    <StatusMessage
      v-else-if="state.status === 'error'"
      message="The fleet is unavailable right now."
    />
    <StatusMessage v-else-if="state.groups.length === 0" message="No aircraft listed yet." />
    <div v-else class="fleet-card__body">
      <FleetCards :groups="state.groups" />
    </div>
  </SurfaceCard>
</template>

<style scoped>
/* Isolated and clipped so the photo stays behind the text and inside the rounded corners. */
.fleet-card {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 100%;
  overflow: hidden;
}

/* Fills the whole card with no fade and pinned right so the nose stays in shot at every width. */
.fleet-card__photo {
  --backdrop-position: 100% 50%;
  --backdrop-fade-in: 0%;
  --backdrop-fade-out: 100%;
}

/* Denser green behind the labels on the sky and lighter over the aircraft keeps every line at AA. */
.fleet-card::after {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(
    to bottom,
    color-mix(in srgb, var(--surface-card-tint) 88%, transparent) 9rem,
    color-mix(in srgb, var(--surface-card-tint) 70%, transparent) 13rem
  );
  pointer-events: none;
  content: '';
}

.fleet-card__title {
  margin: 0 0 0.75rem;
}

/* Centres the card row in the height the About grid gives the panel, without squashing it. */
.fleet-card__body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}
</style>
