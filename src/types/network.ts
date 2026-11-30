export interface GeoPoint {
  latitude: number
  longitude: number
}

export interface NetworkMarker extends GeoPoint {
  // ICAO code; stable across loads.
  id: string
  hub: boolean
}

export interface NetworkArc {
  id: string
  from: GeoPoint
  to: GeoPoint
}

export interface NetworkMapData {
  markers: NetworkMarker[]
  arcs: NetworkArc[]
}

export interface NetworkDestination {
  // ICAO of the city's first airport; stable across loads.
  id: string
  city: string
  // IATA where known, else ICAO; more than one when a city has several airports.
  codes: string[]
}

export interface NetworkSummary {
  destinationCount: number
  countryCount: number
  routeCount: number
  destinations: NetworkDestination[]
  map: NetworkMapData
}

export type NetworkState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; network: NetworkSummary }

export interface NetworkStat {
  id: string
  label: string
  // Formatted for display; null while loading or when its source is unavailable.
  value: string | null
}

export interface Hub {
  icao: string
  city: string
}
