<script setup lang="ts">
// Inline by default; a section title can render as its heading so it stays in the outline.
withDefaults(defineProps<{ as?: 'span' | 'h2' }>(), { as: 'span' })
</script>

<template>
  <component :is="as" class="visually-hidden"><slot /></component>
</template>

<style scoped>
/* Read aloud but never drawn. Needs a positioned ancestor, or it can stretch the page. */
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
