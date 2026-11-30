import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { fetchEvents } from '@/services/eventService'
import type { EventsState } from '@/types/events'

// Fetched once per visit: events are announced days ahead and the CDN holds them for 15 minutes.
export function useEvents() {
  const state = shallowRef<EventsState>({ status: 'loading' })
  const controller = new AbortController()

  onMounted(async () => {
    try {
      state.value = { status: 'ready', events: await fetchEvents(controller.signal) }
    } catch {
      // Leaving the page aborts the request; that is not a failure.
      if (!controller.signal.aborted) state.value = { status: 'error' }
    }
  })

  onBeforeUnmount(() => controller.abort())

  return state
}
