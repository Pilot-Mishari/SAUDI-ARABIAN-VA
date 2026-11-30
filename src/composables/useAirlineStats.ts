import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { fetchAirlineStats } from '@/services/airlineStatsService'
import type { AirlineStatsState } from '@/types/airlineStats'

// Fetched once per visit: the totals move slowly and the CDN holds them for six hours.
export function useAirlineStats() {
  const state = shallowRef<AirlineStatsState>({ status: 'loading' })
  const controller = new AbortController()

  onMounted(async () => {
    try {
      state.value = { status: 'ready', ...(await fetchAirlineStats(controller.signal)) }
    } catch {
      // Leaving the page aborts the request; that is not a failure.
      if (!controller.signal.aborted) state.value = { status: 'error' }
    }
  })

  onBeforeUnmount(() => controller.abort())

  return state
}
