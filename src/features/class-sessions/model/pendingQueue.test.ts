import { describe, expect, it } from 'vitest'
import { entry } from '@/features/entries'
import { tagNamed } from '@/features/tags'
import { pendingGaps, pendingQueue } from './pendingQueue'

describe('pendingQueue', () => {
  it('keeps only the pending entries, the oldest first', () => {
    const late = entry({ occurredAt: new Date(2026, 9, 13, 18, 43).toISOString() })
    const complete = entry({
      pending: false,
      occurredAt: new Date(2026, 9, 13, 18, 40).toISOString(),
    })
    const early = entry({ occurredAt: new Date(2026, 9, 13, 18, 35).toISOString() })

    expect(pendingQueue([late, complete, early])).toEqual([early, late])
  })

  it('does not change the list it receives', () => {
    const entries = [
      entry({ occurredAt: new Date(2026, 9, 13, 18, 43).toISOString() }),
      entry({ occurredAt: new Date(2026, 9, 13, 18, 35).toISOString() }),
    ]
    const before = [...entries]

    pendingQueue(entries)

    expect(entries).toEqual(before)
  })
})

describe('pendingGaps', () => {
  it('asks for both the explanation and the tags when the entry has neither', () => {
    expect(pendingGaps(entry())).toEqual({ explanation: true, tags: true })
  })

  it('asks only for what the entry lacks', () => {
    expect(pendingGaps(entry({ explanation: 'Third person' }))).toEqual({
      explanation: false,
      tags: true,
    })
    expect(pendingGaps(entry({ tags: [tagNamed('Gramática')] }))).toEqual({
      explanation: true,
      tags: false,
    })
  })

  it('does not count a blank explanation as written', () => {
    expect(pendingGaps(entry({ explanation: '  ' })).explanation).toBe(true)
  })
})
