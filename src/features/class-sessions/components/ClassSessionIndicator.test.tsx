import { act, cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { entry } from '@/features/entries'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import {
  classSession,
  classSessionEntries,
  classSessionHandlers,
} from '../testing/classSessionHandlers'
import { ACTIVE_CLASS_SESSION_PATH } from '../paths'
import { ClassSessionIndicator } from './ClassSessionIndicator'

const MINUTE = 60_000
const NOW = new Date(2026, 9, 13, 18, 30).getTime()

function startedAgo(minutes: number) {
  return new Date(NOW - minutes * MINUTE).toISOString()
}

function renderIndicator() {
  return renderRoutes(
    [
      { path: '/', element: <ClassSessionIndicator /> },
      { path: ACTIVE_CLASS_SESSION_PATH, element: <p>Pantalla de la clase</p> },
    ],
    '/',
  )
}

beforeEach(() => {
  server.use(classSessionHandlers.entries(classSession().id, classSessionEntries()))
})

afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

describe('ClassSessionIndicator', () => {
  it('holds the place without actions while it asks for the class', () => {
    server.use(classSessionHandlers.none())

    renderIndicator()

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByText(/Clase en curso/)).not.toBeInTheDocument()
  })

  it('offers to start a class when there is none', async () => {
    server.use(classSessionHandlers.none())

    renderIndicator()

    expect(await screen.findByRole('button', { name: /Empezar clase/ })).toBeInTheDocument()
  })

  it('offers to start a class when the class in progress cannot be asked', async () => {
    server.use(classSessionHandlers.activeUnavailable())

    renderIndicator()

    expect(await screen.findByRole('button', { name: /Empezar clase/ })).toBeInTheDocument()
  })

  it('shows the class in progress with its time and takes to it', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'], now: NOW })
    server.use(classSessionHandlers.active(classSession({ startedAt: startedAgo(72) })))

    const { router } = renderIndicator()

    expect(await screen.findByText('Clase en curso · 01:12')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Empezar clase/ })).not.toBeInTheDocument()

    await userEvent
      .setup({ advanceTimers: vi.advanceTimersByTime })
      .click(screen.getByRole('link', { name: /Ver clase/ }))

    expect(router.state.location.pathname).toBe(ACTIVE_CLASS_SESSION_PATH)
  })

  it('advances the time by itself', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'], now: NOW })
    server.use(classSessionHandlers.active(classSession({ startedAt: startedAgo(0) })))
    renderIndicator()
    await screen.findByText('Clase en curso · 00:00')

    await act(() => vi.advanceTimersByTimeAsync(MINUTE))

    expect(screen.getByText('Clase en curso · 00:01')).toBeInTheDocument()
  })

  it('shows 02:59 before it asks if the user is still in class', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'], now: NOW })
    server.use(classSessionHandlers.active(classSession({ startedAt: startedAgo(179) })))

    renderIndicator()

    expect(await screen.findByText('Clase en curso · 02:59')).toBeInTheDocument()
  })

  describe('after 3 hours', () => {
    const session = () => classSession({ startedAt: new Date(2026, 9, 13, 15, 10).toISOString() })

    it('asks if the user is still in class without finishing anything', async () => {
      vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'], now: NOW })
      server.use(classSessionHandlers.active(session()))

      renderIndicator()

      expect(await screen.findByText('¿Sigues en clase?')).toBeInTheDocument()
      expect(screen.getByText('Empezó hoy a las 15:10, hace 3 h 20 min.')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /Finalizar/ })).not.toBeInTheDocument()
    })

    it('goes back to the class and remembers the answer after a reload', async () => {
      vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'], now: NOW })
      server.use(classSessionHandlers.active(session()))
      renderIndicator()
      await screen.findByText('¿Sigues en clase?')

      await userEvent
        .setup({ advanceTimers: vi.advanceTimersByTime })
        .click(screen.getByRole('button', { name: 'Sigo en clase' }))

      expect(screen.getByText('Clase en curso · 03:20')).toBeInTheDocument()

      cleanup()
      renderIndicator()

      expect(await screen.findByText('Clase en curso · 03:20')).toBeInTheDocument()

      await act(() => vi.advanceTimersByTimeAsync(3 * 60 * MINUTE))

      expect(screen.getByText('¿Sigues en clase?')).toBeInTheDocument()
    })
  })

  it('keeps asking when the device has no storage', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'], now: NOW })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    server.use(
      classSessionHandlers.active(
        classSession({ startedAt: new Date(2026, 9, 13, 15, 10).toISOString() }),
      ),
    )
    renderIndicator()
    await screen.findByText('¿Sigues en clase?')

    await userEvent
      .setup({ advanceTimers: vi.advanceTimersByTime })
      .click(screen.getByRole('button', { name: 'Sigo en clase' }))

    expect(screen.getByText('Clase en curso · 03:20')).toBeInTheDocument()
    vi.restoreAllMocks()
  })
})

describe('ClassSessionIndicator counters', () => {
  const session = classSession({ startedAt: startedAgo(42) })

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'], now: NOW })
  })

  it('shows the errors and improvements of the class under the time', async () => {
    server.use(
      classSessionHandlers.active(session),
      classSessionHandlers.entries(
        session.id,
        classSessionEntries([entry(), entry(), entry(), entry()], { improvementCount: 1 }),
      ),
    )

    renderIndicator()

    expect(await screen.findByText('Clase en curso · 00:42')).toBeInTheDocument()
    expect(await screen.findByText('4 errores · 1 mejora')).toBeInTheDocument()
  })

  it('shows no counters while they are asked for', async () => {
    server.use(
      classSessionHandlers.active(session),
      http.get('/api/class-sessions/:id/entries', () => delay('infinite')),
    )

    renderIndicator()

    expect(await screen.findByText('Clase en curso · 00:42')).toBeInTheDocument()
    expect(screen.queryByText(/errores|error ·/)).not.toBeInTheDocument()
  })

  it('leaves the counters out when they cannot be asked', async () => {
    server.use(
      classSessionHandlers.active(session),
      classSessionHandlers.entriesUnavailable(session.id),
    )

    const { queryClient } = renderIndicator()

    expect(await screen.findByText('Clase en curso · 00:42')).toBeInTheDocument()
    await vi.waitFor(() => {
      expect(queryClient.getQueryState(['class-sessions', session.id, 'entries'])?.status).toBe(
        'error',
      )
    })
    expect(screen.queryByText(/mejora/)).not.toBeInTheDocument()
  })

  it('is not shown on the screen of the class itself', async () => {
    server.use(classSessionHandlers.active(session))

    renderRoutes(
      [{ path: ACTIVE_CLASS_SESSION_PATH, element: <ClassSessionIndicator /> }],
      ACTIVE_CLASS_SESSION_PATH,
    )

    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(screen.queryByText(/Clase en curso/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Empezar clase/ })).not.toBeInTheDocument()
  })
})
