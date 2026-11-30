import { SafeError } from './errors.js'

interface MemoOptions {
  freshMs: number
  backoffMs: number
}

// Module scope survives between invocations on a warm instance, so CDN regions that miss together
// share one load, and a failure pauses loads so an outage is not hammered against the airline-wide
// rate limit.
export function memoise<T>(load: () => Promise<T>, { freshMs, backoffMs }: MemoOptions) {
  let memo: { value: T; expiresAt: number } | undefined
  let pending: Promise<T> | undefined
  let blockedUntil = 0

  return (): Promise<T> => {
    const now = Date.now()
    if (memo && memo.expiresAt > now) return Promise.resolve(memo.value)
    if (now < blockedUntil) return Promise.reject(new SafeError('backing off after a failure'))

    // Concurrent requests on one instance share a single load.
    pending ??= load()
      .then(
        (value) => {
          memo = { value, expiresAt: Date.now() + freshMs }
          return value
        },
        (err: unknown) => {
          blockedUntil = Date.now() + backoffMs
          throw err
        },
      )
      .finally(() => {
        pending = undefined
      })
    return pending
  }
}
