import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { authHandlers } from '@/features/auth'
import {
  ACTIVE_CLASS_SESSION_PATH,
  classSession,
  classSessionEntries,
  classSessionHandlers,
} from '@/features/class-sessions'
import { entriesHandlers } from '@/features/entries'
import { metricsHandlers } from '@/features/metrics'
import { tagsHandlers } from '@/features/tags'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

let requests = 0

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-10T10:00:00Z') })
  requests = 0
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    entriesHandlers.pendingCount(0),
    metricsHandlers.noEvolution(),
    metricsHandlers.noErrorsByTag(),
    metricsHandlers.summary({}, () => {
      requests += 1
    }),
  )
})

afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

const average = () => screen.findByRole('region', { name: 'Errores por clase' })

describe('the metrics of a period inside the app', () => {
  it('opens on this month against the previous one', async () => {
    renderRoutes(routes, '/metricas')

    await average()

    expect(screen.getByRole('radio', { name: 'Mes' })).toBeChecked()
    expect(screen.getByRole('button', { name: /^1–10 dic frente a 1–10 nov/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Métricas' })).toBeInTheDocument()
  })

  it('explains the class in progress in place of the general band on a phone', async () => {
    const session = classSession({
      startedAt: new Date(Date.now() - 42 * 60_000).toISOString(),
    })
    server.use(
      classSessionHandlers.active(session),
      classSessionHandlers.entries(session.id, classSessionEntries()),
    )
    const { router } = renderRoutes(routes, '/metricas')

    const notice = await screen.findByText('Entra en la media cuando la termines')
    const link = notice.closest('a')

    expect(link).toHaveTextContent('Clase en curso · 00:42')
    const bands = screen.getAllByRole('link', { name: /Ver clase/ })
    expect(bands.filter((band) => !band.closest('[class*="desktopOnly"]'))).toEqual([link])

    await userEvent.click(notice)

    expect(router.state.location.pathname).toBe(ACTIVE_CLASS_SESSION_PATH)
  })

  it('records an error from an empty period and asks for the summary again', async () => {
    const user = userEvent.setup()
    server.use(
      tagsHandlers.list(),
      entriesHandlers.registered(),
      metricsHandlers.summary(
        {
          current: {
            errors: 0,
            improvements: 0,
            classes: 0,
            errorsPerClass: null,
            errorsPerImprovement: null,
          },
          previous: null,
          changes: null,
        },
        () => {
          requests += 1
        },
      ),
    )
    renderRoutes(routes, '/metricas')

    await user.click(await screen.findByRole('button', { name: 'Registrar un error' }))
    const sheet = within(screen.getByRole('dialog', { name: 'Nueva entrada' }))
    await user.type(sheet.getByLabelText('Lo que dije'), 'I have 30 years')
    await user.type(sheet.getByLabelText('Cómo se dice'), 'I am 30 years old')
    server.use(
      metricsHandlers.summary({}, () => {
        requests += 1
      }),
    )
    await user.click(sheet.getByRole('button', { name: 'Guardar' }))

    expect(await average()).toHaveTextContent('3,5')
    await waitFor(() => {
      expect(requests).toBe(2)
    })
  })
})
