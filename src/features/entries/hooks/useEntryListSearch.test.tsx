import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import type { EntryListCriteria } from '../model/entryList'
import { entriesHandlers, entry } from '../testing/entriesHandlers'
import { useEntryList } from './useEntryList'

function renderList(criteria: EntryListCriteria) {
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook((props: EntryListCriteria) => useEntryList(props), {
    wrapper,
    initialProps: criteria,
  })
}

describe('useEntryList while the criteria change', () => {
  it('keeps the previous results while a new search arrives', async () => {
    server.use(entriesHandlers.list([entry()]))
    const { result, rerender } = renderList({})
    await waitFor(() => {
      expect(result.current.data).toBeDefined()
    })
    server.use(entriesHandlers.listPending())

    rerender({ q: 'expectd' })

    expect(result.current.isPlaceholderData).toBe(true)
    expect(result.current.data?.pages[0]?.totalElements).toBe(1)
  })

  it('keeps the previous results while a new filter arrives', async () => {
    server.use(entriesHandlers.list([entry()]))
    const { result, rerender } = renderList({})
    await waitFor(() => {
      expect(result.current.data).toBeDefined()
    })
    server.use(entriesHandlers.listPending())

    rerender({ type: 'ERROR' })

    expect(result.current.isPlaceholderData).toBe(true)
    expect(result.current.data?.pages[0]?.totalElements).toBe(1)
  })
})
