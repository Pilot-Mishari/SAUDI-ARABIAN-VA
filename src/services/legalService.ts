import type { Component } from 'vue'
import * as privacyPolicyContent from '@/content/privacy-policy.md'

export interface LegalPage {
  title: string
  lastUpdated: string
  lastUpdatedLabel: string
  body: Component
}

interface LegalContentModule {
  default: Component
  title: unknown
  lastUpdated: unknown
}

const isoDate = /^\d{4}-\d{2}-\d{2}$/

// UTC so a date-only value never shifts to the previous day west of Greenwich.
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })

// Fails loudly in dev so a malformed content file never ships with a blank title or date.
function toLegalPage(content: LegalContentModule, source: string): LegalPage {
  const { title, lastUpdated } = content
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error(`${source}: frontmatter "title" must be a non-empty string`)
  }
  if (typeof lastUpdated !== 'string' || !isoDate.test(lastUpdated)) {
    throw new Error(`${source}: frontmatter "lastUpdated" must be a quoted YYYY-MM-DD date`)
  }
  return {
    title,
    lastUpdated,
    lastUpdatedLabel: dateFormat.format(new Date(lastUpdated)),
    body: content.default,
  }
}

const privacyPolicy = toLegalPage(privacyPolicyContent, 'privacy-policy.md')

export function getPrivacyPolicy(): LegalPage {
  return privacyPolicy
}
