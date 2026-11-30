import {
  badRequest,
  bypassesCache,
  json,
  logFailure,
  methodNotAllowed,
  unavailable,
} from '../server/http.js'
import { getLiveFlights } from '../server/services/liveFlightService.js'

// About 20 s fresh on the CDN; a stale copy covers short vAMSYS outages.
const CACHE_CONTROL = 's-maxage=20, stale-while-revalidate=10, stale-if-error=120'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return methodNotAllowed()
    if (bypassesCache(request)) return badRequest()

    try {
      return json(await getLiveFlights(), CACHE_CONTROL)
    } catch (err) {
      logFailure('live-flights', err)
      return unavailable()
    }
  },
}
