<script setup lang="ts">
import type { NavItem } from '@/types/navigation'
import NavLink from '@/components/Layout/NavLink.vue'
import NavDiscord from '@/components/Layout/NavDiscord.vue'
import PillLink from '@/components/Shared/PillLink.vue'

defineProps<{ items: NavItem[] }>()
const emit = defineEmits<{ navigate: [] }>()

// Same-page section links leave the route unchanged, so a route watch alone would leave the panel open.
function onClick(event: MouseEvent) {
  if ((event.target as Element | null)?.closest('a')) emit('navigate')
}
</script>

<template>
  <nav class="mobile-nav" aria-label="Main" @click="onClick">
    <ul class="list">
      <li v-for="item in items" :key="item.label" :class="{ action: item.variant === 'cta' }">
        <PillLink v-if="item.variant === 'cta'" :to="item.to" class="cta">
          {{ item.label }}
        </PillLink>
        <NavLink v-else :to="item.to" class="link">{{ item.label }}</NavLink>
      </li>
      <li class="action"><NavDiscord :width="112" class="discord" /></li>
    </ul>
  </nav>
</template>

<style scoped>
/* Fills the viewport under the header so the page never shows through on small screens. */
.mobile-nav {
  position: fixed;
  inset: var(--site-header-height, 0) 0 0;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 1.5rem 1.5rem calc(1.5rem + env(safe-area-inset-bottom));
  overflow-y: auto;
  overscroll-behavior: contain;
  border-top: 1px solid var(--color-line);
  background: var(--color-bg);
}

/* Links take a full row each; the calls to action pair up as equal halves of the last one. */
.list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.25rem 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.list > li {
  grid-column: 1 / -1;
}

/* Flex lets each pill stretch to the taller of the pair, so Join Us and Discord stay the same size. */
.list > .action {
  grid-column: auto;
  display: flex;
  margin-block-start: 1rem;
}

/* Doubled class outranks the child's own scoped rule regardless of stylesheet order. */
.mobile-nav .link {
  display: block;
  padding: 0.75rem 1rem;
  font-size: 1.25rem;
}

.mobile-nav .cta,
.mobile-nav .discord {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1rem;
}

.mobile-nav .cta {
  font-size: 1.125rem;
}

/* The desktop baseline nudge has no inline text to line up with here. */
.mobile-nav .discord {
  top: 0;
}
</style>
