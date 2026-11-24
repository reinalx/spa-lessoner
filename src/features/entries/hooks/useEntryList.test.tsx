import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { entriesHandlers, entry } from '../testing/entriesHandlers'
import { useEntryList } from './useEntryList'

const entries = (count: number) => Array.from({ length: count }, () => entry())

function renderList() {
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, ...renderHook(() => ({ ...useEntryList() }), { wrapper }) }
}

describe('useEntryList', () => {
  it('asks for pages of 20, one after another, and no more once the last one arrives', async () => {
    const pages: string[] = []
    server.use(entriesHandlers.list(entries(25), (query) => pages.push(query.toString())))

    const { result } = renderList()
    await waitFor(() => {
      expect(result.current.data?.pages).toHaveLength(1)
    })
    expect(result.current.hasNextPage).toBe(true)

    await act(() => result.current.fetchNextPage())

    await waitFor(() => {
      expect(result.current.hasNextPage).toBe(false)
    })
    expect(pages).toEqual(['page=0&size=20', 'page=1&size=20'])
  })

  it('asks again for every loaded page after an entry is registered or edited', async () => {
    let requests = 0
    server.use(entriesHandlers.list(entries(25), () => requests++))
    const { result, queryClient } = renderList()
    await waitFor(() => {
      expect(result.current.data?.pages).toHaveLength(1)
    })
    await act(() => result.current.fetchNextPage())

    act(() => {
      invalidateDependentQueries(queryClient, 'entries')
    })

    await waitFor(() => {
      expect(requests).toBe(4)
    })
    expect(result.current.data?.pages).toHaveLength(2)
  })
})
