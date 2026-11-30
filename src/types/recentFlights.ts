export interface RecentFlightPilot {
  // Public display name from vAMSYS and null when missing or unreadable.
  name: string | null
  callsign: string
}

export interface RecentFlightAirport {
  icao: string
  city: string
}

export interface RecentFlightTime {
  // ISO 8601 in UTC for the time element.
  datetime: string
  // 24-hour UTC clock as on the live flight ETA.
  label: string
}

export interface RecentFlight {
  // Unique on the page and stable across loads.
  id: string
  // Null when vAMSYS holds no readable flight callsign.
  callsign: string | null
  pilot: RecentFlightPilot
  // Aircraft name as the live flights tile shows it.
  aircraft: string | null
  departure: RecentFlightAirport
  arrival: RecentFlightAirport
  departed: RecentFlightTime
  landed: RecentFlightTime
  // UTC date of the flight that spans two dates when it lands after midnight.
  date: string
}

export type RecentFlightsState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; flights: RecentFlight[] }
