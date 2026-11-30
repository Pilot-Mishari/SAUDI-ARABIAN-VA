import type { NavigationGuardWithThis } from 'vue-router'

// Plain slugs only, so a crafted hash such as #//example.com never becomes a navigation target.
const LEGACY_PATH = /^#\/#?([a-z-]*)$/

// Links shared under hash history, such as /#/crew or /#/#fleet, still land on their page.
export const redirectLegacyHash: NavigationGuardWithThis<undefined> = (to) => {
  const slug = LEGACY_PATH.exec(to.hash)?.[1]
  if (slug !== undefined) return { path: `/${slug}`, replace: true }
}
