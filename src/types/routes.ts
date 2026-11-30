export interface Airport {
  icao: string
  iata: string | null
  // Null when vAMSYS holds no clean display name.
  name: string | null
  latitude: number
  longitude: number
}

// One entry per direction flown; endpoints are ICAO codes into RouteNetwork.airports.
export interface Route {
  departure: string
  arrival: string
}

export interface RouteNetwork {
  airports: Airport[]
  routes: Route[]
}
