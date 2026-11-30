import { z } from 'zod'
import { displayName } from './text.js'

// Only allowlisted fields are declared. Zod strips the rest, so the ICAO code, capacities,
// SimBrief profiles, scoring groups and image credits never reach a response.
export const ApiFleetSchema = z.object({
  id: z.number().int().positive(),
  name: displayName(120),
  // An unknown type skips the fleet rather than guess which table it belongs in.
  type: z.enum(['pax', 'cargo', 'pax-cargo', 'pax-containers', 'cargo-containers']),
  hide_in_phoenix: z.boolean(),
})

export type ApiFleet = z.infer<typeof ApiFleetSchema>

// Visibility is all that is counted; registrations, SELCAL, hex codes and staff remarks are stripped.
export const ApiAircraftSchema = z.object({
  hide_in_phoenix: z.boolean(),
})

// Strict on output so nothing beyond the public allowlist can be sent.
export const FleetSchema = z.strictObject({
  aircraft: z.array(
    z.strictObject({
      name: z.string(),
      role: z.enum(['passenger', 'cargo']),
      count: z.number().int().positive(),
    }),
  ),
})

export type Fleet = z.infer<typeof FleetSchema>
export type FleetType = Fleet['aircraft'][number]
