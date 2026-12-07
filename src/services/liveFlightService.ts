import * as z from 'zod/mini'
import type { LiveFlight } from '@/types/liveFlights'

const ENDPOINT = '/api/live-flights'

const PlaceSchema = z.strictObject({
  identifier: z.string().check(z.regex(/^[A-Z0-9]{3,4}$/)),
  name: z.nullable(z.string().check(z.minLength(1), z.maxLength(120))),
  lat: z.number(),
  lon: z.number(),
})

const ResponseSchema = z.strictObject({
  flights: z.array(
    z.strictObject({
      callsign: z.string().check(z.regex(/^[A-Z0-9]{2,10}$/)),
      aircraft: z.strictObject({
        name: z.nullable(z.string().check(z.minLength(1), z.maxLength(80))),
        type: z.nullable(z.string().check(z.minLength(1), z.maxLength(80))),
        registration: z.nullable(z.string().check(z.regex(/^[A-Z0-9-]{2,10}$/))),
      }),
      departure: PlaceSchema,
      arrival: PlaceSchema,
      routeDistance: z.number().check(z.nonnegative()),
      distanceRemaining: z.nullable(z.number().check(z.nonnegative())),
      progress: z.nullable(z.number().check(z.gte(0), z.lte(1))),
      estimatedArrivalTime: z.nullable(z.iso.datetime()),
      minutesRemaining: z.nullable(z.int().check(z.nonnegative())),
      scheduledDeparture: z.nullable(z.iso.datetime()),
      status: z.nullable(z.enum(['BOARDING', 'DELAYED', 'DEPARTED', 'ARRIVED'])),
    }),
  ),
})

type ApiLiveFlight = z.infer<typeof ResponseSchema>['flights'][number]

const distanceFormat = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 })

// Aviation runs on UTC, so every visitor reads the same clock as the pilots.
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC',
})

// Shared with recent flights so every time on the live flights card reads the same way.
export function formatUtcTime(iso: string): string {
  return timeFormat.format(new Date(iso))
}

function formatDuration(minutes: number): string {
  if (minutes < 1) return '< 1 min'
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}

function toLiveFlight(flight: ApiLiveFlight): Omit<LiveFlight, 'id'> {
  const eta = flight.estimatedArrivalTime
  return {
    callsign: flight.callsign,
    aircraft: {
      name: flight.aircraft.name,
      type: flight.aircraft.type,
      registration: flight.aircraft.registration,
    },
    departure: { identifier: flight.departure.identifier, name: flight.departure.name },
    arrival: { identifier: flight.arrival.identifier, name: flight.arrival.name },
    progressPercent: flight.progress === null ? null : Math.round(flight.progress * 100),
    distanceRemainingLabel:
      flight.distanceRemaining === null
        ? null
        : `${distanceFormat.format(flight.distanceRemaining)} nm`,
    timeRemainingLabel:
      flight.minutesRemaining === null ? null : formatDuration(flight.minutesRemaining),
    estimatedArrival: eta === null ? null : { datetime: eta, label: `${formatUtcTime(eta)} UTC` },
    scheduledDeparture: flight.scheduledDeparture,
    status: flight.status,
  }
}

// Callsigns are not guaranteed unique, and each row needs a stable key across polls.
function withIds(flights: Omit<LiveFlight, 'id'>[]): LiveFlight[] {
  const seen = new Map<string, number>()
  return flights.map((flight) => {
    const key = `${flight.callsign}-${flight.departure.identifier}-${flight.arrival.identifier}`
    const count = (seen.get(key) ?? 0) + 1
    seen.set(key, count)
    return { ...flight, id: count === 1 ? key : `${key}-${count}` }
  })
}

export async function fetchLiveFlights(signal: AbortSignal): Promise<LiveFlight[]> {
  const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' }, signal })
  if (!res.ok) throw new Error(`Live flights request failed with HTTP ${res.status}`)

  const result = ResponseSchema.safeParse(await res.json())
  if (!result.success) throw new Error('Live flights response failed validation')

  return withIds(result.data.flights.map(toLiveFlight))
}
