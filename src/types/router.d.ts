import 'vue-router'

export {}

declare module 'vue-router' {
  interface RouteMeta {
    /** Header floats over a full-bleed hero instead of sitting above the content. */
    fullBleedHero?: boolean
  }
}
