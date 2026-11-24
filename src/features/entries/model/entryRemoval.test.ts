import { describe, expect, it } from 'vitest'
import { entry, entryPage } from '../testing/entriesHandlers'
import { withoutEntry } from './entryRemoval'

const third = entry()
const entries = [entry(), entry(), third, entry()]
const data = {
  pages: [entryPage(entries, { page: 0, size: 2 }), entryPage(entries, { page: 1, size: 2 })],
  pageParams: [0, 1],
}

describe('withoutEntry', () => {
  it('removes the entry from its page and counts one less', () => {
    const [first, second] = withoutEntry(data, third.id).pages

    expect(second?.items).toEqual([entries[3]])
    expect(second?.totalElements).toBe(3)
    expect(first?.items).toEqual([entries[0], entries[1]])
    expect(first?.totalElements).toBe(3)
  })

  it('leaves the list as it was when the entry is not in it', () => {
    expect(withoutEntry(data, 'another')).toBe(data)
  })
})
