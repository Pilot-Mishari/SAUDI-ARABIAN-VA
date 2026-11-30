import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { fetchFleet } from '@/services/fleetService'
import type { FleetState } from '@/types/fleet'

// Fetched once per page load; the CDN holds it for about 20 s, so a refresh shows fleet changes.
export function useFleet() {
  const state = shallowRef<FleetState>({ status: 'loading' })
  const controller = new AbortController()

  onMounted(async () => {
    try {
      state.value = { status: 'ready', ...(await fetchFleet(controller.signal)) }
    } catch {
      // Leaving the page aborts the request; that is not a failure.
      if (!controller.signal.aborted) state.value = { status: 'error' }
    }
  })

  onBeforeUnmount(() => controller.abort())

  return state
}
