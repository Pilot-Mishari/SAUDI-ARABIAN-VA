import { SafeError } from './errors.js'

const NO_STORE = { 'Cache-Control': 'no-store' }

// Query strings split the CDN cache, and the CDN never caches a request carrying Authorization or
// Range. Each would reach the function and spend the airline-wide vAMSYS rate limit.
export function bypassesCache(request: Request): boolean {
  return (
    new URL(request.url).search !== '' ||
    request.headers.has('authorization') ||
    request.headers.has('range')
  )
}

export function json(body: unknown, cacheControl: string): Response {
  return Response.json(body, { headers: { 'Cache-Control': cacheControl } })
}

export function methodNotAllowed(): Response {
  return Response.json(
    { error: 'Method not allowed.' },
    { status: 405, headers: { ...NO_STORE, Allow: 'GET' } },
  )
}

export function badRequest(): Response {
  return Response.json({ error: 'Bad request.' }, { status: 400, headers: NO_STORE })
}

// One generic body for every failure so nothing about vAMSYS or our setup leaks.
export function unavailable(): Response {
  return Response.json(
    { error: 'This data is unavailable right now.' },
    { status: 503, headers: NO_STORE },
  )
}

// Only SafeError text is logged, so secrets and response bodies never reach the logs.
export function logFailure(endpoint: string, err: unknown): void {
  const reason =
    err instanceof SafeError
      ? err.message
      : `unexpected ${err instanceof Error ? err.name : 'error'}`
  console.error(`${endpoint} failed: ${reason}`)
}
