import { onBeforeUnmount, onMounted, type Ref } from 'vue'

// Publishes an element's height as a root CSS variable so layout elsewhere can clear it.
export function useHeightVar(target: Ref<HTMLElement | null>, name: `--${string}`) {
  let observer: ResizeObserver | undefined

  onMounted(() => {
    const el = target.value
    if (!el) return
    observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty(name, `${el.offsetHeight}px`)
    })
    observer.observe(el)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    document.documentElement.style.removeProperty(name)
  })
}
