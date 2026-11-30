import {
  badRequest,
  bypassesCache,
  json,
  logFailure,
  methodNotAllowed,
  unavailable,
} from '../server/http.js'
import { getCrew } from '../server/services/crewService.js'

// Ranks change with promotions, not by the minute: an hour fresh on the CDN, a day refreshing in
// the background, and a week of stale copy to ride out vAMSYS outages.
const CACHE_CONTROL = 's-maxage=3600, stale-while-revalidate=86400, stale-if-error=604800'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return methodNotAllowed()
    if (bypassesCache(request)) return badRequest()

    try {
      return json(await getCrew(), CACHE_CONTROL)
    } catch (err) {
      logFailure('crew', err)
      return unavailable()
    }
  },
}
