import { memoise } from '../cache.js'
import { parseEach, parseOrThrow } from '../errors.js'
import { markdownToPlainText } from '../plainText.js'
import { ApiEventSchema, EventsSchema, type ApiEvent, type Events } from '../schemas/events.js'
import { CursorPageSchema } from '../schemas/page.js'
import { getAllPages, getJson } from '../vamsys/client.js'

// Staff publish events days ahead, so a warm instance can reuse the list across regional misses.
const MEMO_MS = 10 * 60_000
// Back off after a failure so an outage is not hammered against the airline-wide rate limit.
const BACKOFF_MS = 60_000
// A ceiling only so a runaway calendar cannot bloat the response every home page loads.
const MAX_UPCOMING = 25
// Finished events keep their pages until this many newer ones have finished.
const MAX_PAST = 3
// Long enough for a full briefing on the event's own page.
const MAX_DESCRIPTION_LENGTH = 4_000

interface Scheduled {
  event: ApiEvent
  start: number
  end: number | null
}

// A well-formed but impossible date must not throw and fail the response.
function toTime(value: string | null): number | null {
  if (value === null) return null
  const time = Date.parse(value)
  return Number.isNaN(time) ? null : time
}

// Events without a start cannot be placed on the card. An end at or before the start is ignored.
function schedule(event: ApiEvent): Scheduled | null {
  const start = toTime(event.start)
  if (start === null) return null
  const end = toTime(event.end)
  return { event, start, end: end !== null && end > start ? end : null }
}

// Staff hold events back with show_from until they are ready to announce them; an unreadable one
// keeps the event hidden.
function isPublished({ show_from }: ApiEvent, now: number): boolean {
  if (show_from === null) return true
  const time = toTime(show_from)
  return time !== null && time <= now
}

// vAMSYS leaves past events out already; checked again as the endpoint is experimental. With no end,
// the start stands in.
function isOver({ start, end }: Scheduled, now: number): boolean {
  return (end ?? start) <= now
}

// Public-field allowlist: every output field is copied by name. Never spread API objects here.
function toEvent({ event, start, end }: Scheduled) {
  const description =
    event.description === null
      ? null
      : markdownToPlainText(event.description, MAX_DESCRIPTION_LENGTH) || null
  return {
    name: event.name,
    description,
    start: new Date(start).toISOString(),
    end: end === null ? null : new Date(end).toISOString(),
  }
}

// Shared by both listings so a held-back or undated event never shows in either.
function scheduled(items: unknown[], label: string, now: number): Scheduled[] {
  return parseEach(ApiEventSchema, items, label)
    .filter((event) => isPublished(event, now))
    .map(schedule)
    .filter((item): item is Scheduled => item !== null)
}

async function load(): Promise<Events> {
  const now = Date.now()
  const upcoming = scheduled(await getAllPages('events'), 'events', now)
    .filter((item) => !isOver(item, now))
    .sort((a, b) => a.start - b.start)
    .slice(0, MAX_UPCOMING)
    .map(toEvent)

  const { data } = parseOrThrow(CursorPageSchema, await getJson('pastEvents'), 'Past events')
  const past = scheduled(data, 'past events', now)
    .filter((item) => isOver(item, now))
    .sort((a, b) => (b.end ?? b.start) - (a.end ?? a.start))
    .slice(0, MAX_PAST)
    .map(toEvent)

  // An empty calendar is a normal quiet spell so empty lists are sent as is.
  return parseOrThrow(EventsSchema, { upcoming, past }, 'Output')
}

export const getEvents = memoise(load, { freshMs: MEMO_MS, backoffMs: BACKOFF_MS })
