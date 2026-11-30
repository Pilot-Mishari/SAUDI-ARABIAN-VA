import type { RouterScrollBehavior } from 'vue-router'
import { sectionFromPath, type HomeSectionId } from '@/router/sections'

function scrollMode(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

// A section inside a full-screen panel lands on the panel's top, so the header overlays the
// panel's padding just as it does on the hero.
function scrollTarget(id: HomeSectionId): HTMLElement | null {
  const el = document.getElementById(id)
  return el?.closest<HTMLElement>('[data-screen-panel]') ?? el
}

// The router scrolls by coordinates and ignores scroll-margin, so apply it as an offset.
function scrollMargin(el: HTMLElement): number {
  return parseFloat(getComputedStyle(el).scrollMarginTop) || 0
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()))
}

export const scrollBehavior: RouterScrollBehavior = async (to, _from, savedPosition) => {
  if (savedPosition) return savedPosition
  // Allowlisted so a crafted path is never used to look up an element.
  const section = sectionFromPath(to.path)
  if (!section) return { top: 0 }

  // The first navigation settles before the app mounts, so a shared /about link needs a frame first.
  if (!scrollTarget(section)) await nextFrame()
  const target = scrollTarget(section)
  return target ? { el: target, top: scrollMargin(target), behavior: scrollMode() } : { top: 0 }
}

export function scrollToSection(id: HomeSectionId): void {
  scrollTarget(id)?.scrollIntoView({ behavior: scrollMode(), block: 'start' })
}
