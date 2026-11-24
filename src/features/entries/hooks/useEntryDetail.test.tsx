import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { entriesQueryKeys } from '../model/entriesQueryKeys'
import { entriesHandlers, entry, entryDetail, entryPage } from '../testing/entriesHandlers'
import { useEntryDetail } from './useEntryDetail'

const listed = entry({ originalText: 'She go to school.' })

function renderDetail(id: string, cached: readonly (typeof listed)[] = []) {
  const queryClient = createTestQueryClient()
  if (cached.length > 0) {
    queryClient.setQueryData([...entriesQueryKeys.lists, { criteria: {}, size: 20 }], {
      pages: [entryPage(cached, { page: 0, size: 20 })],
      pageParams: [0],
    })
  }
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, ...renderHook(() => useEntryDetail(id), { wrapper }) }
}

describe('useEntryDetail', () => {
  it('shows the entry cached by the list at once and waits only for the class session', async () => {
    server.use(entriesHandlers.detailPending())

    const { result } = renderDetail(listed.id, [listed])

    expect(result.current.data).toEqual({ entry: listed, classSession: undefined })
  })

  it('has nothing to show before the response when the entry is not in the list', async () => {
    server.use(entriesHandlers.detailPending())

    const { result } = renderDetail(listed.id)

    expect(result.current.data).toBeUndefined()
  })

  it('replaces the placeholder with the response', async () => {
    server.use(entriesHandlers.detail(entryDetail({ ...listed }, null)))

    const { result } = renderDetail(listed.id, [listed])

    await waitFor(() => {
      expect(result.current.data?.classSession).toBeNull()
    })
  })

  it('reports ENTRY_NOT_FOUND as an error with its code', async () => {
    server.use(entriesHandlers.detailNotFound())

    const { result } = renderDetail(listed.id)

    await waitFor(() => {
      expect(result.current.error?.code).toBe('ENTRY_NOT_FOUND')
    })
  })

  it('asks again after an entry is edited', async () => {
    let requests = 0
    server.use(entriesHandlers.detail(entryDetail(), () => requests++))
    const { result, queryClient } = renderDetail('any')
    await waitFor(() => {
      expect(result.current.data).toBeDefined()
    })

    act(() => {
      invalidateDependentQueries(queryClient, 'entries')
    })

    await waitFor(() => {
      expect(requests).toBe(2)
    })
  })
})
