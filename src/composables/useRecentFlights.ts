import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { fetchRecentFlights } from '@/services/recentFlightService'
import type { RecentFlightsState } from '@/types/recentFlights'

// Fetched once per visit since the CDN holds the list for five minutes.
export function useRecentFlights() {
  const state = shallowRef<RecentFlightsState>({ status: 'loading' })
  const controller = new AbortController()

  onMounted(async () => {
    try {
      state.value = { status: 'ready', flights: await fetchRecentFlights(controller.signal) }
    } catch {
      // Leaving the page aborts the request and that is not a failure.
      if (!controller.signal.aborted) state.value = { status: 'error' }
    }
  })

  onBeforeUnmount(() => controller.abort())

  return state
}
