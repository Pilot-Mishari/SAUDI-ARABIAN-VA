<script setup lang="ts">
import { ref, useId } from 'vue'
import type { NavItem } from '@/types/navigation'
import logoUrl from '@/assets/SVA_VA_Main_Logo_v2_trimmed.webp'
import DesktopNav from '@/components/Layout/DesktopNav.vue'
import MobileNav from '@/components/Layout/MobileNav.vue'
import NavToggle from '@/components/Layout/NavToggle.vue'
import { useHeightVar } from '@/composables/useHeightVar'
import { useMobileMenu } from '@/composables/useMobileMenu'

defineProps<{ items: NavItem[]; overlay?: boolean }>()

const header = ref<HTMLElement | null>(null)
const toggle = ref<InstanceType<typeof NavToggle> | null>(null)
const menuId = useId()
const {
  open: menuOpen,
  toggle: toggleMenu,
  close: closeMenu,
} = useMobileMenu(() => toggle.value?.focus())
useHeightVar(header, '--site-header-height')

// Null targets are taps on blank panel space, which should not dismiss the menu.
function onFocusOut(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (next && !header.value?.contains(next)) closeMenu()
}
</script>

<template>
  <header
    ref="header"
    class="site-header"
    :class="{ 'site-header--overlay': overlay, 'site-header--solid': menuOpen }"
    @focusout="onFocusOut"
  >
    <RouterLink to="/" class="wordmark" aria-label="Saudia Virtual – home">
      <img :src="logoUrl" alt="Saudia Virtual" width="1727" height="578" class="logo" />
    </RouterLink>
    <DesktopNav :items="items" class="desktop-nav-slot" />
    <NavToggle
      ref="toggle"
      class="toggle-slot"
      :expanded="menuOpen"
      :controls="menuId"
      @toggle="toggleMenu"
    />
    <Transition name="mobile-nav">
      <MobileNav
        v-show="menuOpen"
        :id="menuId"
        :items="items"
        class="mobile-nav-slot"
        @navigate="closeMenu"
      />
    </Transition>
  </header>
</template>

<style scoped>
.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  position: sticky;
  top: 0;
  z-index: 10;
  padding: 1rem;
  background-color: transparent;
  /* The hero's scrim on every page and at every scroll position, so the bar takes on whatever sits
     beneath it while the nav text stays on a dark brand tone for contrast. */
  background-image: linear-gradient(
    to bottom,
    color-mix(in srgb, var(--color-bg) 85%, transparent),
    color-mix(in srgb, var(--color-bg) 45%, transparent) 70%,
    transparent
  );
  transition: background-color 0.25s ease;
}

/* Frosted glass fading out downwards, so content passing beneath blurs out of the nav's way
   without the bar gaining a hard bottom edge. A pseudo-element, because a filter on the header
   itself would trap the fixed mobile menu inside it. */
.site-header::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  backdrop-filter: blur(12px);
  mask-image: linear-gradient(to bottom, black 55%, transparent);
  pointer-events: none;
}

/* Overlays the page rather than pushing it down, so each full-screen panel runs behind the nav. */
.site-header--overlay {
  position: fixed;
  inset: 0 0 auto;
}

/* Solid only while the menu is open, so the bar and the menu panel read as one surface. */
.site-header--solid {
  --pill-link-bg: var(--color-on-accent);
  /* Cream fails contrast on Palm, so the pill switches to dark text. */
  --pill-link-text: var(--color-bg);
  background-color: var(--color-bg);
}

.wordmark {
  display: inline-flex;
  align-items: center;
  margin-inline-start: 0.75rem;
  text-decoration: none;
}

.logo {
  display: block;
  width: auto;
  height: clamp(3rem, 2rem + 3vw, 4.5rem);
}

.site-header .toggle-slot {
  margin-inline-end: 0.25rem;
}

/* Below this width the inline links no longer fit beside the logo. Keep in step with useMobileMenu. */
.site-header .desktop-nav-slot {
  display: none;
}

@media (min-width: 56rem) {
  .site-header .desktop-nav-slot {
    display: block;
  }

  .site-header .toggle-slot,
  .site-header .mobile-nav-slot {
    display: none;
  }
}

.mobile-nav-enter-active,
.mobile-nav-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.mobile-nav-enter-from,
.mobile-nav-leave-to {
  opacity: 0;
  transform: translateY(-0.5rem);
}

@media (prefers-reduced-motion: reduce) {
  .site-header,
  .mobile-nav-enter-active,
  .mobile-nav-leave-active {
    transition: none;
  }
}
</style>
