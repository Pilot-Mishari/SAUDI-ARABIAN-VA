import { z } from 'zod'

// Display text from vAMSYS: letters in any script, digits and everyday punctuation only.
export const displayName = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .regex(/^[\p{L}\p{M}\p{N} .,'’()\/&+–-]+$/u)

// Letters and digits only so a callsign or username cannot carry lookalike characters onto the page.
export const CallsignSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{2,10}$/)

// Hyphens pass because registrations are written as painted on the airframe.
export const RegistrationSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9-]{2,10}$/)
