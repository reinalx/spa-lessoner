import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { NO_FILTERS } from '../model/entryFilters'
import { useEntryFilters } from '../model/entryFiltersStore'

const THIS_MONTH = { ...NO_FILTERS, period: { preset: 'month' as const }, type: 'ERROR' as const }

describe('useEntryFilters', () => {
  it('applies, removes one and clears', () => {
    const { result } = renderHook(() => useEntryFilters())

    act(() => {
      result.current.apply(THIS_MONTH)
    })
    expect(result.current.filters).toEqual(THIS_MONTH)

    act(() => {
      result.current.remove('type')
    })
    expect(result.current.filters).toEqual({ ...THIS_MONTH, type: null })

    act(() => {
      result.current.clear()
    })
    expect(result.current.filters).toEqual(NO_FILTERS)
  })

  it('shares the filters between components and keeps them after unmounting', () => {
    const first = renderHook(() => useEntryFilters())
    const second = renderHook(() => useEntryFilters())

    act(() => {
      first.result.current.apply(THIS_MONTH)
    })
    expect(second.result.current.filters).toEqual(THIS_MONTH)

    first.unmount()
    second.unmount()
    expect(renderHook(() => useEntryFilters()).result.current.filters).toEqual(THIS_MONTH)
  })

  it('starts without filters in every test, as after a reload', () => {
    expect(renderHook(() => useEntryFilters()).result.current.filters).toEqual(NO_FILTERS)
  })
})
