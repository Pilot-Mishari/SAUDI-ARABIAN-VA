import * as z from 'zod/mini'
import type { AirlineStats } from '@/types/airlineStats'

const ENDPOINT = '/api/airline-stats'

const ResponseSchema = z.strictObject({
  pilotCount: z.int().check(z.nonnegative()),
  distanceFlown: z.int().check(z.nonnegative()),
})

export async function fetchAirlineStats(signal: AbortSignal): Promise<AirlineStats> {
  const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' }, signal })
  if (!res.ok) throw new Error(`Airline stats request failed with HTTP ${res.status}`)

  const result = ResponseSchema.safeParse(await res.json())
  if (!result.success) throw new Error('Airline stats response failed validation')

  const { pilotCount, distanceFlown } = result.data
  return { pilotCount, distanceFlown }
}
