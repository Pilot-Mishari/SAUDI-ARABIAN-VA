import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { fetchRecentFlights } from '@/services/recentFlightService'
import type { RecentFlightsState } from '@/types/recentFlights'

// Matches the server's five-minute cache, so a new landing appears without hammering vAMSYS.
const POLL_MS = 5 * 60_000

export function useRecentFlights() {
  const state = shallowRef<RecentFlightsState>({ status: 'loading' })
  let controller: AbortController | undefined
  let timer: ReturnType<typeof setTimeout> | undefined

  async function load() {
    clearTimeout(timer)
    controller?.abort()
    const current = new AbortController()
    controller = current

    try {
      state.value = { status: 'ready', flights: await fetchRecentFlights(current.signal) }
    } catch {
      // A failed refresh keeps the list already on screen.
      if (!current.signal.aborted && state.value.status !== 'ready') {
        state.value = { status: 'error' }
      }
    }

    if (!current.signal.aborted) timer = setTimeout(load, POLL_MS)
  }

  onMounted(load)

  onBeforeUnmount(() => {
    clearTimeout(timer)
    controller?.abort()
  })

  return state
}
