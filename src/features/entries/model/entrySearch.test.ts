import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { searchQuery } from './entrySearch'
import { resetEntrySearch, takeFocusRequest, useEntrySearch } from './entrySearchStore'

describe('searchQuery', () => {
  it('trims the ends and joins the inner spaces', () => {
    expect(searchQuery('  expected   to  ')).toBe('expected to')
  })

  it.each(['', 'e', '  e '])('does not search with fewer than two characters: %j', (text) => {
    expect(searchQuery(text)).toBeUndefined()
  })
})

describe('entrySearchStore', () => {
  it('keeps the text between mounts', () => {
    const first = renderHook(() => useEntrySearch())
    act(() => {
      first.result.current.openSearch()
      first.result.current.setText('expectd')
    })
    first.unmount()

    const { result } = renderHook(() => useEntrySearch())

    expect(result.current).toMatchObject({ text: 'expectd', open: true })
  })

  it('empties and closes the search, asking to focus the button again', () => {
    const { result } = renderHook(() => useEntrySearch())
    act(() => {
      result.current.openSearch()
      result.current.setText('expectd')
    })
    expect(takeFocusRequest('field')).toBe(true)

    act(() => {
      result.current.closeSearch()
    })

    expect(result.current).toMatchObject({ text: '', open: false })
    expect(takeFocusRequest('button')).toBe(true)
    expect(takeFocusRequest('button')).toBe(false)
  })

  it('starts without a search after a reset, as after a reload', () => {
    const { result } = renderHook(() => useEntrySearch())
    act(() => {
      result.current.setText('expectd')
    })
    resetEntrySearch()

    expect(renderHook(() => useEntrySearch()).result.current.text).toBe('')
  })
})
