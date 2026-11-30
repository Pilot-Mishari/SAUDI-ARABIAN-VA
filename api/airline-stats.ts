import {
  badRequest,
  bypassesCache,
  json,
  logFailure,
  methodNotAllowed,
  unavailable,
} from '../server/http.js'
import { getAirlineStats } from '../server/services/airlineStatsService.js'

// One vAMSYS call covers both totals and they move slowly: six hours fresh on the CDN, a day
// refreshing in the background, and a week of stale copy to ride out vAMSYS outages.
const CACHE_CONTROL = 's-maxage=21600, stale-while-revalidate=86400, stale-if-error=604800'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return methodNotAllowed()
    if (bypassesCache(request)) return badRequest()

    try {
      return json(await getAirlineStats(), CACHE_CONTROL)
    } catch (err) {
      logFailure('airline-stats', err)
      return unavailable()
    }
  },
}
