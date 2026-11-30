<script setup lang="ts">
import type { NavItem } from '@/types/navigation'
import NavLink from '@/components/Layout/NavLink.vue'
import NavDiscord from '@/components/Layout/NavDiscord.vue'
import PillLink from '@/components/Shared/PillLink.vue'

defineProps<{ items: NavItem[] }>()
</script>

<template>
  <nav class="desktop-nav" aria-label="Main">
    <ul>
      <li v-for="item in items" :key="item.label">
        <PillLink v-if="item.variant === 'cta'" :to="item.to">{{ item.label }}</PillLink>
        <NavLink v-else :to="item.to">{{ item.label }}</NavLink>
      </li>
      <li class="discord"><NavDiscord intro /></li>
    </ul>
  </nav>
</template>

<style scoped>
.desktop-nav {
  margin-inline-end: clamp(0.5rem, 4vw, 3rem);
}

ul {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Pulls the pill in beside Join Us so the two calls to action read as a pair. */
.discord {
  margin-inline-start: -0.5rem;
}
</style>
