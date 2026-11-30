import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { fetchNetwork } from '@/services/networkService'
import type { NetworkState } from '@/types/network'

// Fetched once per visit: the route network changes rarely and the CDN holds it for an hour.
export function useNetwork() {
  const state = shallowRef<NetworkState>({ status: 'loading' })
  const controller = new AbortController()

  onMounted(async () => {
    try {
      state.value = { status: 'ready', network: await fetchNetwork(controller.signal) }
    } catch {
      // Leaving the page aborts the request; that is not a failure.
      if (!controller.signal.aborted) state.value = { status: 'error' }
    }
  })

  onBeforeUnmount(() => controller.abort())

  return state
}
