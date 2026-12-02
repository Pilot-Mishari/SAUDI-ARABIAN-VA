import { z } from 'zod'
import { CallsignSchema, RegistrationSchema, displayName } from './text.js'

// Flights are checked one by one, so a single malformed flight cannot blank the whole list.
export const FlightMapResponseSchema = z.object({
  data: z.array(z.unknown()).max(1000),
})

// Names and registrations are extras: an odd value blanks that field rather than drops the flight.
const optional = <T extends z.ZodType>(schema: T) => schema.nullable().catch(null)
// For fields vAMSYS may leave out entirely as well as null.
const loose = <T extends z.ZodType>(schema: T) => schema.nullable().optional().catch(null)

const AirportSchema = z.object({
  identifier: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{3,4}$/),
  name: optional(displayName(120)),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
})

// Only allowlisted fields are declared. Zod strips the rest, so pilot, route, the other booking
// fields and every aircraft field except name and registration never reach a response. A null
// booking, airport or progress fails the flight, and the service skips it.
export const ApiLiveFlightSchema = z.object({
  booking: z.object({
    callsign: CallsignSchema,
    // The IATA flight number behind the callsign, e.g. SV1440, used for the board's callsign.
    flightNumber: loose(z.string().trim().max(12)),
  }),
  aircraft: optional(
    z.object({
      name: optional(displayName(80)),
      type: loose(displayName(80)),
      registration: optional(RegistrationSchema),
    }),
  ),
  departureAirport: AirportSchema,
  arrivalAirport: AirportSchema,
  progress: z.object({
    routeDistance: z.number().nonnegative(),
    distanceRemaining: z.number().nonnegative().nullable(),
    // Loose on purpose: the endpoint is experimental, so an odd format blanks the time
    // rather than drops the flight.
    estimatedArrivalTime: z.unknown(),
    // Scheduled and actual departure, and the phase, decide the board's time and status.
    std: z.unknown(),
    atd: z.unknown(),
    currentPhase: loose(displayName(40)),
  }),
})

export type ApiLiveFlight = z.infer<typeof ApiLiveFlightSchema>

// vAMSYS sends UTC as "YYYY-MM-DD HH:MM:SS" with no zone marker, as checked against the clock on
// a live flight. ISO 8601 with a zone is accepted too, in case the experimental endpoint changes.
export const ArrivalTimeSchema = z
  .string()
  .transform((value) =>
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value) ? `${value.replace(' ', 'T')}Z` : value,
  )
  .pipe(z.iso.datetime({ offset: true }))

const PlaceSchema = z.strictObject({
  identifier: z.string(),
  name: z.string().nullable(),
  lat: z.number(),
  lon: z.number(),
})

export const LiveFlightStatusSchema = z.enum(['BOARDING', 'DELAYED', 'DEPARTED', 'ARRIVED'])

// Strict on output so nothing beyond the public allowlist can be sent.
export const LiveFlightsSchema = z.strictObject({
  flights: z.array(
    z.strictObject({
      callsign: z.string(),
      aircraft: z.strictObject({
        name: z.string().nullable(),
        type: z.string().nullable(),
        registration: z.string().nullable(),
      }),
      departure: PlaceSchema,
      arrival: PlaceSchema,
      routeDistance: z.number(),
      distanceRemaining: z.number().nullable(),
      progress: z.number().min(0).max(1).nullable(),
      estimatedArrivalTime: z.iso.datetime().nullable(),
      minutesRemaining: z.number().int().nonnegative().nullable(),
      // When the flight is due to leave; null when vAMSYS holds no scheduled time.
      scheduledDeparture: z.iso.datetime().nullable(),
      status: LiveFlightStatusSchema.nullable(),
    }),
  ),
})

export type LiveFlights = z.infer<typeof LiveFlightsSchema>
export type LiveFlight = LiveFlights['flights'][number]
export type LiveFlightStatus = z.infer<typeof LiveFlightStatusSchema>
