import type { RouteLocationRaw } from 'vue-router'
import { useRoute, useRouter } from 'vue-router'
import { scrollToSection } from '@/router/scroll'
import { sectionFromPath } from '@/router/sections'

export function useSectionReclick() {
  const router = useRouter()
  const route = useRoute()

  // The router ignores navigation to the current URL, so a repeat click on a section link would do nothing.
  return (to: RouteLocationRaw) => {
    const target = router.resolve(to)
    const section = sectionFromPath(target.path)
    if (section && target.fullPath === route.fullPath) scrollToSection(section)
  }
}
