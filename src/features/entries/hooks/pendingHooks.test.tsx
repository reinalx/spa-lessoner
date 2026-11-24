import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { entriesHandlers, entry } from '../testing/entriesHandlers'
import { usePendingCount } from './usePendingCount'
import { usePendingEntries } from './usePendingEntries'

function renderWith<T>(hook: () => T) {
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, ...renderHook(hook, { wrapper }) }
}

describe('usePendingCount', () => {
  it('asks for the count and asks again after the entries change', async () => {
    let requests = 0
    server.use(
      entriesHandlers.pendingCount(
        () => 3,
        () => requests++,
      ),
    )
    const { result, queryClient } = renderWith(usePendingCount)

    await waitFor(() => {
      expect(result.current.data).toBe(3)
    })
    act(() => {
      invalidateDependentQueries(queryClient, 'entries')
    })

    await waitFor(() => {
      expect(requests).toBe(2)
    })
  })
})

describe('usePendingEntries', () => {
  const pending = (count: number) =>
    Array.from({ length: count }, (_, index) =>
      entry({ originalText: `Phrase ${index.toString()}` }),
    )

  it('is ready only with every page, the oldest first', async () => {
    const queries: string[] = []
    const entries = pending(60)
    server.use(entriesHandlers.list(entries, (query) => queries.push(query.toString())))
    const { result } = renderWith(usePendingEntries)

    expect(result.current.status).toBe('loading')
    await waitFor(() => {
      expect(result.current.status).toBe('ready')
    })

    expect(queries).toEqual(['pending=true&page=0&size=50', 'pending=true&page=1&size=50'])
    expect(result.current.entries).toEqual([...entries].reverse())
  })

  it('fails when a later page fails and asks for it again on retry', async () => {
    server.use(entriesHandlers.listPageUnavailable(1), entriesHandlers.list(pending(60)))
    const { result } = renderWith(usePendingEntries)

    await waitFor(() => {
      expect(result.current.status).toBe('error')
    })

    server.resetHandlers(entriesHandlers.list(pending(60)))
    act(() => {
      result.current.retry()
    })
    await waitFor(() => {
      expect(result.current.status).toBe('ready')
    })
    expect(result.current.entries).toHaveLength(60)
  })
})
