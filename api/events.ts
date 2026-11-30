import {
  badRequest,
  bypassesCache,
  json,
  logFailure,
  methodNotAllowed,
  unavailable,
} from '../server/http.js'
import { getEvents } from '../server/services/eventService.js'

// Events are announced days ahead: 15 minutes fresh on the CDN so a new one shows soon after it is
// published, and a week of stale copy to ride out vAMSYS outages. The page drops any event that
// finishes while a stale copy is served.
const CACHE_CONTROL = 's-maxage=900, stale-while-revalidate=3600, stale-if-error=604800'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return methodNotAllowed()
    if (bypassesCache(request)) return badRequest()

    try {
      return json(await getEvents(), CACHE_CONTROL)
    } catch (err) {
      logFailure('events', err)
      return unavailable()
    }
  },
}
