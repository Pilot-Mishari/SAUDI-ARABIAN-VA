import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

export function useInView(target: Ref<Element | null>) {
  const inView = ref(false)
  const seen = ref(false)
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    const el = target.value
    if (!el) return
    observer = new IntersectionObserver(([entry]) => {
      inView.value = entry?.isIntersecting ?? false
      if (inView.value) seen.value = true
    })
    observer.observe(el)
  })

  onBeforeUnmount(() => observer?.disconnect())

  return { inView, seen }
}
