import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { fakePracticeTest, TEST_ID } from '../testing/practiceTestHandlers'
import { useAbandonPracticeTest } from './practiceTestHooks'

describe('after practising', () => {
  it('asks again for the history and the entry details, not for the current question', async () => {
    server.use(...fakePracticeTest([]).handlers)
    const queryClient = createTestQueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    const { result } = renderHook(() => useAbandonPracticeTest(TEST_ID), { wrapper })

    act(() => {
      result.current.mutate()
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })
    expect(invalidate.mock.calls.map(([filters]) => filters?.queryKey)).toEqual([
      ['practice', 'summary'],
      ['practice', 'progress'],
      ['practice', 'past-tests'],
      ['practice', 'entries'],
      ['entries', 'detail'],
    ])
  })
})
