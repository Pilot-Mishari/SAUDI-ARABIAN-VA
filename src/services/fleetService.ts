import * as z from 'zod/mini'
import type { AircraftRole, Fleet } from '@/types/fleet'

const ENDPOINT = '/api/fleet'

const ResponseSchema = z.strictObject({
  aircraft: z.array(
    z.strictObject({
      name: z.string().check(z.minLength(1), z.maxLength(120)),
      role: z.enum(['passenger', 'cargo']),
      count: z.int().check(z.positive()),
    }),
  ),
})

// Fixed order and labels, so passenger types always lead the table.
const groups: { role: AircraftRole; label: string }[] = [
  { role: 'passenger', label: 'Passenger' },
  { role: 'cargo', label: 'Cargo' },
]

export async function fetchFleet(signal: AbortSignal): Promise<Fleet> {
  const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' }, signal })
  if (!res.ok) throw new Error(`Fleet request failed with HTTP ${res.status}`)

  const result = ResponseSchema.safeParse(await res.json())
  if (!result.success) throw new Error('Fleet response failed validation')

  const { aircraft } = result.data
  const fleetGroups = groups
    .map(({ role, label }) => ({
      role,
      label,
      aircraft: aircraft
        .filter((item) => item.role === role)
        .map(({ name, count }) => ({ name, count })),
    }))
    .filter((group) => group.aircraft.length > 0)

  // Summed from the same rows as the table, so the headline figure always matches it.
  const total = fleetGroups.reduce(
    (sum, group) => sum + group.aircraft.reduce((n, type) => n + type.count, 0),
    0,
  )
  return { groups: fleetGroups, total }
}
