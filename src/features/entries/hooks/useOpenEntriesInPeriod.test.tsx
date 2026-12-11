import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { NO_FILTERS, NO_TAG } from '../model/entryFilters'
import { resetEntryFilters, useEntryFilters } from '../model/entryFiltersStore'
import { resetEntrySearch, useEntrySearch } from '../model/entrySearchStore'
import { useOpenEntriesInPeriod } from './useOpenEntriesInPeriod'

afterEach(() => {
  resetEntryFilters()
  resetEntrySearch()
})

function renderOpener() {
  return renderHook(
    () => ({
      open: useOpenEntriesInPeriod(),
      filters: useEntryFilters(),
      search: useEntrySearch(),
      path: useLocation().pathname,
    }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <MemoryRouter initialEntries={['/metricas']}>{children}</MemoryRouter>
      ),
    },
  )
}

describe('useOpenEntriesInPeriod', () => {
  it('goes to the entries with the period as the only filter and no search', () => {
    const { result } = renderOpener()
    act(() => {
      result.current.filters.apply({ ...NO_FILTERS, type: 'ERROR', tagIds: ['t1'] })
      result.current.search.openSearch()
      result.current.search.setText('went')
    })

    act(() => {
      result.current.open({ from: '2026-11-16', to: '2026-11-22' })
    })

    expect(result.current.path).toBe('/')
    expect(result.current.filters.filters).toEqual({
      ...NO_FILTERS,
      period: { preset: 'custom', from: '2026-11-16', to: '2026-11-22' },
    })
    expect(result.current.search).toMatchObject({ text: '', open: false })
  })

  it('narrows the period by type and tag, dropping the filters there were', () => {
    const { result } = renderOpener()
    act(() => {
      result.current.filters.apply({ ...NO_FILTERS, pendingOnly: true })
      result.current.search.openSearch()
    })

    act(() => {
      result.current.open(
        { from: '2026-12-01', to: '2026-12-10' },
        { type: 'ERROR', tagIds: [NO_TAG] },
      )
    })

    expect(result.current.path).toBe('/')
    expect(result.current.filters.filters).toEqual({
      ...NO_FILTERS,
      period: { preset: 'custom', from: '2026-12-01', to: '2026-12-10' },
      type: 'ERROR',
      tagIds: [NO_TAG],
    })
    expect(result.current.search).toMatchObject({ text: '', open: false })
  })
})
