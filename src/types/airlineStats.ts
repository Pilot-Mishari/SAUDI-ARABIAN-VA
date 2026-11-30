export interface AirlineStats {
  // Pilots on the roster now.
  pilotCount: number
  // Nautical miles, all time.
  distanceFlown: number
}

export type AirlineStatsState =
  { status: 'loading' } | { status: 'error' } | ({ status: 'ready' } & AirlineStats)

export interface CrewFigure {
  id: string
  label: string
  // Formatted for display; null while loading or when the stats are unavailable.
  value: string | null
}
