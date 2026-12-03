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
const content = () => screen.queryByText('Contenido de la sesión')

function wait(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('SessionBoundary splash', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('never shows the splash when the session arrives within 300 ms', () => {
    const queryClient = renderBoundary()

    wait(150)
    expect(splash()).not.toBeInTheDocument()
    expect(content()).not.toBeInTheDocument()
    sessionArrives(queryClient)

    expect(splash()).not.toBeInTheDocument()
    expect(content()).toBeInTheDocument()
  })

  it('shows the splash at 300 ms and keeps it 600 ms, without waiting for its animation', () => {
    const queryClient = renderBoundary()

    wait(299)
    expect(splash()).not.toBeInTheDocument()
    wait(1)
    expect(splash()).toBeInTheDocument()

    wait(200)
    sessionArrives(queryClient)
    wait(399)
    expect(splash()).toBeInTheDocument()
    expect(content()).not.toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()

    wait(1)
    expect(splash()).not.toBeInTheDocument()
    expect(content()).toBeInTheDocument()
  })

  it('shows the loading indicator after 1.3 s and the session as soon as it arrives', () => {
    const queryClient = renderBoundary()

    wait(300)
    wait(999)
    expect(splash()).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    wait(201)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()

    sessionArrives(queryClient)

    expect(splash()).not.toBeInTheDocument()
    expect(content()).toBeInTheDocument()
  })

  it('skips the splash when the session is already known', () => {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(sessionQueryKey, authenticated)

    renderBoundary(queryClient)

    expect(splash()).not.toBeInTheDocument()
    expect(content()).toBeInTheDocument()
  })
})
