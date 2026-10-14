import { QueryClient } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { CATALOG, mostUsed, tagsHandlers } from '../testing/tagsHandlers'
import { useTags } from './useTags'
import { QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

function wrapperFor(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

describe('useTags', () => {
  it('lists the tags in the order of the server', async () => {
    server.use(tagsHandlers.list(mostUsed('Vocabulario')))
    const { result } = renderHook(() => useTags(), { wrapper: wrapperFor(createTestQueryClient()) })

    await waitFor(() => {
      expect(result.current.data?.[0]?.name).toBe('Vocabulario')
    })
    expect(result.current.data).toHaveLength(CATALOG.length)
  })

  it('asks again after an entry is saved, to get the new order', async () => {
    let requests = 0
    server.use(tagsHandlers.list(CATALOG, () => requests++))
    const queryClient = createTestQueryClient()
    const { result } = renderHook(() => useTags(), { wrapper: wrapperFor(queryClient) })
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    act(() => {
      invalidateDependentQueries(queryClient, 'entries')
    })

    await waitFor(() => {
      expect(requests).toBe(2)
    })
  })

  it('does not ask again when the window gets the focus back', async () => {
    let requests = 0
    server.use(tagsHandlers.list(CATALOG, () => requests++))
    const { result } = renderHook(() => useTags(), { wrapper: wrapperFor(createTestQueryClient()) })
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    act(() => {
      window.dispatchEvent(new Event('visibilitychange'))
      window.dispatchEvent(new Event('focus'))
    })
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(requests).toBe(1)
  })
})
