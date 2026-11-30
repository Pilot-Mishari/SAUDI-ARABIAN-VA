import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

const REVEAL_SHARE = 0.15

// Fine steps so a section much taller than the screen still crosses a threshold as it scrolls in.
const THRESHOLDS = [0, 0.01, 0.02, 0.05, 0.1, REVEAL_SHARE]

// Flips once, the first time the target is about 15% visible, and never hides it again.
export function useReveal(target: Ref<Element | null>) {
  const revealed = ref(false)
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    const el = target.value
    // Reduced motion, or no observer support, shows content straight away rather than never.
    if (
      !el ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      revealed.value = true
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        // A section taller than the screen can never be 15% visible at once, so 15% of the screen
        // filled by it also counts.
        const shown = entries.some(
          (entry) =>
            entry.isIntersecting &&
            (entry.intersectionRatio >= REVEAL_SHARE ||
              entry.intersectionRect.height >=
                (entry.rootBounds?.height ?? window.innerHeight) * REVEAL_SHARE),
        )
        if (!shown) return
        revealed.value = true
        observer?.disconnect()
      },
      { threshold: THRESHOLDS },
    )
    observer.observe(el)
  })

  onBeforeUnmount(() => observer?.disconnect())

  return revealed
}
