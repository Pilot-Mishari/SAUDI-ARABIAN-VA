import { z } from 'zod'
import { displayName } from './text.js'

const IcaoSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{4}$/)

// Only allowlisted fields are declared. Zod strips the rest, so briefings, remarks, bases and
// load factors never reach a response. An airport with no ICAO or coordinates cannot be placed,
// so it fails and the service skips it.
export const ApiAirportSchema = z.object({
  id: z.number().int().positive(),
  icao: IcaoSchema,
  // Extras: an odd value blanks that field rather than drops the airport and its routes.
  iata: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{3}$/)
    .nullable()
    .catch(null),
  name: displayName(120).nullable().catch(null),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})

export type ApiAirport = z.infer<typeof ApiAirportSchema>

// Endpoints and visibility only. Callsigns, flight numbers, schedules, fleets and both remarks
// fields, including the internal staff notes, are stripped.
export const ApiRouteSchema = z.object({
  departure_id: z.number().int().positive(),
  arrival_id: z.number().int().positive(),
  hidden: z.boolean(),
})

export type ApiRoute = z.infer<typeof ApiRouteSchema>

// Strict on output so nothing beyond the public allowlist can be sent.
export const RouteNetworkSchema = z.strictObject({
  airports: z.array(
    z.strictObject({
      icao: z.string(),
      iata: z.string().nullable(),
      name: z.string().nullable(),
      latitude: z.number(),
      longitude: z.number(),
    }),
  ),
  routes: z.array(z.strictObject({ departure: z.string(), arrival: z.string() })),
})

export type RouteNetwork = z.infer<typeof RouteNetworkSchema>
export type NetworkAirport = RouteNetwork['airports'][number]
export type NetworkRoute = RouteNetwork['routes'][number]
