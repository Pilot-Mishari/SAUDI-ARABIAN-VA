import { computed, type Ref } from 'vue'
import type { FleetState } from '@/types/fleet'
import type { LiveFlightsState } from '@/types/liveFlights'
import type { NetworkStat, NetworkState } from '@/types/network'

const numberFormat = new Intl.NumberFormat('en-GB')

function format(value: number | undefined): string | null {
  return value === undefined ? null : numberFormat.format(value)
}

// Each figure follows its own source, so one failing endpoint blanks only its own tile.
export function useNetworkStats(
  network: Readonly<Ref<NetworkState>>,
  fleet: Readonly<Ref<FleetState>>,
  liveFlights: Readonly<Ref<LiveFlightsState>>,
) {
  return computed<NetworkStat[]>(() => {
    const summary = network.value.status === 'ready' ? network.value.network : undefined
    const aircraft = fleet.value.status === 'ready' ? fleet.value.total : undefined
    const flying =
      liveFlights.value.status === 'ready' ? liveFlights.value.flights.length : undefined

    return [
      { id: 'destinations', label: 'Destinations', value: format(summary?.destinationCount) },
      { id: 'countries', label: 'Countries', value: format(summary?.countryCount) },
      { id: 'routes', label: 'Routes', value: format(summary?.routeCount) },
      { id: 'aircraft', label: 'Aircraft', value: format(aircraft) },
      { id: 'flying', label: 'Flying now', value: format(flying) },
    ]
  })
}
