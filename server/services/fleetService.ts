import { memoise } from '../cache.js'
import { SafeError, parseEach, parseOrThrow } from '../errors.js'
import {
  ApiAircraftSchema,
  ApiFleetSchema,
  FleetSchema,
  type ApiFleet,
  type Fleet,
  type FleetType,
} from '../schemas/fleet.js'
import { getAllPages } from '../vamsys/client.js'

// The CDN cache is per region; this lets regional misses on a warm instance share one load.
const MEMO_MS = 15_000
// Back off after a failure so an outage is not hammered against the airline-wide rate limit.
const BACKOFF_MS = 60_000
// Every fleet costs another call per load; at four loads a minute this caps the fleet at 64 of the
// airline-wide 100 calls.
const MAX_FLEETS = 15

// Combi and container variants still carry passengers or freight first, so they file under that.
function toRole(type: ApiFleet['type']): FleetType['role'] {
  return type.startsWith('cargo') ? 'cargo' : 'passenger'
}

// Aircraft hidden from pilots, for example in maintenance, are not in service.
async function countInService(fleetId: number): Promise<number> {
  const aircraft = parseEach(
    ApiAircraftSchema,
    await getAllPages('fleetAircraft', fleetId),
    'fleet aircraft',
  )
  return aircraft.filter((item) => !item.hide_in_phoenix).length
}

async function load(): Promise<Fleet> {
  // Fleets hidden from pilots in vAMSYS stay off the public site too.
  const fleets = parseEach(ApiFleetSchema, await getAllPages('fleet'), 'fleet').filter(
    (fleet) => !fleet.hide_in_phoenix,
  )
  if (fleets.length > MAX_FLEETS) throw new SafeError(`over ${MAX_FLEETS} visible fleets`)

  // Two fleets under one public name and role would read as duplicate rows, so they are merged.
  const types = new Map<string, FleetType>()

  // One fleet at a time, so a load never bursts against the rate limit.
  for (const fleet of fleets) {
    const count = await countInService(fleet.id)
    // A type with nothing in service cannot be flown, so it stays off the list.
    if (count === 0) continue

    const role = toRole(fleet.type)
    const key = `${role}:${fleet.name}`
    const existing = types.get(key)
    if (existing) existing.count += count
    // Public-field allowlist: every output field is copied by name. Never spread API objects here.
    else types.set(key, { name: fleet.name, role, count })
  }

  // An empty fleet is far likelier to be an API fault than a real wipe; failing keeps the CDN's
  // stale copy on screen.
  if (types.size === 0) throw new SafeError('no aircraft in service returned')

  const aircraft = [...types.values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'en-GB', { numeric: true }),
  )
  return parseOrThrow(FleetSchema, { aircraft }, 'Output')
}

export const getFleet = memoise(load, { freshMs: MEMO_MS, backoffMs: BACKOFF_MS })
