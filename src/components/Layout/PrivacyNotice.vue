<script setup lang="ts">
defineProps<{ visible: boolean }>()
defineEmits<{ dismiss: [] }>()
</script>

<template>
  <aside v-if="visible" class="privacy-notice" aria-label="Privacy notice">
    <p class="privacy-notice__text">
      Saudia Virtual handles a small amount of personal information, as set out in our Privacy
      Policy. By registering with us or contacting us, you agree to that use.
      <RouterLink :to="{ name: 'privacy' }" class="privacy-notice__link">
        Read the Privacy Policy <span aria-hidden="true">→</span>
      </RouterLink>
    </p>
    <button type="button" class="privacy-notice__button" @click="$emit('dismiss')">
      Ok, got it
    </button>
  </aside>
</template>

<style scoped>
/* Pinned to the viewport so it stays in view until dismissed; sits above the sticky header. */
.privacy-notice {
  position: fixed;
  inset: auto 1rem 1rem;
  z-index: 20;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  max-width: 1080px;
  margin: 0 auto;
  padding: 1rem 1.25rem;
  border: 1px solid var(--color-line);
  border-radius: 0.5rem;
  background: var(--color-logo);
}

.privacy-notice__text {
  flex: 1 1 20rem;
  margin: 0;
  font-size: 0.875rem;
  color: var(--color-text);
}

.privacy-notice__link {
  color: inherit;
  white-space: nowrap;
}

.privacy-notice__button {
  padding: 0.5rem 1.25rem;
  border: 1px solid var(--color-line);
  border-radius: 999px;
  background: var(--color-bg);
  color: var(--color-text);
  font: inherit;
  font-size: 0.875rem;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.privacy-notice__button:hover {
  border-color: var(--color-text);
}

.privacy-notice__link:focus-visible,
.privacy-notice__button:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .privacy-notice__button {
    transition: none;
  }
}
</style>
