import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { metricsHandlers } from '../testing/metricsHandlers'
import { useErrorsByTag } from './useErrorsByTag'

const MONTH = {
  from: '2026-12-01',
  to: '2026-12-10',
  compareFrom: '2026-11-01',
  compareTo: '2026-11-10',
  timeZone: 'Europe/Madrid',
}
const WEEK = {
  ...MONTH,
  from: '2026-12-07',
  compareFrom: '2026-11-30',
  compareTo: '2026-12-03',
}

describe('useErrorsByTag', () => {
  it('sends the ranges of the summary and keeps the data while the next ones load', async () => {
    const requests: Record<string, string>[] = []
    server.use(
      metricsHandlers.errorsByTag({}, (query) => {
        requests.push(Object.fromEntries(query))
      }),
    )
    const queryClient = createTestQueryClient()
    const { result, rerender } = renderHook((query) => useErrorsByTag(query), {
      initialProps: MONTH,
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    })
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })
    expect(requests).toEqual([MONTH])

    rerender(WEEK)

    expect(result.current.data?.period.from).toBe('2026-12-01')
    await waitFor(() => {
      expect(result.current.data?.period.from).toBe('2026-12-07')
    })
    expect(requests.at(-1)).toEqual(WEEK)
  })
})
