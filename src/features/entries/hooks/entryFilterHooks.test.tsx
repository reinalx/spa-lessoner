import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { CATALOG, tagNamed, tagsHandlers } from '@/features/tags'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { NO_FILTERS } from '../model/entryFilters'
import { useEntryFilters } from '../model/entryFiltersStore'
import type { EntryListCriteria } from '../model/entryList'
import { entriesHandlers, entry } from '../testing/entriesHandlers'
import { useEntryCount } from './useEntryCount'
import { usePruneMissingFilters } from './usePruneMissingFilters'

function renderWith<P, T>(hook: (props: P) => T, initialProps?: P) {
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, ...renderHook(hook, { wrapper, initialProps }) }
}

describe('usePruneMissingFilters', () => {
  it('drops from the filter a tag that is no longer in the catalog', async () => {
    const grammar = tagNamed('Gramática')
    const gone = tagNamed('Vocabulario')
    server.use(tagsHandlers.list(CATALOG.filter((tag) => tag !== gone)))
    const { result } = renderWith(() => {
      usePruneMissingFilters()
      return useEntryFilters()
    })
    act(() => {
      result.current.apply({ ...NO_FILTERS, tagIds: [grammar.id, gone.id] })
    })

    await waitFor(() => {
      expect(result.current.filters.tagIds).toEqual([grammar.id])
    })
  })
})

describe('useEntryCount', () => {
  const entries = [
    entry({ type: 'ERROR' }),
    entry({ type: 'ERROR' }),
    entry({ type: 'IMPROVEMENT' }),
  ]

  it('asks for one item with the criteria and returns the total', async () => {
    const queries: URLSearchParams[] = []
    server.use(entriesHandlers.list(entries, (query) => queries.push(query)))
    const { result } = renderWith(() => useEntryCount({ type: 'ERROR' }))

    await waitFor(() => {
      expect(result.current).toBe(2)
    })
    expect(queries[0]?.toString()).toBe('type=ERROR&page=0&size=1')
  })

  it('keeps the last number while the new one arrives and when it fails', async () => {
    server.use(entriesHandlers.list(entries))
    const { result, rerender } = renderWith(
      (criteria: EntryListCriteria) => useEntryCount(criteria),
      { type: 'ERROR' },
    )
    await waitFor(() => {
      expect(result.current).toBe(2)
    })

    server.use(entriesHandlers.listPending())
    rerender({ type: 'IMPROVEMENT' })
    expect(result.current).toBe(2)

    server.use(entriesHandlers.listUnavailable())
    rerender({ pending: true })
    await waitFor(() => {
      expect(result.current).toBe(2)
    })
  })

  it('asks for nothing when the total is already known', () => {
    let requests = 0
    server.use(entriesHandlers.list(entries, () => requests++))
    const { result } = renderWith(() => useEntryCount({}, 3))

    expect(result.current).toBe(3)
    expect(requests).toBe(0)
  })
})
