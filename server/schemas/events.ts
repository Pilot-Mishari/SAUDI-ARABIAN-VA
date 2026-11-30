import { z } from 'zod'

// ISO 8601 with an offset, as checked against live events.
const TimeSchema = z.iso.datetime({ offset: true })

// Extras: an odd value blanks that field rather than drops the event.
const optional = <T extends z.ZodType>(schema: T) => schema.nullable().catch(null)

// Only allowlisted fields are declared. Zod strips the rest, so ids, images, points, tags,
// registration counts, restrictions and criteria never reach a response. show_from is read only to
// hold back events staff have not published yet, and has no fallback: an unreadable one fails the
// event and the service skips it.
export const ApiEventSchema = z.object({
  // Staff titles carry colons, bars and quotes, so only control characters are refused.
  name: z
    .string()
    .trim()
    .min(1)
    .max(150)
    .regex(/^\P{Cc}+$/u),
  // Raw markdown; bounded so a runaway description cannot stall the flattening.
  description: optional(z.string().max(20_000)),
  start: TimeSchema.nullable(),
  end: optional(TimeSchema),
  show_from: TimeSchema.nullable(),
})

export type ApiEvent = z.infer<typeof ApiEventSchema>

// Strict on output so nothing beyond the public allowlist can be sent.
const EventSchema = z.strictObject({
  name: z.string(),
  description: z.string().nullable(),
  start: z.iso.datetime(),
  end: z.iso.datetime().nullable(),
})

export const EventsSchema = z.strictObject({
  upcoming: z.array(EventSchema),
  past: z.array(EventSchema),
})

export type Events = z.infer<typeof EventsSchema>
export type AirlineEvent = z.infer<typeof EventSchema>
