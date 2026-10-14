import { act, screen } from '@testing-library/react'
import { http } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTestQueryClient, renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { sessionQueryKey, type Session } from '../model/session'
import { SessionBoundary } from './SessionBoundary'

const authenticated: Session = { status: 'authenticated' }

function renderBoundary(queryClient = createTestQueryClient()) {
  server.use(http.get('/api/auth/me', () => new Promise(() => undefined)))
  renderWithProviders(<SessionBoundary>{() => <p>Contenido de la sesión</p>}</SessionBoundary>, {
    queryClient,
  })
  return queryClient
}

function sessionArrives(queryClient: ReturnType<typeof createTestQueryClient>) {
  act(() => {
    queryClient.setQueryData(sessionQueryKey, authenticated)
    // React Query tells its observers from a setTimeout(0), which fake timers hold back.
    vi.advanceTimersByTime(0)
  })
}

const splash = () => screen.queryByRole('status', { name: 'Cargando Lessoner' })

describe('SessionBoundary splash animation', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: false } as MediaQueryList)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('lets the animation finish when the session arrives before it ends', () => {
    const queryClient = renderBoundary()

    act(() => {
      vi.advanceTimersByTime(300)
    })
    sessionArrives(queryClient)
    act(() => {
      vi.advanceTimersByTime(999)
    })

    expect(splash()).toBeInTheDocument()
    expect(screen.queryByText('Contenido de la sesión')).not.toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1)
    })

    expect(splash()).not.toBeInTheDocument()
    expect(screen.getByText('Contenido de la sesión')).toBeInTheDocument()
  })

  it('keeps loading past the animation and shows the session as soon as it arrives', () => {
    const queryClient = renderBoundary()

    act(() => {
      vi.advanceTimersByTime(2500)
    })
    expect(splash()).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toBeInTheDocument()

    sessionArrives(queryClient)

    expect(splash()).not.toBeInTheDocument()
    expect(screen.getByText('Contenido de la sesión')).toBeInTheDocument()
  })

  it('skips the splash when the session is already known', () => {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(sessionQueryKey, authenticated)

    renderBoundary(queryClient)

    expect(splash()).not.toBeInTheDocument()
    expect(screen.getByText('Contenido de la sesión')).toBeInTheDocument()
  })

  it('does not hold the screen for users who asked for reduced motion', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList)
    const queryClient = renderBoundary()

    sessionArrives(queryClient)

    expect(screen.getByText('Contenido de la sesión')).toBeInTheDocument()
  })
})
