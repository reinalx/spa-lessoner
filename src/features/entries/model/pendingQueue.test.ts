import { describe, expect, it } from 'vitest'
import { entry } from '../testing/entriesHandlers'
import { pendingQueue } from './pendingQueue'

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
