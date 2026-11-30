export interface AirlineEvent {
  // Names the event's own page at /events/<slug> and stays unique within the list.
  slug: string
  name: string
  // Plain text with line breaks; null when vAMSYS has none.
  description: string | null
  // ISO 8601, UTC.
  start: string
  end: string | null
  // True once the end has passed or the start when there is no end.
  finished: boolean
}

export type EventsState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; events: AirlineEvent[] }

// Local is the visitor's own zone; Zulu is UTC, as pilots brief in.
export type TimeZoneMode = 'local' | 'zulu'

export interface EventDate {
  weekday: string
  day: string
  month: string
}

export interface EventCard {
  slug: string
  name: string
  description: string | null
  // The description with blank lines closed up so a clamped preview spends its lines on text.
  summary: string | null
  // Machine-readable start for the date tile.
  start: string
  // Start date in the chosen zone.
  date: EventDate
  // The same date written out in full for the Events page.
  fullDate: string
  // Start and end times in the chosen zone, with the zone named.
  time: string
  finished: boolean
}
