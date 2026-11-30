import { onBeforeUnmount, onMounted, ref } from 'vue'

export function useMediaQuery(query: string) {
  const list = window.matchMedia(query)
  const matches = ref(list.matches)

  function onChange(event: MediaQueryListEvent) {
    matches.value = event.matches
  }

  onMounted(() => list.addEventListener('change', onChange))
  onBeforeUnmount(() => list.removeEventListener('change', onChange))

  return matches
}
