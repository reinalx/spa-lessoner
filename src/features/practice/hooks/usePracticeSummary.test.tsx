import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { deviceTimeZone } from '@/shared/format/deviceDate'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { practiceHandlers } from '../testing/practiceHandlers'
import { usePracticeSummary } from './usePracticeSummary'

function render() {
  const requests: Record<string, string>[] = []
  server.use(
    practiceHandlers.summary({}, (query) => {
      requests.push(Object.fromEntries(query))
    }),
  )
  const queryClient = createTestQueryClient()
  const hook = renderHook(() => usePracticeSummary(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  })
  return { ...hook, requests, queryClient }
}

describe('usePracticeSummary', () => {
  it('asks for the summary in the time zone of the device', async () => {
    const { result, requests } = render()

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })
    expect(requests).toEqual([{ timeZone: deviceTimeZone() }])
    expect(result.current.data?.dueEntries).toBe(18)
  })

  it.each(['entries', 'class-sessions'] as const)(
    'asks again when the %s change',
    async (resource) => {
      const { result, requests, queryClient } = render()
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      invalidateDependentQueries(queryClient, resource)

      await waitFor(() => {
        expect(requests).toHaveLength(2)
      })
    },
  )
})
