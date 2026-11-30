import * as z from 'zod/mini'
import { formatUtcTime } from '@/services/liveFlightService'
import { cityFor } from '@/services/networkService'
import type { RecentFlight } from '@/types/recentFlights'

const ENDPOINT = '/api/recent-flights'

const CallsignSchema = z.string().check(z.regex(/^[A-Z0-9]{2,10}$/))

const PlaceSchema = z.strictObject({
  icao: z.string().check(z.regex(/^[A-Z0-9]{4}$/)),
  name: z.nullable(z.string().check(z.minLength(1), z.maxLength(120))),
})

const ResponseSchema = z.strictObject({
  flights: z.array(
    z.strictObject({
      callsign: z.nullable(CallsignSchema),
      pilot: z.strictObject({
        name: z.nullable(z.string().check(z.minLength(1), z.maxLength(80))),
        callsign: CallsignSchema,
      }),
      aircraft: z.strictObject({
        name: z.nullable(z.string().check(z.minLength(1), z.maxLength(80))),
        registration: z.nullable(z.string().check(z.regex(/^[A-Z0-9-]{2,10}$/))),
      }),
      departure: PlaceSchema,
      arrival: PlaceSchema,
      departureTime: z.iso.datetime(),
      landingTime: z.iso.datetime(),
    }),
  ),
})

type ApiRecentFlight = z.infer<typeof ResponseSchema>['flights'][number]

// UTC like the times beside it so an overnight flight reads as two dates.
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

function toRecentFlight(flight: ApiRecentFlight): RecentFlight {
  return {
    // A pilot cannot land twice at the same moment so this never repeats.
    id: `${flight.pilot.callsign}-${flight.landingTime}`,
    callsign: flight.callsign,
    pilot: { name: flight.pilot.name, callsign: flight.pilot.callsign },
    aircraft: flight.aircraft.name,
    departure: { icao: flight.departure.icao, city: cityFor(flight.departure) },
    arrival: { icao: flight.arrival.icao, city: cityFor(flight.arrival) },
    departed: { datetime: flight.departureTime, label: formatUtcTime(flight.departureTime) },
    landed: { datetime: flight.landingTime, label: formatUtcTime(flight.landingTime) },
    date: dateFormat.formatRange(new Date(flight.departureTime), new Date(flight.landingTime)),
  }
}

// Kept in the server's order with the newest landing first.
export async function fetchRecentFlights(signal: AbortSignal): Promise<RecentFlight[]> {
  const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' }, signal })
  if (!res.ok) throw new Error(`Recent flights request failed with HTTP ${res.status}`)

  const result = ResponseSchema.safeParse(await res.json())
  if (!result.success) throw new Error('Recent flights response failed validation')

  return result.data.flights.map(toRecentFlight)
}
