<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ expanded: boolean; controls: string }>()
defineEmits<{ toggle: [] }>()

const button = ref<HTMLButtonElement | null>(null)

defineExpose({ focus: () => button.value?.focus() })
</script>

<template>
  <button
    ref="button"
    type="button"
    class="nav-toggle"
    :aria-expanded="expanded"
    :aria-controls="controls"
    aria-label="Menu"
    @click="$emit('toggle')"
  >
    <span class="bars" :class="{ 'bars--open': expanded }" aria-hidden="true">
      <span class="bar" />
      <span class="bar" />
      <span class="bar" />
    </span>
  </button>
</template>

<style scoped>
/* 44px minimum keeps the target usable on touch screens. */
.nav-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 0;
  border-radius: 0.25rem;
  background: none;
  color: var(--color-text);
  cursor: pointer;
}

.nav-toggle:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.bars {
  position: relative;
  width: 1.5rem;
  height: 1.125rem;
}

.bar {
  position: absolute;
  inset-inline: 0;
  height: 2px;
  border-radius: 1px;
  background: currentColor;
  transition:
    top 0.2s ease,
    transform 0.2s ease,
    opacity 0.2s ease;
}

.bar:nth-child(1) {
  top: 0;
}

.bar:nth-child(2) {
  top: calc(50% - 1px);
}

.bar:nth-child(3) {
  top: calc(100% - 2px);
}

.bars--open .bar:nth-child(1) {
  top: calc(50% - 1px);
  transform: rotate(45deg);
}

.bars--open .bar:nth-child(2) {
  opacity: 0;
}

.bars--open .bar:nth-child(3) {
  top: calc(50% - 1px);
  transform: rotate(-45deg);
}

@media (prefers-reduced-motion: reduce) {
  .bar {
    transition: none;
  }
}
</style>
