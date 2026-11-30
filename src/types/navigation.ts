import type { RouteLocationRaw } from 'vue-router'

export interface RouteNavItem {
  label: string
  to: RouteLocationRaw
  variant?: undefined
}

// Stays on-site so new pilots read the joining steps before the Join page hands them to vAMSYS.
export interface CtaNavItem {
  label: string
  to: RouteLocationRaw
  variant: 'cta'
}

export type NavItem = RouteNavItem | CtaNavItem
