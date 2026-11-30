import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { fetchCrew } from '@/services/crewService'
import type { CrewState } from '@/types/crew'

// Fetched once per visit: ranks change rarely and the CDN holds the list for an hour.
export function useCrew() {
  const state = shallowRef<CrewState>({ status: 'loading' })
  const controller = new AbortController()

  onMounted(async () => {
    try {
      state.value = { status: 'ready', groups: await fetchCrew(controller.signal) }
    } catch {
      // Leaving the page aborts the request; that is not a failure.
      if (!controller.signal.aborted) state.value = { status: 'error' }
    }
  })

  onBeforeUnmount(() => controller.abort())

  return state
}
