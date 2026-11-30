<script setup lang="ts">
defineProps<{ playing: boolean }>()
</script>

<template>
  <!-- Shows what a press will do so a running animation offers pause. -->
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path v-if="playing" fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z" />
    <path v-else fill="currentColor" d="M7 4l13 8-13 8z" />
  </svg>
</template>
