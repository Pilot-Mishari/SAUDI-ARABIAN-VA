import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { useMediaQuery } from '@/composables/useMediaQuery'

// Slow enough to read an airport name as it passes.
const SPEED_PX_PER_S = 30
// Share of each loop spent still at the start, so the text can be read from its first word.
// Must match the 15% hold in MarqueeText's keyframes.
const MARQUEE_HOLD = 0.15

export function useMarquee(
  viewport: Readonly<Ref<HTMLElement | null>>,
  item: Readonly<Ref<HTMLElement | null>>,
) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const viewportWidth = ref(0)
  // Content box only, so the gap added while scrolling never feeds back into the check.
  const itemWidth = ref(0)
  let observer: ResizeObserver | undefined

  onMounted(() => {
    observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === viewport.value) viewportWidth.value = entry.contentRect.width
        if (entry.target === item.value) itemWidth.value = entry.contentRect.width
      }
    })
    if (viewport.value) observer.observe(viewport.value)
    if (item.value) observer.observe(item.value)
  })

  onBeforeUnmount(() => observer?.disconnect())

  const scrolling = computed(
    () => !reducedMotion.value && itemWidth.value > viewportWidth.value + 1,
  )
  // Constant speed whatever the length, with the hold on top.
  const durationSeconds = computed(() => itemWidth.value / SPEED_PX_PER_S / (1 - MARQUEE_HOLD))

  return { scrolling, durationSeconds, reducedMotion }
}
