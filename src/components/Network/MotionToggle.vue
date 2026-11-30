<script setup lang="ts">
import IconButton from '@/components/Shared/IconButton.vue'
import PlayPauseIcon from '@/components/Shared/PlayPauseIcon.vue'
import { useMediaQuery } from '@/composables/useMediaQuery'

defineProps<{ paused: boolean }>()

const emit = defineEmits<{ toggle: [] }>()

// Nothing moves for these visitors so there is nothing to pause.
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
</script>

<template>
  <IconButton
    v-if="!reducedMotion"
    :label="paused ? 'Play animation' : 'Pause animation'"
    @click="emit('toggle')"
  >
    <PlayPauseIcon :playing="!paused" />
  </IconButton>
</template>
