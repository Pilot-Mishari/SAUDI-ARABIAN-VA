import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { fetchLiveFlights } from '@/services/liveFlightService'
import type { LiveFlightsState } from '@/types/liveFlights'

// Slower than the 20 s CDN cache on /api/live-flights, so each poll usually gets a fresh copy.
const POLL_MS = 30_000

export function useLiveFlights() {
  const state = shallowRef<LiveFlightsState>({ status: 'loading' })
  let timer: ReturnType<typeof setTimeout> | undefined
  let controller: AbortController | undefined
  let lastPolled = 0

  function stop() {
    clearTimeout(timer)
    controller?.abort()
  }

  async function poll() {
    stop()
    const current = new AbortController()
    controller = current

    try {
      state.value = { status: 'ready', flights: await fetchLiveFlights(current.signal) }
    } catch {
      // Hiding the tab or leaving the page aborts the request; that is not a failure.
      if (current.signal.aborted) return
      state.value = { status: 'error' }
    }

    lastPolled = Date.now()
    if (!current.signal.aborted) timer = setTimeout(poll, POLL_MS)
  }

  // A hidden tab stops polling; on return it refreshes at once if a poll is overdue.
  function onVisibilityChange() {
    if (document.hidden) return stop()
    clearTimeout(timer)
    timer = setTimeout(poll, Math.max(0, lastPolled + POLL_MS - Date.now()))
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', onVisibilityChange)
    if (!document.hidden) poll()
  })

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onVisibilityChange)
    stop()
  })

  return state
}
