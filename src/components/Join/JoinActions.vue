<script setup lang="ts">
import PillLink from '@/components/Shared/PillLink.vue'
import links from '@/data/external-links.json'
</script>

<template>
  <div class="join-actions">
    <PillLink :href="links.register" class="join-actions__register">Join Now</PillLink>
  </div>
</template>

<style scoped>
.join-actions {
  margin-top: 2rem;
}

.join-actions__register {
  --pill-link-bg: var(--color-on-accent);
  --pill-link-text: var(--color-bg);

  padding: 0.75rem 2rem;
  font-size: 1.125rem;
  font-weight: 600;
}
</style>
