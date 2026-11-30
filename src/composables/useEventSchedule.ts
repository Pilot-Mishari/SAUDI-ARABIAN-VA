import { computed, type Ref } from 'vue'
import type { AirlineEvent, EventCard, EventDate, EventsState, TimeZoneMode } from '@/types/events'

interface Formatters {
  date: Intl.DateTimeFormat
  fullDate: Intl.DateTimeFormat
  // Numeric year, month and day only, to tell whether two times fall on the same date.
  dayKey: Intl.DateTimeFormat
  time: Intl.DateTimeFormat
  zone: Intl.DateTimeFormat
  zulu: boolean
}

// No time zone given means the visitor's own, as set on their device.
function formatters(mode: TimeZoneMode): Formatters {
  const timeZone = mode === 'zulu' ? 'UTC' : undefined
  return {
    date: new Intl.DateTimeFormat('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      timeZone,
    }),
    fullDate: new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone,
    }),
    dayKey: new Intl.DateTimeFormat('en-GB', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      timeZone,
    }),
    time: new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone,
    }),
    zone: new Intl.DateTimeFormat('en-GB', { timeZoneName: 'short', timeZone }),
    zulu: mode === 'zulu',
  }
}

const FORMATTERS: Record<TimeZoneMode, Formatters> = {
  local: formatters('local'),
  zulu: formatters('zulu'),
}

function part(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): string {
  return parts.find((p) => p.type === type)?.value ?? ''
}

function toDate(date: Date, f: Formatters): EventDate {
  const parts = f.date.formatToParts(date)
  return { weekday: part(parts, 'weekday'), day: part(parts, 'day'), month: part(parts, 'month') }
}

const FULL_DATE_PARTS: Intl.DateTimeFormatPartTypes[] = ['weekday', 'day', 'month', 'year']

// Built from parts as en-GB puts a comma after the weekday that the site leaves out.
function toFullDate(date: Date, f: Formatters): string {
  const parts = f.fullDate.formatToParts(date)
  return FULL_DATE_PARTS.map((type) => part(parts, type)).join(' ')
}

// Zulu reads as pilots write it, 16:30Z; local names the zone, such as 19:30 GMT+3 or 17:30 BST.
function withZone(time: string, date: Date, f: Formatters): string {
  return f.zulu ? `${time}Z` : `${time} ${part(f.zone.formatToParts(date), 'timeZoneName')}`
}

// Same date: 16:30–19:10Z. Across midnight in the chosen zone, the end date is spelt out.
function toTime(startAt: Date, endAt: Date | null, f: Formatters): string {
  const start = f.time.format(startAt)
  if (!endAt) return withZone(start, startAt, f)

  const end = f.time.format(endAt)
  if (f.dayKey.format(startAt) === f.dayKey.format(endAt)) {
    return withZone(`${start}–${end}`, endAt, f)
  }
  return withZone(`${start} – ${f.date.format(endAt)}, ${end}`, endAt, f)
}

function toCard(event: AirlineEvent, f: Formatters): EventCard {
  const startAt = new Date(event.start)
  const endAt = event.end === null ? null : new Date(event.end)
  return {
    slug: event.slug,
    name: event.name,
    description: event.description,
    summary: event.description?.replace(/\n\s*\n/g, '\n') ?? null,
    start: event.start,
    date: toDate(startAt, f),
    fullDate: toFullDate(startAt, f),
    time: toTime(startAt, endAt, f),
    finished: event.finished,
  }
}

export function useEventSchedule(
  events: Readonly<Ref<EventsState>>,
  mode: Readonly<Ref<TimeZoneMode>>,
) {
  return computed<EventCard[]>(() => {
    const state = events.value
    if (state.status !== 'ready') return []
    const f = FORMATTERS[mode.value]
    return state.events.map((event) => toCard(event, f))
  })
}
