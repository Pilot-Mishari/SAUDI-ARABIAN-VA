import { z } from 'zod'

// Only the roster count and total distance are declared. Zod strips the rest, so registrations,
// removals, PIREP outcomes, landing rates, points, passengers and fuel never reach a response.
export const ApiGeneralStatisticsSchema = z.object({
  data: z.object({
    pilots: z.object({
      current: z.number().int().nonnegative(),
    }),
    transport: z.object({
      // Nautical miles.
      distanceFlown: z.number().int().nonnegative(),
    }),
  }),
})

// Strict on output so nothing beyond the public allowlist can be sent.
export const AirlineStatsSchema = z.strictObject({
  pilotCount: z.number().int().nonnegative(),
  distanceFlown: z.number().int().nonnegative(),
})

export type AirlineStats = z.infer<typeof AirlineStatsSchema>
