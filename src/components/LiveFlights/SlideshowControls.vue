<script setup lang="ts">
import IconButton from '@/components/Shared/IconButton.vue'
import PlayPauseIcon from '@/components/Shared/PlayPauseIcon.vue'

defineProps<{ position: number; count: number; playing: boolean }>()

const emit = defineEmits<{ prev: []; next: []; toggle: [] }>()
</script>

<template>
  <div class="slideshow-controls">
    <IconButton :label="playing ? 'Pause slideshow' : 'Play slideshow'" @click="emit('toggle')">
      <PlayPauseIcon :playing="playing" />
    </IconButton>
    <IconButton label="Previous flight" @click="emit('prev')">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path class="slideshow-controls__chevron" d="M15 5l-7 7 7 7" />
      </svg>
    </IconButton>
    <!-- Screen readers get the position from the slide's own label. -->
    <span class="slideshow-controls__count" aria-hidden="true">{{ position }} / {{ count }}</span>
    <IconButton label="Next flight" @click="emit('next')">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path class="slideshow-controls__chevron" d="M9 5l7 7-7 7" />
      </svg>
    </IconButton>
  </div>
</template>

<style scoped>
.slideshow-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.4rem;
}

.slideshow-controls__chevron {
  fill: none;
  stroke: currentColor;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.slideshow-controls__count {
  min-width: 2.75rem;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
  text-align: center;
}
</style>
