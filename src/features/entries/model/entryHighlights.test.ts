import { describe, expect, it } from 'vitest'
import type { EntryHighlight, EntryPage } from '../api/entriesApi'
import { highlightsByEntry, tagHighlights } from './entryHighlights'
import { differOnlyInSearch, entryListQuery } from './entryList'

function highlight(entryId: string, start: number): EntryHighlight {
  return {
    entryId,
    originalText: [{ start, end: start + 3 }],
    correctedText: [],
    explanation: [],
    tags: [{ tagId: 'tag', ranges: [{ start: 0, end: 2 }] }],
  }
}

function page(highlights?: EntryHighlight[]): EntryPage {
  return { items: [], page: 0, size: 20, totalElements: 0, totalPages: 0, highlights }
}

describe('highlightsByEntry', () => {
  it('joins the ranges of every page by entry, keeping the first one', () => {
    const byEntry = highlightsByEntry([
      page([highlight('a', 0), highlight('b', 1)]),
      page([highlight('b', 9), highlight('c', 2)]),
    ])

    expect([...byEntry.keys()]).toEqual(['a', 'b', 'c'])
    expect(byEntry.get('b')?.originalText).toEqual([{ start: 1, end: 4 }])
  })

  it('is empty without a search', () => {
    expect(highlightsByEntry([page()]).size).toBe(0)
  })
})

describe('tagHighlights', () => {
  it('maps each matching tag to its ranges', () => {
    expect(tagHighlights(highlight('a', 0)).get('tag')).toEqual([{ start: 0, end: 2 }])
    expect(tagHighlights(undefined).size).toBe(0)
  })
})

describe('search criteria', () => {
  it('sends q only when there is a search', () => {
    expect(entryListQuery({ type: 'ERROR' }, 0, 20)).toEqual({ type: 'ERROR', page: 0, size: 20 })
    expect(entryListQuery({ type: 'ERROR', q: 'expectd' }, 0, 20)).toEqual({
      type: 'ERROR',
      q: 'expectd',
      page: 0,
      size: 20,
    })
  })

  it('tells a change of search apart from a change of filters', () => {
    expect(differOnlyInSearch({ type: 'ERROR' }, { type: 'ERROR', q: 'expectd' })).toBe(true)
    expect(differOnlyInSearch({ q: 'expect' }, { q: 'expectd' })).toBe(true)
    expect(differOnlyInSearch({ q: 'expectd' }, { type: 'ERROR', q: 'expectd' })).toBe(false)
    expect(differOnlyInSearch({ q: 'expectd' }, { q: 'expectd' })).toBe(false)
  })
})
