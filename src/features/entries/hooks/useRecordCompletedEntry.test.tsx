import { QueryClientProvider, type InfiniteData } from '@tanstack/react-query'
import { act, renderHook, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { ToastProvider } from '@/shared/ui'
import { createTestQueryClient } from '@/shared/test/render'
import type { EntryPage } from '../api/entriesApi'
import { pendingCountKey, pendingListKey } from '../model/pendingEntries'
import { entry, entryPage } from '../testing/entriesHandlers'
import { useRecordCompletedEntry } from './useRecordCompletedEntry'

function setup(count: number) {
  const queryClient = createTestQueryClient()
  const entries = { first: entry(), second: entry(), third: entry() }
  queryClient.setQueryData<InfiniteData<EntryPage, number>>(pendingListKey, {
    pages: [entryPage(Object.values(entries), { page: 0, size: 50 })],
    pageParams: [0],
  })
  queryClient.setQueryData(pendingCountKey, { count })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  )
  const { result } = renderHook(useRecordCompletedEntry, { wrapper })
  return { queryClient, entries, record: result.current }
}

describe('useRecordCompletedEntry', () => {
  it('removes a completed entry from the list, lowers the count and announces it', () => {
    const { queryClient, entries, record } = setup(3)

    act(() => {
      record({ ...entries.first, pending: false })
    })

    const list = queryClient.getQueryData<InfiniteData<EntryPage, number>>(pendingListKey)
    expect(list?.pages[0]?.items.map(({ id }) => id)).toEqual([entries.second.id, entries.third.id])
    expect(list?.pages[0]?.totalElements).toBe(2)
    expect(queryClient.getQueryData(pendingCountKey)).toEqual({ count: 2 })
    expect(screen.getByRole('status')).toHaveTextContent('Entrada completada')
  })

  it('changes nothing for an entry that is still pending', () => {
    const { queryClient, entries, record } = setup(3)

    act(() => {
      record(entries.first)
    })

    expect(queryClient.getQueryData(pendingCountKey)).toEqual({ count: 3 })
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('never lowers the count below zero', () => {
    const { queryClient, entries, record } = setup(0)

    act(() => {
      record({ ...entries.first, pending: false })
    })

    expect(queryClient.getQueryData(pendingCountKey)).toEqual({ count: 0 })
  })
})
