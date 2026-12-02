<script setup lang="ts">
import { computed } from 'vue'
import SplitFlapChar from '@/components/LiveFlights/SplitFlapChar.vue'

const props = withDefaults(defineProps<{ text: string; animated?: boolean; length?: number }>(), {
  animated: true,
})

// Each tile starts a little after the one on its left, so a change ripples across the field.
const STEP_MS = 80

// One tile per character, spaces included. A fixed length pads unused tiles with blanks so a
// shorter city never pulls the columns in, and clips a value that would run past its column.
const characters = computed(() => {
  const chars = Array.from(props.text.toUpperCase())
  if (props.length === undefined) return chars
  const used = chars.slice(0, props.length)
  return [...used, ...Array.from({ length: props.length - used.length }, () => ' ')]
})
</script>

<template>
  <span class="split-flap" role="img" :aria-label="text">
    <span class="split-flap__tiles" aria-hidden="true">
      <SplitFlapChar
        v-for="(character, index) in characters"
        :key="index"
        :char="character"
        :animated="animated"
        :delay="index * STEP_MS"
      />
    </span>
  </span>
</template>

<style scoped>
.split-flap {
  --flap-tile-width: clamp(0.9rem, 1.39vw, 1.45rem);
  --flap-tile-height: clamp(1.7rem, 2.65vw, 2.9rem);
  --flap-font-size: clamp(0.8rem, 1.18vw, 1.3rem);

  display: inline-flex;
  min-width: 0;
}

.split-flap__tiles {
  display: flex;
  gap: 2px;
}
</style>
