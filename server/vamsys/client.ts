import { SafeError, UpstreamStatusError, parseOrThrow } from '../errors.js'
import { CursorPageSchema } from '../schemas/page.js'
import { TokenResponseSchema } from '../schemas/token.js'

const ORIGIN = 'https://vamsys.io'
const TOKEN_URL = `${ORIGIN}/oauth/token`
const API = `${ORIGIN}/api/v3/operations`

interface EndpointParams {
  flightMap: []
  fleet: []
  fleetAircraft: [fleetId: number]
  airports: []
  routes: []
  generalStatistics: []
  ranks: []
  pilots: []
  events: []
  pastEvents: []
  pireps: []
}

export type Endpoint = keyof EndpointParams

// Ids come from validated vAMSYS listings, never from a visitor; checked again as they enter a path.
function resourceId(id: number): number {
  if (!Number.isSafeInteger(id) || id <= 0) throw new SafeError('invalid resource id')
  return id
}

// Read-only allowlist, matching the ops:read token scope. Callers pick a key, never a URL.
const ENDPOINTS: { [E in Endpoint]: (...params: EndpointParams[E]) => string } = {
  flightMap: () => `${API}/flight-map`,
  fleet: () => `${API}/fleet`,
  fleetAircraft: (fleetId) => `${API}/fleet/${resourceId(fleetId)}/aircraft`,
  airports: () => `${API}/airports`,
  // Hidden routes are dropped upstream to save pages; the service still checks the flag.
  routes: () => `${API}/routes?filter[hidden]=false`,
  // Airline-wide totals in one call, so no pilot record is ever fetched to count them.
  generalStatistics: () => `${API}/statistics/general`,
  ranks: () => `${API}/ranks`,
  // Without statistics because no endpoint publishes a pilot's hours or scores.
  pilots: () => `${API}/pilots`,
  // Past events are left out upstream; soonest first, so the next ones sit on the first page.
  events: () => `${API}/activities/events?sort=start`,
  // Latest end first so the few finished events the site keeps sit on one page behind any upcoming.
  pastEvents: () => `${API}/activities/events?filter[include_past]=true&sort=-end&page[size]=30`,
  // One page of the newest accepted landings is twice the list so skipped flights still leave it full.
  pireps: () => `${API}/pireps?filter[status]=accepted&sort=-landing_time&page[size]=10`,
}

// Fail fast so the CDN can fall back to its stale copy instead of holding the visitor.
const TIMEOUT_MS = 8_000
// Renew early so a token never expires between the check and the call.
const EXPIRY_MARGIN_MS = 60_000
// Larger pages mean fewer calls against the airline-wide rate limit.
const PAGE_SIZE = 100
// Bounds one listing so a pagination fault cannot drain the airline-wide rate limit. Routes are the
// only listing that runs past a few pages.
const MAX_PAGES: { [E in Endpoint]?: number } = { routes: 20 }
const DEFAULT_MAX_PAGES = 10

interface CachedToken {
  value: string
  expiresAt: number
}

// Module scope survives between invocations on a warm instance.
let cachedToken: CachedToken | undefined
let pendingToken: Promise<CachedToken> | undefined

function readEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new SafeError(`${name} is not set`)
  return value
}

function describeFailure(err: unknown): string {
  if (err instanceof Error && err.name === 'TimeoutError') return 'timed out'
  const cause = err instanceof Error ? err.cause : undefined
  if (cause && typeof cause === 'object' && 'code' in cause) return String(cause.code)
  return 'request failed'
}

async function send(url: string, init: RequestInit, label: string): Promise<unknown> {
  let res: Response
  try {
    // Redirects are refused so the bearer token is never forwarded off the allowlist.
    res = await fetch(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(TIMEOUT_MS) })
  } catch (err) {
    throw new SafeError(`${label}: ${describeFailure(err)}`)
  }

  if (!res.ok) {
    await res.body?.cancel()
    throw new UpstreamStatusError(label, res.status)
  }

  try {
    return await res.json()
  } catch {
    // JSON parse errors quote the body, so swallow the original.
    throw new SafeError(`${label}: response was not valid JSON`)
  }
}

async function requestToken(): Promise<CachedToken> {
  const json = await send(
    TOKEN_URL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: readEnv('VAMSYS_CLIENT_ID'),
        client_secret: readEnv('VAMSYS_CLIENT_SECRET'),
        // The client is granted ops:read only; never request wider scopes.
        scope: 'ops:read',
      }),
    },
    'Token request',
  )
  const token = parseOrThrow(TokenResponseSchema, json, 'Token response')
  return { value: token.access_token, expiresAt: Date.now() + token.expires_in * 1000 }
}

async function getToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt - EXPIRY_MARGIN_MS > Date.now()) {
    return cachedToken.value
  }
  // Concurrent requests on one instance share a single token request.
  pendingToken ??= requestToken().finally(() => {
    pendingToken = undefined
  })
  cachedToken = await pendingToken
  return cachedToken.value
}

async function authorisedGet(url: string, label: string): Promise<unknown> {
  const token = await getToken()
  try {
    return await send(
      url,
      { method: 'GET', headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } },
      label,
    )
  } catch (err) {
    // A revoked or rotated token must not be reused for the rest of the instance's life.
    if (err instanceof UpstreamStatusError && err.status === 401) cachedToken = undefined
    throw err
  }
}

export function getJson<E extends Endpoint>(
  endpoint: E,
  ...params: EndpointParams[E]
): Promise<unknown> {
  return authorisedGet(ENDPOINTS[endpoint](...params), `GET ${endpoint}`)
}

// Pages are fetched one after another so a listing never bursts against the rate limit.
export async function getAllPages<E extends Endpoint>(
  endpoint: E,
  ...params: EndpointParams[E]
): Promise<unknown[]> {
  const base = ENDPOINTS[endpoint](...params)
  const maxPages = MAX_PAGES[endpoint] ?? DEFAULT_MAX_PAGES
  const seen = new Set<string>()
  const items: unknown[] = []
  let cursor: string | null = null

  for (let page = 1; ; page++) {
    const url = new URL(base)
    url.searchParams.set('page[size]', String(PAGE_SIZE))
    if (cursor !== null) url.searchParams.set('page[cursor]', cursor)

    const label = `GET ${endpoint} page ${page}`
    const { data, meta } = parseOrThrow(
      CursorPageSchema,
      await authorisedGet(url.href, label),
      label,
    )
    items.push(...data)

    cursor = meta.next_cursor
    if (cursor === null) return items
    if (seen.has(cursor)) throw new SafeError(`GET ${endpoint}: pagination loop`)
    if (page >= maxPages) throw new SafeError(`GET ${endpoint}: over ${maxPages} pages`)
    seen.add(cursor)
  }
}
