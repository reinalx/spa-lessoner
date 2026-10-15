import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { entry } from '@/features/entries'
import { tagsHandlers } from '@/features/tags'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { createTestQueryClient, renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { activeClassSessionKey, classSessionsKey } from '../model/classSession'
import { readStillInClass, saveStillInClass } from '../model/stillInClass'
import { ActiveClassSessionPage } from '../pages/ActiveClassSessionPage'
import { ACTIVE_CLASS_SESSION_PATH, classSessionPath } from '../paths'
import {
  classSession,
  classSessionEntries,
  classSessionHandlers,
  classSessionSummary,
} from '../testing/classSessionHandlers'
import { useClassSessionSummary } from './useClassSessionSummary'
import { useFinishClassSession } from './useFinishClassSession'

const active = classSession({ startedAt: new Date(2026, 9, 13, 18, 0).toISOString() })
const finished = { ...active, endedAt: new Date(2026, 9, 13, 19, 5).toISOString() }

function FinishButton() {
  const finishing = useFinishClassSession()
  return (
    <button
      type="button"
      onClick={() => {
        finishing.mutate(active.id)
      }}
    >
      Finish
    </button>
  )
}

function renderFinishing() {
  server.use(
    classSessionHandlers.active(active),
    classSessionHandlers.entries(active.id, classSessionEntries([entry()])),
    tagsHandlers.list(),
  )
  return renderRoutes(
    [
      { path: '/', element: <FinishButton /> },
      { path: '/clases', element: <p>Clases</p> },
      {
        path: ACTIVE_CLASS_SESSION_PATH,
        element: (
          <>
            <ActiveClassSessionPage />
            <FinishButton />
          </>
        ),
      },
      { path: '/clases/:id', element: <p>Resumen</p> },
    ],
    '/',
  )
}

afterEach(() => {
  localStorage.clear()
})

describe('useFinishClassSession', () => {
  it('opens the class before the class in progress is cleared, replacing the route', async () => {
    const { router, queryClient } = renderFinishing()
    server.use(classSessionHandlers.finishAccepted(finished))
    await act(() => router.navigate(ACTIVE_CLASS_SESSION_PATH))
    await screen.findByRole('button', { name: 'Finish' })
    await waitFor(() => {
      expect(queryClient.getQueryData(activeClassSessionKey)).toEqual(active)
    })
    const pathnames: string[] = []
    queryClient.getQueryCache().subscribe(() => {
      if (queryClient.getQueryData(activeClassSessionKey) === null) {
        pathnames.push(router.state.location.pathname)
      }
    })

    server.use(classSessionHandlers.none())
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }))

    expect(await screen.findByText('Resumen')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(classSessionPath(active.id))
    expect(pathnames[0]).toBe(classSessionPath(active.id))
    expect(queryClient.getQueryData(activeClassSessionKey)).toBeNull()
    expect(screen.queryByText('Clases')).not.toBeInTheDocument()

    await act(() => router.navigate(-1))

    expect(router.state.location.pathname).toBe('/')
  })

  it('announces the time the server finished the class at', async () => {
    const { router } = renderFinishing()
    server.use(classSessionHandlers.finishAccepted(finished))

    await userEvent.click(await screen.findByRole('button', { name: 'Finish' }))

    expect(await screen.findByText('Clase finalizada a las 19:05')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(classSessionPath(active.id))
  })

  it('forgets the answer to "¿Sigues en clase?"', async () => {
    renderFinishing()
    server.use(classSessionHandlers.finishAccepted(finished))
    saveStillInClass(active.id, 1234)

    await userEvent.click(await screen.findByRole('button', { name: 'Finish' }))
    await screen.findByText('Resumen')

    expect(readStillInClass(active.id)).toBeNull()
  })

  it('opens the class without an announcement when it was already finished', async () => {
    const { router } = renderFinishing()
    server.use(classSessionHandlers.finishAlreadyFinished())

    await userEvent.click(await screen.findByRole('button', { name: 'Finish' }))

    expect(await screen.findByText('Resumen')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(classSessionPath(active.id))
    expect(screen.queryByText(/Clase finalizada a las/)).not.toBeInTheDocument()
  })

  it('leaves the class in progress when it cannot be finished', async () => {
    const { router, queryClient } = renderFinishing()
    queryClient.setQueryData(activeClassSessionKey, active)
    server.use(classSessionHandlers.finishOffline())

    await userEvent.click(await screen.findByRole('button', { name: 'Finish' }))

    await waitFor(() => {
      expect(queryClient.isMutating()).toBe(0)
    })
    expect(router.state.location.pathname).toBe('/')
    expect(queryClient.getQueryData(activeClassSessionKey)).toEqual(active)
  })
})

describe('useClassSessionSummary', () => {
  function setup() {
    const queryClient = createTestQueryClient()
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    return { queryClient, wrapper }
  }

  it('asks again after the entries change', async () => {
    let pendingCount = 2
    server.use(
      classSessionHandlers.summary(finished.id, () => classSessionSummary({ pendingCount })),
    )
    const { queryClient, wrapper } = setup()
    const { result } = renderHook(() => useClassSessionSummary(finished.id), { wrapper })
    await waitFor(() => {
      expect(result.current.data?.pendingCount).toBe(2)
    })

    pendingCount = 1
    act(() => {
      invalidateDependentQueries(queryClient, 'entries')
    })

    await waitFor(() => {
      expect(result.current.data?.pendingCount).toBe(1)
    })
  })

  it('asks again after the class is invalidated', async () => {
    let durationMinutes = 65
    server.use(
      classSessionHandlers.summary(finished.id, () => classSessionSummary({ durationMinutes })),
    )
    const { queryClient, wrapper } = setup()
    const { result } = renderHook(() => useClassSessionSummary(finished.id), { wrapper })
    await waitFor(() => {
      expect(result.current.data?.durationMinutes).toBe(65)
    })

    durationMinutes = 70
    await act(() => queryClient.invalidateQueries({ queryKey: classSessionsKey }))

    await waitFor(() => {
      expect(result.current.data?.durationMinutes).toBe(70)
    })
  })
})
