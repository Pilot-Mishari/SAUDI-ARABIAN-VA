import * as z from 'zod/mini'
import type { CrewGroup } from '@/types/crew'

const ENDPOINT = '/api/crew'

const ResponseSchema = z.strictObject({
  groups: z.array(
    z.strictObject({
      staff: z.boolean(),
      rank: z.nullable(z.string().check(z.minLength(1), z.maxLength(60))),
      pilots: z.array(
        z.strictObject({
          name: z.nullable(z.string().check(z.minLength(1), z.maxLength(80))),
          callsign: z.string().check(z.regex(/^[A-Z0-9]{2,10}$/)),
        }),
      ),
    }),
  ),
})

type ApiCrewGroup = z.infer<typeof ResponseSchema>['groups'][number]

// Our own names for the two groups vAMSYS has no rank name for.
const STAFF_LABEL = 'Staff Team'
const UNRANKED_LABEL = 'Other crew'

function toGroup(group: ApiCrewGroup, index: number): CrewGroup {
  return {
    id: `crew-group-${index}`,
    label: group.staff ? STAFF_LABEL : (group.rank ?? UNRANKED_LABEL),
    members: group.pilots.map(({ name, callsign }) => ({ callsign, name })),
  }
}

// Kept in the server's order: staff first, then by rank. Seniority is decided there, never here.
export async function fetchCrew(signal: AbortSignal): Promise<CrewGroup[]> {
  const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' }, signal })
  if (!res.ok) throw new Error(`Crew request failed with HTTP ${res.status}`)

  const result = ResponseSchema.safeParse(await res.json())
  if (!result.success) throw new Error('Crew response failed validation')

  return result.data.groups.map(toGroup)
}
