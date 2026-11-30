import { memoise } from '../cache.js'
import { SafeError, parseEach, parseOrThrow } from '../errors.js'
import {
  ApiPilotSchema,
  ApiRankSchema,
  CrewSchema,
  type ApiPilot,
  type ApiRank,
  type Crew,
  type CrewGroup,
} from '../schemas/crew.js'
import { getAllPages } from '../vamsys/client.js'

// Ranks change with promotions, not by the minute, and a load costs a page per hundred pilots, so
// a warm instance reuses it.
const MEMO_MS = 30 * 60_000
// Back off after a failure so an outage is not hammered against the airline-wide rate limit.
const BACKOFF_MS = 60_000
// vAMSYS has no staff flag, so the staff team is whoever holds a rank of this name, earned or
// honorary. Renaming the rank in vAMSYS drops staff back into their rank groups.
const STAFF_RANK_NAME = 'staff member'

interface Standing {
  rank: ApiRank | undefined
  staff: boolean
}

interface Group extends CrewGroup {
  level: number
}

function isStaffRank(rank: ApiRank | undefined): boolean {
  return rank?.name.toLowerCase() === STAFF_RANK_NAME
}

// Banned, frozen and removed pilots are not flying for the airline, so they stay off the public list.
export function isActive(pilot: ApiPilot): boolean {
  return (
    !pilot.airline_ban &&
    !pilot.platform_ban &&
    !pilot.permanent_remove &&
    pilot.frozen_date === null &&
    pilot.deleted_at === null
  )
}

// Staff always sit with the staff team, whichever rank they display. Everyone else matches vAMSYS:
// the honorary rank when they prefer it, otherwise the one they earned.
function standing(pilot: ApiPilot, ranks: Map<number, ApiRank>): Standing {
  const earned = pilot.rank_id === null ? undefined : ranks.get(pilot.rank_id)
  const honorary = pilot.honorary_rank_id === null ? undefined : ranks.get(pilot.honorary_rank_id)
  if (isStaffRank(honorary) || isStaffRank(earned)) return { rank: undefined, staff: true }
  return { rank: (pilot.prefer_honorary_rank ? honorary : undefined) ?? earned, staff: false }
}

// Grouped by name, so two vAMSYS ranks with one name read as one heading rather than two.
function groupKey({ rank, staff }: Standing): string {
  if (staff) return 'staff'
  return rank ? `rank:${rank.name}` : 'unranked'
}

// Staff first, then the most senior rank. Pilots whose rank cannot be read come last.
function bySeniority(a: Group, b: Group): number {
  return (
    Number(b.staff) - Number(a.staff) ||
    b.level - a.level ||
    (a.rank ?? '').localeCompare(b.rank ?? '', 'en-GB')
  )
}

async function load(): Promise<Crew> {
  const ranks = new Map(
    parseEach(ApiRankSchema, await getAllPages('ranks'), 'ranks').map((rank) => [rank.id, rank]),
  )
  const pilots = parseEach(ApiPilotSchema, await getAllPages('pilots'), 'pilots').filter(isActive)

  // An empty roster is far likelier to be an API fault than a real wipe; failing keeps the CDN's
  // stale copy on screen.
  if (pilots.length === 0) throw new SafeError('no active pilots returned')

  const groups = new Map<string, Group>()
  for (const pilot of pilots) {
    const place = standing(pilot, ranks)
    const key = groupKey(place)
    let group = groups.get(key)
    if (!group) {
      group = {
        staff: place.staff,
        rank: place.rank?.name ?? null,
        level: place.rank?.level ?? -1,
        pilots: [],
      }
      groups.set(key, group)
    }
    // Public-field allowlist: every output field is copied by name. Never spread API objects here.
    group.pilots.push({ name: pilot.name, callsign: pilot.username })
  }

  // The sort level stays behind; the strict output schema would refuse it anyway.
  const sorted = [...groups.values()].sort(bySeniority).map((group) => ({
    staff: group.staff,
    rank: group.rank,
    pilots: group.pilots.sort((a, b) =>
      a.callsign.localeCompare(b.callsign, 'en-GB', { numeric: true }),
    ),
  }))
  return parseOrThrow(CrewSchema, { groups: sorted }, 'Output')
}

export const getCrew = memoise(load, { freshMs: MEMO_MS, backoffMs: BACKOFF_MS })
