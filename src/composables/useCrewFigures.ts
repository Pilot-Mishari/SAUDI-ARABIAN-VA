import { computed, type Ref } from 'vue'
import type { AirlineStatsState, CrewFigure } from '@/types/airlineStats'
import type { CrewState } from '@/types/crew'

const numberFormat = new Intl.NumberFormat('en-GB')

function format(value: number | undefined): string | null {
  return value === undefined ? null : numberFormat.format(value)
}

export function useCrewFigures(
  airlineStats: Readonly<Ref<AirlineStatsState>>,
  crew: Readonly<Ref<CrewState>>,
) {
  return computed<CrewFigure[]>(() => {
    const stats = airlineStats.value.status === 'ready' ? airlineStats.value : undefined
    const groups = crew.value.status === 'ready' ? crew.value.groups : []
    // The roster's own total keeps the rank breakdown adding up when both sources are loaded.
    const rosterTotal = groups.reduce((total, group) => total + group.members.length, 0)

    return [
      {
        id: 'pilots',
        label: 'Pilots',
        value: groups.length > 0 ? format(rosterTotal) : format(stats?.pilotCount),
      },
      { id: 'distance', label: 'Nautical miles flown', value: format(stats?.distanceFlown) },
      ...groups.map((group) => ({
        id: group.id,
        label: group.label,
        value: format(group.members.length),
      })),
    ]
  })
}
