import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import type { EvolutionGranularity } from '../api/metricsApi'
import { metricsHandlers } from '../testing/metricsHandlers'
import { useMetricsEvolution } from './useMetricsEvolution'

describe('useMetricsEvolution', () => {
  it('asks again for a new period, keeping the series, and when the entries change', async () => {
    const requests: Record<string, string>[] = []
    server.use(
      metricsHandlers.evolution({}, (query) => {
        requests.push(Object.fromEntries(query))
      }),
    )
    const queryClient = createTestQueryClient()
    const { result, rerender } = renderHook(
      ({ from, granularity }: { from: string; granularity: EvolutionGranularity }) =>
        useMetricsEvolution({
          period: { from, to: '2026-12-10' },
          granularity,
          timeZone: 'Europe/Madrid',
        }),
      {
        initialProps: { from: '2026-12-01', granularity: 'MONTH' },
        wrapper: ({ children }: { children: ReactNode }) => (
          <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        ),
      },
    )
    await waitFor(() => {
      expect(result.current.data?.granularity).toBe('MONTH')
    })
    expect(requests).toEqual([
      { from: '2026-12-01', to: '2026-12-10', granularity: 'MONTH', timeZone: 'Europe/Madrid' },
    ])

    rerender({ from: '2026-12-07', granularity: 'WEEK' })

    expect(result.current.data?.granularity).toBe('MONTH')
    expect(result.current.isPlaceholderData).toBe(true)
    await waitFor(() => {
      expect(result.current.data?.granularity).toBe('WEEK')
    })

    invalidateDependentQueries(queryClient, 'entries')

    await waitFor(() => {
      expect(requests).toHaveLength(3)
    })
  })
})
