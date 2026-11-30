import { z } from 'zod'
import { CallsignSchema, displayName } from './text.js'

// Name and level only: thresholds, icons, abbreviations and pilot counts are stripped. The level
// only orders the list, so an odd one sinks the rank to the bottom rather than blanking its name.
export const ApiRankSchema = z.object({
  id: z.number().int().positive(),
  name: displayName(60),
  level: z.number().int().nonnegative().catch(0),
})

export type ApiRank = z.infer<typeof ApiRankSchema>

// Extras: an odd value blanks that field rather than drops the pilot.
const optional = <T extends z.ZodType>(schema: T) => schema.nullable().catch(null)

const RankIdSchema = optional(z.number().int().positive())

// Only allowlisted fields are declared. Zod strips the rest, so pilot, user and Discord IDs, hubs,
// locations, ban and removal reasons and activity status never reach a response. The standing
// fields only keep pilots off the list, so they have no fallback: a pilot whose standing cannot be
// read fails and the service skips them.
export const ApiPilotSchema = z.object({
  username: CallsignSchema,
  name: optional(displayName(80)),
  rank_id: RankIdSchema,
  honorary_rank_id: RankIdSchema,
  prefer_honorary_rank: z.boolean().catch(false),
  airline_ban: z.boolean(),
  platform_ban: z.boolean(),
  permanent_remove: z.boolean(),
  frozen_date: z.string().nullable(),
  deleted_at: z.string().nullable(),
})

export type ApiPilot = z.infer<typeof ApiPilotSchema>

// Strict on output so nothing beyond the public allowlist can be sent. The staff group carries no
// rank name; a null rank outside it means the pilot's rank could not be read.
export const CrewSchema = z.strictObject({
  groups: z.array(
    z.strictObject({
      staff: z.boolean(),
      rank: z.string().nullable(),
      pilots: z.array(
        z.strictObject({
          name: z.string().nullable(),
          callsign: z.string(),
        }),
      ),
    }),
  ),
})

export type Crew = z.infer<typeof CrewSchema>
export type CrewGroup = Crew['groups'][number]
export type CrewMember = CrewGroup['pilots'][number]
