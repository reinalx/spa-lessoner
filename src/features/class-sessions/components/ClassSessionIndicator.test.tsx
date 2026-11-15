import { act, cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { classSession, classSessionHandlers } from '../testing/classSessionHandlers'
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
