import { describe, expect, it } from 'vitest'
import { entry, entryPage } from '../testing/entriesHandlers'
import { oldestFirst, PENDING_PAGE_SIZE, pendingListKey } from './pendingEntries'

describe('pendingEntries', () => {
  it('keys the pending list with the criterion and the largest page size', () => {
    expect(pendingListKey).toEqual([
      'entries',
      'list',
      { criteria: { pending: true }, size: PENDING_PAGE_SIZE },
    ])
    expect(PENDING_PAGE_SIZE).toBe(50)
  })

  it('reverses the server order without repeating entries', () => {
    const [newest, middle, oldest] = [entry(), entry(), entry()]
    const first = entryPage([newest, middle], { page: 0, size: 2 })
    const second = { ...entryPage([middle, oldest], { page: 0, size: 2 }), page: 1 }

    expect(oldestFirst([first, second])).toEqual([oldest, middle, newest])
  })
})
