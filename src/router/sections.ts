import type { RouteLocationRaw } from 'vue-router'

// Single source for home sections so nav links, section ids and the scroll allowlist never drift.
export const homeSections = {
  about: 'about',
} as const

export type HomeSectionId = (typeof homeSections)[keyof typeof homeSections]

const sectionIds = new Set<string>(Object.values(homeSections))

// Each section has its own path, so links read /about rather than /#about. The pattern only accepts
// known sections, so any other path still falls through to the catch-all.
export const homePath = `/:section(${[...sectionIds].join('|')})?`

function isHomeSection(id: string): id is HomeSectionId {
  return sectionIds.has(id)
}

export function sectionFromPath(path: string): HomeSectionId | undefined {
  const id = path.replace(/^\//, '')
  return isHomeSection(id) ? id : undefined
}

export function sectionLink(id: HomeSectionId): RouteLocationRaw {
  return { path: `/${id}` }
}
