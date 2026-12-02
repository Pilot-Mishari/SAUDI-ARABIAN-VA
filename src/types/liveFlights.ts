export interface LiveFlightAirport {
  identifier: string
  name: string | null
}

export interface LiveFlightAircraft {
  name: string | null
  type: string | null
  registration: string | null
}

export type LiveFlightStatus = 'BOARDING' | 'DELAYED' | 'DEPARTED' | 'ARRIVED'

export interface LiveFlightArrival {
  datetime: string
  label: string
}

export interface LiveFlight {
  id: string
  callsign: string
  aircraft: LiveFlightAircraft
  departure: LiveFlightAirport
  arrival: LiveFlightAirport
  // Whole per cent from the API's 0–1 progress; null when vAMSYS gives no distance to go.
  progressPercent: number | null
  distanceRemainingLabel: string | null
  timeRemainingLabel: string | null
  estimatedArrival: LiveFlightArrival | null
  // Scheduled departure from the flight plan; null when vAMSYS gives none.
  scheduledDeparture: string | null
  status: LiveFlightStatus | null
}

export type LiveFlightsState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; flights: LiveFlight[] }
