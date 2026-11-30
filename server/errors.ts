import type { z } from 'zod'

// Only SafeError messages are ever logged; they must never carry secrets, tokens or response bodies.
export class SafeError extends Error {
  override name = 'SafeError'
}

export class UpstreamStatusError extends SafeError {
  readonly status: number

  constructor(label: string, status: number) {
    super(`${label}: HTTP ${status}`)
    this.status = status
  }
}

// Paths and codes only: Zod messages can echo received values.
export function describeIssues(error: z.ZodError): string {
  return error.issues
    .slice(0, 5)
    .map((issue) => `${issue.path.join('.') || '(root)'} ${issue.code}`)
    .join('; ')
}

export function parseOrThrow<T>(schema: z.ZodType<T>, value: unknown, label: string): T {
  const result = schema.safeParse(value)
  if (result.success) return result.data
  throw new SafeError(`${label} failed validation: ${describeIssues(result.error)}`)
}

// One malformed entry is skipped rather than blanking the whole list.
export function parseEach<T>(schema: z.ZodType<T>, items: unknown[], label: string): T[] {
  const parsed: T[] = []
  let firstIssue = ''
  for (const item of items) {
    const result = schema.safeParse(item)
    if (result.success) parsed.push(result.data)
    else firstIssue ||= describeIssues(result.error)
  }
  // Counts, paths and codes only, so nothing from the reply reaches the logs.
  if (parsed.length < items.length) {
    const skipped = items.length - parsed.length
    console.warn(`${label}: skipped ${skipped} of ${items.length} (${firstIssue})`)
  }
  return parsed
}
