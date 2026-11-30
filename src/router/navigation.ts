import type { NavItem, RouteNavItem } from '@/types/navigation'
import { homeSections, sectionLink } from '@/router/sections'

export const primaryNav: NavItem[] = [
  { label: 'About', to: sectionLink(homeSections.about) },
  { label: 'Events', to: { name: 'events' } },
  { label: 'Join Us', to: { name: 'join' }, variant: 'cta' },
]

export const legalNav: RouteNavItem[] = [{ label: 'Privacy Policy', to: { name: 'privacy' } }]
