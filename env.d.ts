/// <reference types="vite/client" />

declare module '*.md' {
  import type { DefineComponent } from 'vue'

  // Each frontmatter key is a named export; untyped at build time, so services validate before use.
  export const title: unknown
  export const lastUpdated: unknown
  const component: DefineComponent
  export default component
}
