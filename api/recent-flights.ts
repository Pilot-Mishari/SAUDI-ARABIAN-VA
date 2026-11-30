import {
  badRequest,
  bypassesCache,
  json,
  logFailure,
  methodNotAllowed,
  unavailable,
} from '../server/http.js'
import { getRecentFlights } from '../server/services/recentFlightService.js'

// Five minutes fresh shows new landings soon and a day of stale copy rides out vAMSYS outages.
const CACHE_CONTROL = 's-maxage=300, stale-while-revalidate=600, stale-if-error=86400'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return methodNotAllowed()
    if (bypassesCache(request)) return badRequest()

    try {
      return json(await getRecentFlights(), CACHE_CONTROL)
    } catch (err) {
      logFailure('recent-flights', err)
      return unavailable()
    }
  },
}
