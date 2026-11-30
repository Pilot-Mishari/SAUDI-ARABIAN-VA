import { z } from 'zod'

// Items are left unchecked here so each service can skip a malformed one without blanking the list.
// Only the cursor is read back, never the page URLs, so vAMSYS cannot steer where the token goes.
export const CursorPageSchema = z.object({
  data: z.array(z.unknown()).max(500),
  meta: z.object({
    next_cursor: z.string().min(1).max(1000).nullable(),
  }),
})
