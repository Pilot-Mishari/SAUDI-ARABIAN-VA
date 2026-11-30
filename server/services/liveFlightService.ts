import { memoise } from '../cache.js'
import { describeIssues, parseOrThrow } from '../errors.js'
import {
  ApiLiveFlightSchema,
  ArrivalTimeSchema,
  FlightMapResponseSchema,
  LiveFlightsSchema,
  type ApiLiveFlight,
  type LiveFlight,
  type LiveFlights,
} from '../schemas/liveFlights.js'
import { getJson } from '../vamsys/client.js'

// The CDN cache is per region; this lets regional misses on a warm instance share one vAMSYS call.
const MEMO_MS = 15_000
// Back off after a failure so an outage is not hammered against the airline-wide rate limit.
const BACKOFF_MS = 10_000

function toProgress(routeDistance: number, distanceRemaining: number | null): number | null {
  if (routeDistance === 0 || distanceRemaining === null) return null
  return Math.min(1, Math.max(0, 1 - distanceRemaining / routeDistance))
}

function toArrivalTime(value: unknown): string | null {
  const result = ArrivalTimeSchema.safeParse(value)
  if (!result.success) return null
  // A well-formed but impossible date must blank the time, not throw and fail the response.
  const time = Date.parse(result.data)
  return Number.isNaN(time) ? null : new Date(time).toISOString()
}

// Derived from the arrival estimate so the time left always agrees with the ETA shown beside it.
function toMinutesRemaining(arrivalTime: string | null, now: number): number | null {
  if (arrivalTime === null) return null
  return Math.max(0, Math.round((Date.parse(arrivalTime) - now) / 60_000))
}

// Public-field allowlist: every output field is copied by name. Never spread API objects here.
function toPlace(airport: ApiLiveFlight['departureAirport']) {
  return {
    identifier: airport.identifier,
    name: airport.name,
    lat: airport.lat,
    lon: airport.lon,
  }
}

function toLiveFlight(
  { booking, aircraft, departureAirport, arrivalAirport, progress }: ApiLiveFlight,
  now: number,
) {
  const estimatedArrivalTime = toArrivalTime(progress.estimatedArrivalTime)
  return {
    callsign: booking.callsign,
    aircraft: {
      name: aircraft?.name ?? null,
      registration: aircraft?.registration ?? null,
    },
    departure: toPlace(departureAirport),
    arrival: toPlace(arrivalAirport),
    routeDistance: progress.routeDistance,
    distanceRemaining: progress.distanceRemaining,
    progress: toProgress(progress.routeDistance, progress.distanceRemaining),
    estimatedArrivalTime,
    minutesRemaining: toMinutesRemaining(estimatedArrivalTime, now),
  }
}

async function load(): Promise<LiveFlights> {
  const { data } = parseOrThrow(FlightMapResponseSchema, await getJson('flightMap'), 'Flight map')
  const now = Date.now()
  const flights: LiveFlight[] = []
  let skipped = 0
  let firstIssue = ''
  let unreadableTimes = 0

  for (const item of data) {
    const result = ApiLiveFlightSchema.safeParse(item)
    if (!result.success) {
      skipped++
      firstIssue ||= describeIssues(result.error)
      continue
    }
    const flight = toLiveFlight(result.data, now)
    if (flight.estimatedArrivalTime === null && result.data.progress.estimatedArrivalTime != null) {
      unreadableTimes++
    }
    flights.push(flight)
  }

  // Counts, paths and codes only, so no pilot data reaches the logs.
  if (skipped > 0) {
    console.warn(`live-flights: skipped ${skipped} of ${data.length} flights (${firstIssue})`)
  }
  if (unreadableTimes > 0) {
    console.warn(`live-flights: ${unreadableTimes} arrival times were not ISO 8601`)
  }

  flights.sort((a, b) => a.callsign.localeCompare(b.callsign))
  return parseOrThrow(LiveFlightsSchema, { flights }, 'Output')
}

export const getLiveFlights = memoise(load, { freshMs: MEMO_MS, backoffMs: BACKOFF_MS })
