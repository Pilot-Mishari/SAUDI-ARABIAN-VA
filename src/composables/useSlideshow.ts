import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import { useMediaQuery } from '@/composables/useMediaQuery'

export type SlideDirection = 'next' | 'prev'

export function useSlideshow<T extends { id: string }>(
  items: Readonly<Ref<T[]>>,
  intervalMs: number,
) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const selected = ref(0)
  const direction = ref<SlideDirection>('next')
  // Visitors who ask for less motion start paused; everyone can still step through by hand.
  const playing = ref(!reducedMotion.value)
  const hovered = ref(false)
  let timer: ReturnType<typeof setInterval> | undefined

  const count = computed(() => items.value.length)
  const current = computed(() => items.value[selected.value])
  const position = computed(() => selected.value + 1)
  const rotating = computed(() => playing.value && !hovered.value && count.value > 1)

  // Polls add and remove flights; stay on the same one while it is still in the list.
  watch(items, (next, previous) => {
    const id = previous[selected.value]?.id
    const found = next.findIndex((item) => item.id === id)
    selected.value = found === -1 ? Math.min(selected.value, Math.max(0, next.length - 1)) : found
  })

  watch(reducedMotion, (reduce) => {
    if (reduce) playing.value = false
  })

  function step(by: 1 | -1) {
    if (count.value < 2) return
    direction.value = by === 1 ? 'next' : 'prev'
    selected.value = (selected.value + by + count.value) % count.value
  }

  function restart() {
    clearInterval(timer)
    timer = setInterval(() => {
      if (rotating.value && !document.hidden) step(1)
    }, intervalMs)
  }

  // Moving by hand restarts the clock, so an automatic turn never follows straight after.
  function next() {
    step(1)
    restart()
  }

  function prev() {
    step(-1)
    restart()
  }

  function toggle() {
    playing.value = !playing.value
    restart()
  }

  // The pointer holds the current slide only while it is over the slideshow.
  function hover(on: boolean) {
    hovered.value = on
    if (!on) restart()
  }

  // Keyboard focus stops rotation until the play button is pressed, so it never moves under a
  // keyboard user. Mouse clicks do not count, or pressing play would stop it again at once.
  function onFocusIn(event: FocusEvent) {
    if (event.target instanceof Element && event.target.matches(':focus-visible')) {
      playing.value = false
    }
  }

  onMounted(restart)
  onBeforeUnmount(() => clearInterval(timer))

  return { current, position, count, direction, playing, next, prev, toggle, hover, onFocusIn }
}
