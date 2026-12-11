import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { entriesHandlers } from '@/features/entries'
import { metricsHandlers } from '@/features/metrics'
import { tagsHandlers } from '@/features/tags'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

let evolutionRequests: URLSearchParams[]
let summaryRequests: number
let listRequests: URLSearchParams[]

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-10T10:00:00Z') })
  evolutionRequests = []
  summaryRequests = 0
  listRequests = []
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    classSessionHandlers.listEmpty(),
    tagsHandlers.list(),
    entriesHandlers.pendingCount(0),
    entriesHandlers.list([], (query) => {
      listRequests.push(query)
    }),
    metricsHandlers.summary({}, () => {
      summaryRequests += 1
    }),
    metricsHandlers.evolution({}, (query) => {
      evolutionRequests.push(query)
    }),
    metricsHandlers.noErrorsByTag(),
  )
})

afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

const evolution = () => screen.findByRole('region', { name: 'Evolución' })
const period = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}:`) })

describe('the evolution inside the app', () => {
  it('goes by months for this month and by weeks for this week', async () => {
    const user = userEvent.setup()
    renderRoutes(routes, '/metricas')
    await screen.findByText('Por meses · desde abril')
    expect(evolutionRequests.at(-1)?.get('granularity')).toBe('MONTH')
    expect(evolutionRequests.at(-1)?.get('from')).toBe('2026-12-01')
    expect(evolutionRequests.at(-1)?.get('to')).toBe('2026-12-10')

    await user.click(screen.getByRole('radio', { name: 'Semana' }))

    await screen.findByText('Por semanas · las últimas 12')
    expect(evolutionRequests.at(-1)?.get('granularity')).toBe('WEEK')
    expect(within(await evolution()).getByText('Esta semana')).toBeInTheDocument()
  })

  it('fails on its own, keeping the summary, and retries only itself', async () => {
    server.use(metricsHandlers.evolutionError())
    const user = userEvent.setup()
    renderRoutes(routes, '/metricas')

    expect(await screen.findByText('No se ha podido cargar tu evolución.')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Errores por clase' })).toBeInTheDocument()

    server.use(metricsHandlers.evolution())
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Por meses · desde abril')).toBeInTheDocument()
    expect(summaryRequests).toBe(1)
  })

  it('leaves only the empty state without activity', async () => {
    server.use(
      metricsHandlers.summary({
        current: {
          errors: 0,
          improvements: 0,
          classes: 0,
          errorsPerClass: null,
          errorsPerImprovement: null,
        },
        previous: null,
        changes: null,
      }),
      metricsHandlers.noEvolution(),
    )
    renderRoutes(routes, '/metricas')

    await screen.findByText('Nada apuntado en este periodo')
    await waitFor(() => {
      expect(screen.queryByRole('region', { name: 'Evolución' })).not.toBeInTheDocument()
    })
  })

  it.each([
    ['Semana', 'Semana del 16 nov', 'Ver los 11 registros', '2026-11-16', '2026-11-22'],
    ['Mes', 'Diciembre', 'Ver los 20 registros', '2026-12-01', '2026-12-10'],
  ])('opens the entries behind a period (%s)', async (shortcut, name, action, from, to) => {
    const user = userEvent.setup()
    const { router } = renderRoutes(routes, '/metricas')
    await user.click(await screen.findByRole('radio', { name: shortcut }))
    await user.click(await period(name))

    await user.click(screen.getByRole('button', { name: action }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/')
    })
    await waitFor(() => {
      expect(listRequests.length).toBeGreaterThan(0)
    })
    const query = new Map(listRequests.at(-1))
    query.delete('page')
    query.delete('size')
    expect(Object.fromEntries(query)).toEqual({
      occurredFrom: from,
      occurredTo: to,
      timeZone: new Intl.DateTimeFormat().resolvedOptions().timeZone,
    })
  })
})
