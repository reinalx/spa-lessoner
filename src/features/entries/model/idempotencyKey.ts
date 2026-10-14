import { sameContent, type EntryDraft } from './entryDraft'

export interface Attempt {
  key: string
  content: EntryDraft
}

const toHex = (byte: number) => byte.toString(16).padStart(2, '0')

export function newIdempotencyKey(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()

  // randomUUID only exists in secure contexts, and the app may be opened over http on the local network.
  const hex = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte, index) => {
    if (index === 6) return toHex((byte & 0x0f) | 0x40)
    if (index === 8) return toHex((byte & 0x3f) | 0x80)
    return toHex(byte)
  }).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function keyForAttempt(draft: EntryDraft, lastAttempt: Attempt | null): string {
  return lastAttempt && sameContent(draft, lastAttempt.content)
    ? lastAttempt.key
    : newIdempotencyKey()
}
