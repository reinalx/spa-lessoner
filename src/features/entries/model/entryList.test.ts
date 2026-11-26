import { describe, expect, it } from 'vitest'
import { entry, entryPage } from '../testing/entriesHandlers'
import {
  ENTRY_PAGE_SIZE,
  entryListKey,
  entryListQuery,
  flattenEntryPages,
  nextEntryPage,
} from './entryList'

describe('entry list', () => {
  const entries = Array.from({ length: 45 }, () => entry())

  it('asks for the next page while there are pages left', () => {
    expect(nextEntryPage(entryPage(entries, { page: 0, size: 20 }))).toBe(1)
    expect(nextEntryPage(entryPage(entries, { page: 2, size: 20 }))).toBeUndefined()
  })

  it('drops an entry repeated between pages', () => {
    const [first, second, third] = [entry(), entry(), entry()]
    const pages = [
      entryPage([first, second], { page: 0, size: 2 }),
      entryPage([second, third], { page: 0, size: 2 }),
    ]

    expect(flattenEntryPages(pages)).toHaveLength(3)
  })

  it('keys the list by its criteria so that each search has its own cache', () => {
    expect(entryListKey({}, ENTRY_PAGE_SIZE)).toEqual([
      'entries',
      'list',
      { criteria: {}, size: 20 },
    ])
  })

  it('asks without filters exactly as the unfiltered list does', () => {
    expect(entryListQuery({}, 0, 20)).toEqual({ page: 0, size: 20 })
    expect(entryListQuery({ tagId: [], type: undefined }, 1, 20)).toEqual({ page: 1, size: 20 })
  })

  it('sends every filter given with the names of the contract', () => {
    expect(
      entryListQuery(
        {
          occurredFrom: '2026-10-01',
          occurredTo: '2026-10-31',
          timeZone: 'Europe/Madrid',
          type: 'ERROR',
          tagId: ['a', 'b'],
          classSession: 'none',
          pending: true,
        },
        0,
        20,
      ),
    ).toEqual({
      occurredFrom: '2026-10-01',
      occurredTo: '2026-10-31',
      timeZone: 'Europe/Madrid',
      type: 'ERROR',
      tagId: ['a', 'b'],
      classSession: 'none',
      pending: true,
      page: 0,
      size: 20,
    })
  })
})
