import * as z from 'zod/mini'
import type { AirlineEvent } from '@/types/events'

const ENDPOINT = '/api/events'
// Keeps a long staff title from stretching a shared link.
const MAX_SLUG_NAME_LENGTH = 60

const EventSchema = z.strictObject({
  name: z.string().check(z.minLength(1), z.maxLength(150)),
  description: z.nullable(z.string().check(z.minLength(1), z.maxLength(4_000))),
  start: z.iso.datetime(),
  end: z.nullable(z.iso.datetime()),
})

const ResponseSchema = z.strictObject({
  upcoming: z.array(EventSchema),
  past: z.array(EventSchema),
})

type ApiEvent = z.infer<typeof EventSchema>

// The CDN can serve a week-old copy during an outage so the end is checked again here.
function isOver({ start, end }: ApiEvent, now: number): boolean {
  return Date.parse(end ?? start) <= now
}

// Built from public fields only so the endpoint never has to send a vAMSYS event id.
function toSlug(name: string, start: string): string {
  const words = name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, MAX_SLUG_NAME_LENGTH)
    .replace(/^-+|-+$/g, '')
  const date = start.slice(0, 10)
  return words ? `${date}-${words}` : date
}

// Two events on one day with the same name or a non-Latin title would otherwise share a page.
function claim(slug: string, taken: Set<string>): string {
  let unique = slug
  for (let n = 2; taken.has(unique); n++) unique = `${slug}-${n}`
  taken.add(unique)
  return unique
}

// Upcoming soonest first then finished latest first as the server sends them.
export async function fetchEvents(signal: AbortSignal): Promise<AirlineEvent[]> {
  const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' }, signal })
  if (!res.ok) throw new Error(`Events request failed with HTTP ${res.status}`)

  const result = ResponseSchema.safeParse(await res.json())
  if (!result.success) throw new Error('Events response failed validation')

  const now = Date.now()
  const taken = new Set<string>()
  const { upcoming, past } = result.data
  return [...upcoming, ...past].map((event) => ({
    slug: claim(toSlug(event.name, event.start), taken),
    name: event.name,
    description: event.description,
    start: event.start,
    end: event.end,
    finished: isOver(event, now),
  }))
}
