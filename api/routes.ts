import {
  badRequest,
  bypassesCache,
  json,
  logFailure,
  methodNotAllowed,
  unavailable,
} from '../server/http.js'
import { getRouteNetwork } from '../server/services/routeService.js'

// The network changes rarely: an hour fresh on the CDN, a day refreshing in the background, and a
// week of stale copy to ride out vAMSYS outages.
const CACHE_CONTROL = 's-maxage=3600, stale-while-revalidate=86400, stale-if-error=604800'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return methodNotAllowed()
    if (bypassesCache(request)) return badRequest()

    try {
      return json(await getRouteNetwork(), CACHE_CONTROL)
    } catch (err) {
      logFailure('routes', err)
      return unavailable()
    }
  },
}
