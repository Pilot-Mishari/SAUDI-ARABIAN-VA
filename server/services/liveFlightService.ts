import { memoise } from '../cache.js'
import { describeIssues, parseOrThrow } from '../errors.js'
import {
  ApiLiveFlightSchema,
  ArrivalTimeSchema,
  FlightMapResponseSchema,
  LiveFlightsSchema,
  type ApiLiveFlight,
  type LiveFlight,
  type LiveFlightStatus,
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

function toApiTime(value: unknown): string | null {
  const result = ArrivalTimeSchema.safeParse(value)
  if (!result.success) return null
  // A well-formed but impossible date must blank the time, not throw and fail the response.
  const time = Date.parse(result.data)
  return Number.isNaN(time) ? null : new Date(time).toISOString()
}

// vAMSYS names the phase rather than sending a flag per milestone. The patterns cover the
// labels Pegasus reports (Boarding, Pushback, Taxi, Climbing, Cruising, Descending, Landing…)
// without claiming a state for an unknown label. A bare "Taxi" can be the outbound taxi, so it
// only counts as arrived once there is no distance left to the arrival airport.
const LANDED_PHASE = /land|arriv|unload|park|shut|deboard|gate/i
const TAXI_PHASE = /taxi/i
const AIRBORNE_PHASE = /climb|cruis|descen|approach|enroute|takeoff|depart/i
const PREFLIGHT_PHASE = /schedul|preflight|pre-flight|pending/i

// Board callsigns always start SV; the number itself comes from vAMSYS, never a list here.
function toCallsign(flightNumber: string | null, callsign: string): string {
  const number = flightNumber?.match(/\d+/)?.[0] ?? callsign.match(/\d+/)?.[0]
  return number ? `SV${number}` : callsign
}

function toPhase(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const phase = value.trim()
  return phase.length > 0 && phase.length <= 40 ? phase : null
}

// BOARDING covers a loaded, tracked aircraft still on the ground; DELAYED only applies when it is
// not loaded, so it never overrides BOARDING. ARRIVED wins once touchdown or taxi-in is reported.
function toStatus(
  phase: string | null,
  departedAt: string | null,
  scheduledDeparture: string | null,
  distanceRemaining: number | null,
  now: number,
): LiveFlightStatus | null {
  if (phase !== null && LANDED_PHASE.test(phase)) return 'ARRIVED'
  if (phase !== null && TAXI_PHASE.test(phase) && distanceRemaining === 0) return 'ARRIVED'
  if (departedAt !== null || (phase !== null && AIRBORNE_PHASE.test(phase))) return 'DEPARTED'
  if (phase !== null && !PREFLIGHT_PHASE.test(phase)) return 'BOARDING'
  if (scheduledDeparture !== null && Date.parse(scheduledDeparture) <= now) return 'DELAYED'
  return null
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
  const estimatedArrivalTime = toApiTime(progress.estimatedArrivalTime)
  const scheduledDeparture = toApiTime(progress.std)
  const departedAt = toApiTime(progress.atd)
  const phase = toPhase(progress.currentPhase)
  return {
    callsign: toCallsign(booking.flightNumber ?? null, booking.callsign),
    aircraft: {
      name: aircraft?.name ?? null,
      type: aircraft?.type ?? null,
      registration: aircraft?.registration ?? null,
    },
    departure: toPlace(departureAirport),
    arrival: toPlace(arrivalAirport),
    routeDistance: progress.routeDistance,
    distanceRemaining: progress.distanceRemaining,
    progress: toProgress(progress.routeDistance, progress.distanceRemaining),
    estimatedArrivalTime,
    minutesRemaining: toMinutesRemaining(estimatedArrivalTime, now),
    scheduledDeparture,
    status: toStatus(phase, departedAt, scheduledDeparture, progress.distanceRemaining, now),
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
