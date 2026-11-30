import { z } from 'zod'
import { ApiPilotSchema } from './crew.js'
import { CallsignSchema, RegistrationSchema, displayName } from './text.js'

// Parsed to epoch milliseconds so an impossible date fails the flight rather than the response.
const TimeSchema = z.iso
  .datetime({ offset: true })
  .transform((value) => Date.parse(value))
  .pipe(z.number())

// Only join ids and allowlisted fields are declared so scores and staff notes are stripped on arrival.
export const ApiPirepSchema = z.object({
  pilot_id: z.number().int().positive(),
  departure_airport_id: z.number().int().positive(),
  arrival_airport_id: z.number().int().positive(),
  fleet_id: z.number().int().positive().nullable().catch(null),
  aircraft_id: z.number().int().positive().nullable().catch(null),
  callsign: CallsignSchema.nullable().catch(null),
  status: z.string(),
  // Takeoff rather than off-blocks so the times match when the flight was airborne.
  departure_time: TimeSchema,
  landing_time: TimeSchema,
})

export type ApiPirep = z.infer<typeof ApiPirepSchema>

// The crew list's standing fields decide whose flights may be shown.
export const ApiFlightPilotSchema = ApiPilotSchema.extend({
  id: z.number().int().positive(),
})

export type ApiFlightPilot = z.infer<typeof ApiFlightPilotSchema>

// Name and registration match what the live flights tile shows for the same airframe.
export const ApiFlownAircraftSchema = z.object({
  id: z.number().int().positive(),
  name: displayName(80).nullable().catch(null),
  registration: RegistrationSchema.nullable().catch(null),
})

export type ApiFlownAircraft = z.infer<typeof ApiFlownAircraftSchema>

const PlaceSchema = z.strictObject({
  icao: z.string(),
  name: z.string().nullable(),
})

// Strict on output so nothing beyond the public allowlist can be sent.
export const RecentFlightsSchema = z.strictObject({
  flights: z.array(
    z.strictObject({
      callsign: z.string().nullable(),
      pilot: z.strictObject({
        name: z.string().nullable(),
        callsign: z.string(),
      }),
      aircraft: z.strictObject({
        name: z.string().nullable(),
        registration: z.string().nullable(),
      }),
      departure: PlaceSchema,
      arrival: PlaceSchema,
      departureTime: z.iso.datetime(),
      landingTime: z.iso.datetime(),
    }),
  ),
})

export type RecentFlights = z.infer<typeof RecentFlightsSchema>
export type RecentFlight = RecentFlights['flights'][number]
