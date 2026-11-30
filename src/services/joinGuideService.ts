import type { Component } from 'vue'
import * as joinGuideContent from '@/content/how-to-join.md'

export interface JoinGuide {
  title: string
  body: Component
}

// Fails loudly in dev so a malformed content file never ships with a blank title.
function toJoinGuide(content: { default: Component; title: unknown }, source: string): JoinGuide {
  const { title } = content
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error(`${source}: frontmatter "title" must be a non-empty string`)
  }
  return { title, body: content.default }
}

const joinGuide = toJoinGuide(joinGuideContent, 'how-to-join.md')

export function getJoinGuide(): JoinGuide {
  return joinGuide
}
