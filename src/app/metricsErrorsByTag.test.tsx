import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { entriesHandlers } from '@/features/entries'
import { metricsHandlers } from '@/features/metrics'
import { tagNamed, tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

let summaryRequests: URLSearchParams[]
let tagRequests: URLSearchParams[]
let listRequests: URLSearchParams[]

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-10T10:00:00Z') })
  setViewport('mobile')
  summaryRequests = []
  tagRequests = []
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
    metricsHandlers.summary({}, (query) => {
      summaryRequests.push(query)
    }),
    metricsHandlers.evolution(),
    metricsHandlers.errorsByTag({}, (query) => {
      tagRequests.push(query)
    }),
  )
})

afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

const section = () => screen.findByRole('region', { name: 'Por tipo de error' })
const activeChips = () => screen.findByRole('group', { name: 'Filtros activos' })

describe('the errors by tag inside the app', () => {
  it('asks for the same ranges as the summary, below the evolution', async () => {
    const user = userEvent.setup()
    renderRoutes(routes, '/metricas')
    await screen.findByRole('heading', { name: 'Dónde más fallo' })
    expect(Object.fromEntries(tagRequests.at(-1) ?? [])).toEqual(
      Object.fromEntries(summaryRequests.at(-1) ?? []),
    )
    expect(
      screen.getByRole('region', { name: 'Evolución' }).compareDocumentPosition(await section()),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)

    await user.click(screen.getByRole('radio', { name: 'Semana' }))

    await waitFor(() => {
      expect(tagRequests.at(-1)?.get('from')).toBe('2026-12-07')
    })
    expect(
      screen.queryByRole('status', { name: 'Cargando los errores por tipo' }),
    ).not.toBeInTheDocument()
  })

  it('fails on its own, keeping the summary, and retries only itself', async () => {
    server.use(metricsHandlers.errorsByTagError())
    const user = userEvent.setup()
    renderRoutes(routes, '/metricas')

    expect(
      await screen.findByText('No se han podido cargar tus errores por tipo.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Errores por clase' })).toBeInTheDocument()
    const asked = summaryRequests.length

    server.use(metricsHandlers.errorsByTag())
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('heading', { name: 'Dónde más fallo' })).toBeInTheDocument()
    expect(summaryRequests).toHaveLength(asked)
  })

  it('opens the entries of a tag with the period, «Error» and the tag as only filters', async () => {
    const user = userEvent.setup()
    renderRoutes(routes, '/metricas')

    await user.click(
      await screen.findByRole('link', {
        name: 'Preposiciones: de 9 a 3 errores. Ver sus registros',
      }),
    )

    const chips = await activeChips()
    expect(within(chips).getByRole('button', { name: /1 dic – 10 dic/ })).toBeInTheDocument()
    expect(within(chips).getByRole('button', { name: 'Quitar filtro Error' })).toBeInTheDocument()
    expect(
      within(chips).getByRole('button', { name: 'Quitar filtro Preposiciones' }),
    ).toBeInTheDocument()
    expect(within(chips).getAllByRole('button')).toHaveLength(3)
    await waitFor(() => {
      expect(listRequests.at(-1)?.get('type')).toBe('ERROR')
    })
    expect(listRequests.at(-1)?.getAll('tagId')).toEqual([tagNamed('Preposiciones').id])
    expect(listRequests.at(-1)?.get('occurredFrom')).toBe('2026-12-01')
    expect(listRequests.at(-1)?.get('occurredTo')).toBe('2026-12-10')
  })

  it('opens the untagged errors from «Sin etiqueta»', async () => {
    const user = userEvent.setup()
    renderRoutes(routes, '/metricas')
    await user.click(await screen.findByRole('button', { name: 'Ver las 10 etiquetas' }))

    await user.click(screen.getByRole('link', { name: /^Sin etiqueta:/ }))

    expect(
      within(await activeChips()).getByRole('button', { name: 'Quitar filtro Sin etiqueta' }),
    ).toBeInTheDocument()
    await waitFor(() => {
      expect(listRequests.at(-1)?.get('untagged')).toBe('true')
    })
    expect(listRequests.at(-1)?.getAll('tagId')).toEqual([])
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

    expect(await screen.findByText('Nada apuntado en este periodo')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByRole('region', { name: 'Por tipo de error' })).not.toBeInTheDocument()
    })
  })
})
