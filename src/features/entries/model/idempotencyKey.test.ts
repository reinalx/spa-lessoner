import { afterEach, describe, expect, it, vi } from 'vitest'
import type { EntryDraft } from './entryDraft'
import { keyForAttempt, newIdempotencyKey } from './idempotencyKey'

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const draft: EntryDraft = {
  type: 'ERROR',
  originalText: 'I have 30 years',
  correctedText: 'I am 30',
  explanation: '',
  tagIds: [],
  classSessionId: null,
}

describe('idempotencyKey', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('makes a UUID v4', () => {
    expect(newIdempotencyKey()).toMatch(UUID_V4)
  })

  it('makes a UUID v4 also where randomUUID does not exist', () => {
    vi.stubGlobal('crypto', { getRandomValues: crypto.getRandomValues.bind(crypto) })

    expect(newIdempotencyKey()).toMatch(UUID_V4)
  })

  it('reuses the key of the last attempt while the content is the same', () => {
    const attempt = { key: 'key-1', content: { ...draft, correctedText: ' I am 30 ' } }

    expect(keyForAttempt(draft, attempt)).toBe('key-1')
  })

  it('reuses the key when the same tags come in another order', () => {
    const tagged = { ...draft, tagIds: ['a', 'b'] }
    const attempt = { key: 'key-1', content: { ...tagged, tagIds: ['b', 'a'] } }

    expect(keyForAttempt(tagged, attempt)).toBe('key-1')
    expect(keyForAttempt({ ...tagged, tagIds: ['a'] }, attempt)).not.toBe('key-1')
  })

  it('makes another key when the content changed or there was no attempt', () => {
    const attempt = { key: 'key-1', content: draft }

    expect(keyForAttempt({ ...draft, correctedText: 'I am 31' }, attempt)).not.toBe('key-1')
    expect(keyForAttempt(draft, null)).toMatch(UUID_V4)
  })

  it('asks for a new key when the class changes', () => {
    const attempt = { key: 'key-1', content: { ...draft, classSessionId: 'class-1' } }

    expect(keyForAttempt({ ...draft, classSessionId: 'class-1' }, attempt)).toBe('key-1')
    expect(keyForAttempt({ ...draft, classSessionId: 'class-2' }, attempt)).not.toBe('key-1')
  })
})
