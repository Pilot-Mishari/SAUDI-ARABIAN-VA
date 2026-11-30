// Event descriptions are flattened here so the browser only ever renders plain text, never vAMSYS
// markup. Link and image targets are dropped; the link text stays.

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

function decodeEntity(match: string, body: string): string {
  if (body.startsWith('#')) {
    const code =
      body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : Number(body.slice(1))
    return Number.isInteger(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
  }
  return NAMED_ENTITIES[body.toLowerCase()] ?? match
}

// Cut at a word so the card never ends mid-word. Room is left for the ellipsis.
function clip(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  const cut = text.slice(0, maxLength - 1)
  const lastSpace = cut.search(/\s\S*$/)
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}

export function markdownToPlainText(markdown: string, maxLength: number): string {
  const text = markdown
    .replace(/\r\n?/g, '\n')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<(https?:\/\/[^>\s]+)>/g, '$1')
    .replace(/<[^>]*>/g, '')
    // Rules and list markers go before emphasis, which shares their characters.
    .replace(/^ {0,3}([-*_])( *\1){2,} *$/gm, '')
    .replace(/^ {0,3}#{1,6}\s+/gm, '')
    .replace(/^ {0,3}>\s?/gm, '')
    .replace(/^(\s*)[-*+]\s+/gm, '$1– ')
    .replace(/\*+|~~|`+/g, '')
    // Underscores only where they wrap words, so snake_case and file names survive.
    .replace(/(^|\W)(_{1,3})(\S(?:.*?\S)?)\2(?=\W|$)/gm, '$1$3')
    .replace(/&(#\d+|#x[\da-f]+|[a-z]+);/gi, decodeEntity)
    // Control characters are dropped, line breaks kept.
    .replace(/[^\P{Cc}\n]/gu, ' ')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  return clip(text, maxLength)
}
