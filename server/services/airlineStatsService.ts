import { memoise } from '../cache.js'
import { SafeError, parseOrThrow } from '../errors.js'
import {
  AirlineStatsSchema,
  ApiGeneralStatisticsSchema,
  type AirlineStats,
} from '../schemas/airlineStats.js'
import { getJson } from '../vamsys/client.js'

// The totals move slowly, so a warm instance reuses them well past the CDN's regional misses.
const MEMO_MS = 60 * 60_000
// Back off after a failure so an outage is not hammered against the airline-wide rate limit.
const BACKOFF_MS = 60_000

async function load(): Promise<AirlineStats> {
  const { data } = parseOrThrow(
    ApiGeneralStatisticsSchema,
    await getJson('generalStatistics'),
    'General statistics',
  )

  // An empty roster is far likelier to be an API fault than a real wipe; failing keeps the CDN's
  // stale copy on screen.
  if (data.pilots.current === 0) throw new SafeError('no pilots on the roster')

  // Public-field allowlist: every output field is copied by name. Never spread API objects here.
  return parseOrThrow(
    AirlineStatsSchema,
    { pilotCount: data.pilots.current, distanceFlown: data.transport.distanceFlown },
    'Output',
  )
}

export const getAirlineStats = memoise(load, { freshMs: MEMO_MS, backoffMs: BACKOFF_MS })
