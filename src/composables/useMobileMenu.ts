import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

// Mirrors the breakpoint in SiteHeader.vue where the inline nav takes over.
const DESKTOP_QUERY = '(min-width: 56rem)'

export function useMobileMenu(onEscape?: () => void) {
  const open = ref(false)
  const route = useRoute()
  let desktop: MediaQueryList | undefined

  function close() {
    open.value = false
  }

  function toggle() {
    open.value = !open.value
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !open.value) return
    close()
    onEscape?.()
  }

  // A rotated tablet can cross the breakpoint with the panel open and no way to dismiss it.
  function onBreakpoint(event: MediaQueryListEvent) {
    if (event.matches) close()
  }

  // Locks the page behind the panel so a swipe never scrolls hidden content.
  watch(open, (value) => {
    document.documentElement.style.overflow = value ? 'hidden' : ''
  })

  watch(() => route.fullPath, close)

  onMounted(() => {
    desktop = window.matchMedia(DESKTOP_QUERY)
    desktop.addEventListener('change', onBreakpoint)
    document.addEventListener('keydown', onKeydown)
  })

  onBeforeUnmount(() => {
    desktop?.removeEventListener('change', onBreakpoint)
    document.removeEventListener('keydown', onKeydown)
    document.documentElement.style.overflow = ''
  })

  return { open, toggle, close }
}
