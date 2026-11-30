import { memoise } from '../cache.js'
import { SafeError, parseEach, parseOrThrow } from '../errors.js'
import {
  ApiAirportSchema,
  ApiRouteSchema,
  RouteNetworkSchema,
  type ApiAirport,
  type NetworkAirport,
  type NetworkRoute,
  type RouteNetwork,
} from '../schemas/routes.js'
import { getAllPages } from '../vamsys/client.js'

// The network changes rarely and each load costs several pages, so a warm instance reuses it.
const MEMO_MS = 30 * 60_000
// Back off after a failure so an outage is not hammered against the airline-wide rate limit.
const BACKOFF_MS = 60_000

// Public-field allowlist: every output field is copied by name. Never spread API objects here.
function toAirport(airport: ApiAirport): NetworkAirport {
  return {
    icao: airport.icao,
    iata: airport.iata,
    name: airport.name,
    latitude: airport.latitude,
    longitude: airport.longitude,
  }
}

async function load(): Promise<RouteNetwork> {
  const apiAirports = parseEach(ApiAirportSchema, await getAllPages('airports'), 'airports')
  const apiRoutes = parseEach(ApiRouteSchema, await getAllPages('routes'), 'routes')
  const byId = new Map(apiAirports.map((airport) => [airport.id, toAirport(airport)]))
  const airports = new Map<string, NetworkAirport>()
  const routes = new Map<string, NetworkRoute>()
  let unplaced = 0

  for (const route of apiRoutes) {
    if (route.hidden) continue
    const departure = byId.get(route.departure_id)
    const arrival = byId.get(route.arrival_id)
    // A skipped airport takes its routes with it rather than failing the whole network.
    if (!departure || !arrival) {
      unplaced++
      continue
    }
    // Only airports on a visible route are published.
    airports.set(departure.icao, departure)
    airports.set(arrival.icao, arrival)
    // Several flights on one city pair count once in each direction.
    routes.set(`${departure.icao}-${arrival.icao}`, {
      departure: departure.icao,
      arrival: arrival.icao,
    })
  }

  if (unplaced > 0) console.warn(`routes: skipped ${unplaced} with an unplaceable airport`)
  // An empty network is far likelier to be an API fault than a real wipe; failing keeps the CDN's
  // stale copy on screen.
  if (routes.size === 0) throw new SafeError('no visible routes returned')

  return parseOrThrow(
    RouteNetworkSchema,
    {
      airports: [...airports.values()].sort((a, b) => a.icao.localeCompare(b.icao)),
      routes: [...routes.values()].sort(
        (a, b) => a.departure.localeCompare(b.departure) || a.arrival.localeCompare(b.arrival),
      ),
    },
    'Output',
  )
}

export const getRouteNetwork = memoise(load, { freshMs: MEMO_MS, backoffMs: BACKOFF_MS })
