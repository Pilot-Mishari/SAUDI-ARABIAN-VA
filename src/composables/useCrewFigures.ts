import { computed, type Ref } from 'vue'
import type { AirlineStatsState, CrewFigure } from '@/types/airlineStats'

const numberFormat = new Intl.NumberFormat('en-GB')

function format(value: number | undefined): string | null {
  return value === undefined ? null : numberFormat.format(value)
}

export function useCrewFigures(airlineStats: Readonly<Ref<AirlineStatsState>>) {
  return computed<CrewFigure[]>(() => {
    const stats = airlineStats.value.status === 'ready' ? airlineStats.value : undefined

    return [
      { id: 'pilots', label: 'Pilots', value: format(stats?.pilotCount) },
      { id: 'distance', label: 'Nautical miles flown', value: format(stats?.distanceFlown) },
    ]
  })
}
