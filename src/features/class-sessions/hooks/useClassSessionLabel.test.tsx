import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { activeClassSessionKey } from '../model/classSession'
import { classSessionSummaryKey } from '../model/classSessionSummary'
import { classSession, classSessionSummary } from '../testing/classSessionHandlers'
import { useClassSessionLabel } from './useClassSessionLabel'

const finished = classSession({ id: 'finished', endedAt: new Date().toISOString() })

function render(id: string | null) {
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const requests: string[] = []
  server.use(
    http.get('/api/class-sessions/:id/summary', ({ params }) => {
      requests.push(String(params.id))
      return HttpResponse.json(classSessionSummary({ session: finished }))
    }),
  )
  return { queryClient, requests, ...renderHook(() => useClassSessionLabel(id), { wrapper }) }
}

describe('useClassSessionLabel', () => {
  it('does not look for anything without an id', () => {
    const { result, requests } = render(null)

    expect(result.current.session).toBeUndefined()
    expect(requests).toEqual([])
  })

  it('takes the class from the summary when it is not cached', async () => {
    const { result, requests } = render(finished.id)

    await waitFor(() => {
      expect(result.current.session).toEqual(finished)
    })
    expect(requests).toEqual([finished.id])
  })

  it('takes the class in progress from the cache without asking', () => {
    const active = classSession({ id: 'active' })
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(activeClassSessionKey, active)
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    const { result } = renderHook(() => useClassSessionLabel(active.id), { wrapper })

    expect(result.current.session).toEqual(active)
  })

  it('takes the class from a cached summary without asking', () => {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(
      classSessionSummaryKey(finished.id),
      classSessionSummary({ session: finished }),
    )
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    const { result } = renderHook(() => useClassSessionLabel(finished.id), { wrapper })

    expect(result.current.session).toEqual(finished)
  })

  it('says it failed when the summary cannot be loaded', async () => {
    server.use(http.get('/api/class-sessions/:id/summary', () => HttpResponse.error()))
    const queryClient = createTestQueryClient()
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    const { result } = renderHook(() => useClassSessionLabel('missing'), { wrapper })

    await waitFor(() => {
      expect(result.current.failed).toBe(true)
    })
    expect(result.current.session).toBeUndefined()
  })
})
