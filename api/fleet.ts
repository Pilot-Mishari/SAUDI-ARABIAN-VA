import {
  badRequest,
  bypassesCache,
  json,
  logFailure,
  methodNotAllowed,
  unavailable,
} from '../server/http.js'
import { getFleet } from '../server/services/fleetService.js'

// About 20 s fresh on the CDN, so a page refresh shows vAMSYS fleet changes; a week of stale copy
// rides out vAMSYS outages.
const CACHE_CONTROL = 's-maxage=20, stale-while-revalidate=10, stale-if-error=604800'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return methodNotAllowed()
    if (bypassesCache(request)) return badRequest()

    try {
      return json(await getFleet(), CACHE_CONTROL)
    } catch (err) {
      logFailure('fleet', err)
      return unavailable()
    }
  },
}
