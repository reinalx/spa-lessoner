import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { activeClassSessionKey } from '../model/classSession'
import { classSession, classSessionHandlers } from '../testing/classSessionHandlers'
import { useActiveClassSession } from './useActiveClassSession'
import { useStartClassSession } from './useStartClassSession'
import { useUpdateClassSession } from './useUpdateClassSession'

function setup() {
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, wrapper }
}

describe('useActiveClassSession', () => {
  it('has no class when the server answers 204', async () => {
    server.use(classSessionHandlers.none())
    const { wrapper } = setup()

    const { result } = renderHook(() => useActiveClassSession(), { wrapper })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })
    expect(result.current.data).toBeNull()
  })

  it('returns the class in progress', async () => {
    const session = classSession({ title: 'Clase con Sarah' })
    server.use(classSessionHandlers.active(session))
    const { wrapper } = setup()

    const { result } = renderHook(() => useActiveClassSession(), { wrapper })

    await waitFor(() => {
      expect(result.current.data).toEqual(session)
    })
  })
})

describe('useStartClassSession', () => {
  it('makes the new class the one in progress', async () => {
    server.use(classSessionHandlers.startAccepted())
    const { queryClient, wrapper } = setup()
    const { result } = renderHook(() => useStartClassSession(), { wrapper })

    await act(() =>
      result.current.mutateAsync({ title: 'Clase con Sarah', note: null, finishActive: false }),
    )

    expect(queryClient.getQueryData(activeClassSessionKey)).toMatchObject({
      title: 'Clase con Sarah',
    })
  })
})

describe('useUpdateClassSession', () => {
  it('updates the class in progress and invalidates the classes', async () => {
    const session = classSession()
    server.use(classSessionHandlers.updateAccepted(session))
    const { queryClient, wrapper } = setup()
    queryClient.setQueryData(activeClassSessionKey, session)
    queryClient.setQueryData(['class-sessions', 'list'], ['kept'])
    const { result } = renderHook(() => useUpdateClassSession(session.id), { wrapper })

    await act(() => result.current.mutateAsync({ title: 'Nuevo', note: 'Nota' }))

    expect(queryClient.getQueryData(activeClassSessionKey)).toMatchObject({
      title: 'Nuevo',
      note: 'Nota',
    })
    expect(queryClient.getQueryState(['class-sessions', 'list'])?.isInvalidated).toBe(true)
  })

  it('leaves the class in progress alone when it edits another one', async () => {
    const active = classSession()
    server.use(classSessionHandlers.updateAccepted(classSession({ id: 'other' })))
    const { queryClient, wrapper } = setup()
    queryClient.setQueryData(activeClassSessionKey, active)
    const { result } = renderHook(() => useUpdateClassSession('other'), { wrapper })

    await act(() => result.current.mutateAsync({ title: 'Nuevo', note: null }))

    expect(queryClient.getQueryData(activeClassSessionKey)).toEqual(active)
  })
})
