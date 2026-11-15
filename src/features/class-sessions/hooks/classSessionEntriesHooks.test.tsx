import { QueryClientProvider, useQueryClient } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { entry } from '@/features/entries'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { classSessionEntriesKey } from '../model/classSessionEntries'
import {
  classSession,
  classSessionEntries,
  classSessionHandlers,
} from '../testing/classSessionHandlers'
import { useActiveClassSession } from './useActiveClassSession'
import { useClassSessionEntries } from './useClassSessionEntries'
import { useRecordSavedEntry } from './useRecordSavedEntry'

const session = classSession()

function setup() {
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, wrapper }
}

describe('useClassSessionEntries', () => {
  it('returns the entries and counters the server gives for the class', async () => {
    const data = classSessionEntries([entry(), entry()])
    server.use(classSessionHandlers.entries(session.id, data))
    const { wrapper } = setup()

    const { result } = renderHook(() => useClassSessionEntries(session.id), { wrapper })

    await waitFor(() => {
      expect(result.current.data).toEqual(data)
    })
  })

  it('asks the server again, together with the class in progress, after saving an entry', async () => {
    let entriesRequests = 0
    let activeRequests = 0
    server.use(
      classSessionHandlers.entries(session.id, () => {
        entriesRequests++
        return classSessionEntries()
      }),
      classSessionHandlers.active(() => {
        activeRequests++
        return session
      }),
    )
    const { queryClient, wrapper } = setup()
    const { result } = renderHook(
      () => ({
        entries: useClassSessionEntries(session.id),
        active: useActiveClassSession(),
        queryClient: useQueryClient(),
      }),
      { wrapper },
    )
    await waitFor(() => {
      expect(result.current.entries.isSuccess && result.current.active.isSuccess).toBe(true)
    })

    act(() => {
      invalidateDependentQueries(queryClient, 'entries')
    })

    await waitFor(() => {
      expect(entriesRequests).toBe(2)
      expect(activeRequests).toBe(2)
    })
  })
})

describe('useRecordSavedEntry', () => {
  function seeded() {
    const { queryClient, wrapper } = setup()
    queryClient.setQueryData(classSessionEntriesKey(session.id), classSessionEntries([entry()]))
    const { result } = renderHook(() => useRecordSavedEntry(), { wrapper })
    return { queryClient, record: result.current }
  }

  it('puts the saved entry first in the cache of its class', () => {
    const { queryClient, record } = seeded()
    const saved = entry({ classSessionId: session.id })

    record(saved)

    const data = queryClient.getQueryData<ReturnType<typeof classSessionEntries>>(
      classSessionEntriesKey(session.id),
    )
    expect(data?.entries[0]).toEqual(saved)
    expect(data?.errorCount).toBe(2)
  })

  it('leaves the cache alone when the entry has no class', () => {
    const { queryClient, record } = seeded()

    record(entry({ classSessionId: null }))

    expect(
      queryClient.getQueryData<ReturnType<typeof classSessionEntries>>(
        classSessionEntriesKey(session.id),
      )?.errorCount,
    ).toBe(1)
  })

  it('does not create the cache of a class that was not loaded', () => {
    const { queryClient, record } = seeded()
    const otherClass = '8c1d6f2e-0000-4000-8000-000000000002'

    record(entry({ classSessionId: otherClass }))

    expect(queryClient.getQueryData(classSessionEntriesKey(otherClass))).toBeUndefined()
  })
})
