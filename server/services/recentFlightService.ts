import { memoise } from '../cache.js'
import { parseEach, parseOrThrow } from '../errors.js'
import { CursorPageSchema } from '../schemas/page.js'
import {
  ApiFlightPilotSchema,
  ApiFlownAircraftSchema,
  ApiPirepSchema,
  RecentFlightsSchema,
  type ApiFlightPilot,
  type ApiFlownAircraft,
  type ApiPirep,
  type RecentFlight,
  type RecentFlights,
} from '../schemas/recentFlights.js'
import { ApiAirportSchema, type ApiAirport } from '../schemas/routes.js'
import { getAllPages, getJson } from '../vamsys/client.js'
import { isActive } from './crewService.js'

// Just under the CDN time so regional misses on a warm instance share one load.
const MEMO_MS = 4 * 60_000
// Back off after a failure so an outage is not hammered against the airline-wide rate limit.
const BACKOFF_MS = 60_000
// The board shows the last few days of landings, newest first.
const MAX_FLIGHTS = 10
const RECENT_WINDOW_MS = 4 * 24 * 60 * 60_000

interface Joined {
  pirep: ApiPirep
  pilot: ApiFlightPilot
  departure: ApiAirport
  arrival: ApiAirport
}

function byId<T extends { id: number }>(items: T[]): Map<number, T> {
  return new Map(items.map((item) => [item.id, item]))
}

// Only fleets on the list are fetched so a load costs at most one call per flight shown.
async function loadAircraft(flights: Joined[]): Promise<Map<number, ApiFlownAircraft>> {
  const fleetIds = new Set(flights.map(({ pirep }) => pirep.fleet_id).filter((id) => id !== null))
  const aircraft = new Map<number, ApiFlownAircraft>()
  // One fleet at a time so a load never bursts against the rate limit.
  for (const fleetId of fleetIds) {
    const listed = await getAllPages('fleetAircraft', fleetId)
    for (const item of parseEach(ApiFlownAircraftSchema, listed, 'fleet aircraft')) {
      aircraft.set(item.id, item)
    }
  }
  return aircraft
}

// Every output field is copied by name so no API object is ever spread into a response.
function toPlace(airport: ApiAirport) {
  return { icao: airport.icao, name: airport.name }
}

function toFlight(
  { pirep, pilot, departure, arrival }: Joined,
  aircraft: ApiFlownAircraft | undefined,
): RecentFlight {
  return {
    callsign: pirep.callsign,
    pilot: { name: pilot.name, callsign: pilot.username },
    aircraft: { name: aircraft?.name ?? null, registration: aircraft?.registration ?? null },
    departure: toPlace(departure),
    arrival: toPlace(arrival),
    departureTime: new Date(pirep.departure_time).toISOString(),
    landingTime: new Date(pirep.landing_time).toISOString(),
  }
}

async function load(): Promise<RecentFlights> {
  const { data } = parseOrThrow(CursorPageSchema, await getJson('pireps'), 'PIREPs')
  // Pending and rejected flights can still be struck off so only accepted ones are shown.
  const since = Date.now() - RECENT_WINDOW_MS
  const pireps = parseEach(ApiPirepSchema, data, 'pireps')
    .filter((pirep) => pirep.status === 'accepted' && pirep.landing_time >= since)
    .sort((a, b) => b.landing_time - a.landing_time)

  const pilots = byId(
    parseEach(ApiFlightPilotSchema, await getAllPages('pilots'), 'pilots').filter(isActive),
  )
  const airports = byId(parseEach(ApiAirportSchema, await getAllPages('airports'), 'airports'))

  const joined: Joined[] = []
  let unplaced = 0
  for (const pirep of pireps) {
    if (joined.length === MAX_FLIGHTS) break
    const pilot = pilots.get(pirep.pilot_id)
    // Pilots kept off the crew list keep their flights off this one too.
    if (!pilot) continue
    const departure = airports.get(pirep.departure_airport_id)
    const arrival = airports.get(pirep.arrival_airport_id)
    if (!departure || !arrival) {
      unplaced++
      continue
    }
    joined.push({ pirep, pilot, departure, arrival })
  }

  if (unplaced > 0) console.warn(`recent-flights: skipped ${unplaced} with an unknown airport`)
  // A quiet four days is a real result: the board still has its live flights to show.
  if (joined.length === 0) return parseOrThrow(RecentFlightsSchema, { flights: [] }, 'Output')

  const aircraft = await loadAircraft(joined)
  const flights = joined.map((flight) =>
    toFlight(
      flight,
      flight.pirep.aircraft_id === null ? undefined : aircraft.get(flight.pirep.aircraft_id),
    ),
  )
  return parseOrThrow(RecentFlightsSchema, { flights }, 'Output')
}

export const getRecentFlights = memoise(load, { freshMs: MEMO_MS, backoffMs: BACKOFF_MS })
