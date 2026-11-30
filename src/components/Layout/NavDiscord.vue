<script setup lang="ts">
import discordLogo from '@/assets/Discord-Logos/Discord-Logo-White.svg'
import links from '@/data/external-links.json'

withDefaults(defineProps<{ width?: number; intro?: boolean }>(), { width: 96, intro: false })

// Matches the wordmark's intrinsic proportions so the layout never shifts on load.
const ASPECT = 18 / 120
</script>

<template>
  <a
    :href="links.discord"
    target="_blank"
    rel="noopener noreferrer"
    class="nav-discord"
    :class="{ 'nav-discord--intro': intro }"
  >
    <img
      :src="discordLogo"
      alt="Join our Discord server"
      :width="width"
      :height="Math.round(width * ASPECT)"
      class="nav-discord__logo"
    />
  </a>
</template>

<style scoped>
.nav-discord {
  /* Offset via top, not transform, so the intro bounce does not override it. */
  position: relative;
  top: 0.2rem;
  display: inline-block;
  /* Padding doubles as the logo's clear space. */
  padding: 0.6rem 1rem;
  border-radius: 999px;
  background: var(--color-discord);
  transition: background-color 0.2s ease;
}

.nav-discord:hover {
  background: color-mix(in srgb, var(--color-discord) 85%, black);
}

.nav-discord:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.nav-discord__logo {
  display: block;
  max-width: 100%;
  height: auto;
}

/* Clip-path keeps the full box in layout throughout, so the intro never shifts the nav. */
.nav-discord--intro {
  animation:
    nav-discord-bounce 0.7s 0.3s both,
    nav-discord-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) 1s both;
}

.nav-discord--intro .nav-discord__logo {
  animation: nav-discord-logo 0.25s ease-out 1.25s both;
}

@keyframes nav-discord-bounce {
  0% {
    transform: translateY(-1.25rem);
    animation-timing-function: ease-in;
  }
  40% {
    transform: translateY(0);
    animation-timing-function: ease-out;
  }
  60% {
    transform: translateY(-0.5rem);
    animation-timing-function: ease-in;
  }
  80% {
    transform: translateY(0);
    animation-timing-function: ease-out;
  }
  90% {
    transform: translateY(-0.15rem);
    animation-timing-function: ease-in;
  }
  100% {
    transform: translateY(0);
  }
}

@keyframes nav-discord-pop {
  from {
    clip-path: inset(calc(50% - 0.4rem) calc(50% - 0.4rem) round 999px);
  }
  to {
    clip-path: inset(0 round 999px);
  }
}

@keyframes nav-discord-logo {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nav-discord,
  .nav-discord--intro,
  .nav-discord--intro .nav-discord__logo {
    animation: none;
    transition: none;
  }
}
</style>
