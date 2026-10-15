import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { classSessionsKey } from '../model/classSession'
import { deviceTimeZone } from '../model/time'
import { classSessionHandlers, classSessionOverview } from '../testing/classSessionHandlers'
import { useClassSessionList } from './useClassSessionList'

const overviews = (count: number) => Array.from({ length: count }, () => classSessionOverview())

function renderList() {
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, ...renderHook(() => ({ ...useClassSessionList() }), { wrapper }) }
}

describe('useClassSessionList', () => {
  it('asks for the first page of 20 with the time zone of the device', async () => {
    const queries: URLSearchParams[] = []
    server.use(classSessionHandlers.list(overviews(3), (query) => queries.push(query)))

    const { result } = renderList()

    await waitFor(() => {
      expect(result.current.data?.pages).toHaveLength(1)
    })
    expect(queries).toHaveLength(1)
    expect(Object.fromEntries(queries[0] ?? [])).toEqual({
      timeZone: deviceTimeZone(),
      page: '0',
      size: '20',
    })
  })

  it('asks for the next page only while there are pages left', async () => {
    const pages: string[] = []
    server.use(
      classSessionHandlers.list(overviews(45), (query) => pages.push(query.get('page') ?? '')),
    )
    const { result } = renderList()
    await waitFor(() => {
      expect(result.current.hasNextPage).toBe(true)
    })

    await act(() => result.current.fetchNextPage())
    await waitFor(() => {
      expect(result.current.data?.pages).toHaveLength(2)
    })
    await act(() => result.current.fetchNextPage())

    await waitFor(() => {
      expect(result.current.data?.pages.flatMap((page) => page.items)).toHaveLength(45)
    })
    expect(pages).toEqual(['0', '1', '2'])
    expect(result.current.hasNextPage).toBe(false)
  })

  it('is asked for again when an entry changes', async () => {
    let requests = 0
    server.use(classSessionHandlers.list(overviews(2), () => requests++))
    const { result, queryClient } = renderList()
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    invalidateDependentQueries(queryClient, 'entries')

    await waitFor(() => {
      expect(requests).toBe(2)
    })
  })

  it('is asked for again when a class changes', async () => {
    let requests = 0
    server.use(classSessionHandlers.list(overviews(2), () => requests++))
    const { result, queryClient } = renderList()
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    await act(() => queryClient.invalidateQueries({ queryKey: classSessionsKey }))

    await waitFor(() => {
      expect(requests).toBe(2)
    })
  })
})
