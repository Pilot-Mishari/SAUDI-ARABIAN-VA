import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

// True while the element's content runs past its box, so a clamp only offers "See more" when it
// is actually hiding something.
export function useOverflow(target: Readonly<Ref<HTMLElement | null>>) {
  const overflowing = ref(false)
  let observer: ResizeObserver | undefined

  function check() {
    const el = target.value
    if (!el) return
    overflowing.value = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1
  }

  onMounted(() => {
    const el = target.value
    if (!el) return
    observer = new ResizeObserver(check)
    observer.observe(el)
    // Sora loading changes the text's width without resizing the box.
    document.fonts.ready.then(check)
  })

  onBeforeUnmount(() => observer?.disconnect())

  return overflowing
}
