import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import type { PeriodChoice, Preset } from '../model/periods'
import { metricsHandlers } from '../testing/metricsHandlers'
import { useMetricsSummary } from './useMetricsSummary'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-10T10:00:00Z') })
})

afterEach(() => {
  vi.useRealTimers()
})

function render() {
  const requests: Record<string, string>[] = []
  server.use(
    metricsHandlers.summary({}, (query) => {
      requests.push(Object.fromEntries(query))
    }),
  )
  const queryClient = createTestQueryClient()
  const hook = renderHook(
    ({ preset }: { preset: Preset }) => {
      const choice: PeriodChoice = { kind: 'preset', preset }
      return useMetricsSummary(choice)
    },
    {
      initialProps: { preset: 'month' as Preset },
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    },
  )
  return { ...hook, requests, queryClient }
}

describe('useMetricsSummary', () => {
  it('asks for the days of the preset in the device time zone', async () => {
    const { result, requests } = render()

    await waitFor(() => {
      expect(result.current.summary.isSuccess).toBe(true)
    })

    expect(requests).toEqual([
      {
        from: '2026-12-01',
        to: '2026-12-10',
        compareFrom: '2026-11-01',
        compareTo: '2026-11-10',
        timeZone: new Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    ])
  })

  it('keeps what it had while the next period arrives', async () => {
    const { result, rerender } = render()
    await waitFor(() => {
      expect(result.current.summary.isSuccess).toBe(true)
    })

    rerender({ preset: 'week' })

    expect(result.current.summary.data?.period.from).toBe('2026-12-01')
    expect(result.current.summary.isPlaceholderData).toBe(true)
    await waitFor(() => {
      expect(result.current.summary.data?.period.from).toBe('2026-12-07')
    })
  })

  it('asks again when the entries change', async () => {
    const { result, requests, queryClient } = render()
    await waitFor(() => {
      expect(result.current.summary.isSuccess).toBe(true)
    })

    invalidateDependentQueries(queryClient, 'entries')

    await waitFor(() => {
      expect(requests).toHaveLength(2)
    })
  })
})
