import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSession, classSessionHandlers, classSessionSummary } from '@/features/class-sessions'
import { entriesHandlers, entry, type Entry } from '@/features/entries'
import { practiceHandlers } from '@/features/practice'
import { tagNamed, tagsHandlers } from '@/features/tags'
import { setReducedMotion, setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

const at = (day: number, hours: number, minutes: number) =>
  new Date(2026, 9, day, hours, minutes).toISOString()

const lesson = classSession({
  title: 'Clase con Sarah',
  startedAt: at(13, 18, 0),
  endedAt: at(13, 19, 5),
})
const oldest = entry({
  originalText: 'We arrived to Madrid at night.',
  correctedText: 'We arrived in Madrid at night.',
  occurredAt: at(8, 20, 2),
  classSessionId: lesson.id,
})
const middle = entry({
  originalText: 'I have 30 years.',
  correctedText: 'I am 30 years old.',
  explanation: 'Age goes with to be',
  occurredAt: at(9, 10, 0),
})
const newest = entry({
  originalText: 'She go home.',
  correctedText: 'She goes home.',
  tags: [tagNamed('Gramática')],
  occurredAt: at(10, 11, 0),
})
const done = entry({
  originalText: 'Already done.',
  correctedText: 'Already finished.',
  explanation: 'Fine',
  tags: [tagNamed('Gramática')],
  pending: false,
  occurredAt: at(11, 9, 0),
})

function serve(initial: readonly Entry[] = [newest, middle, oldest, done]) {
  let list = [...initial]
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    classSessionHandlers.listEmpty(),
    classSessionHandlers.summary(lesson.id, () => classSessionSummary({ session: lesson })),
    tagsHandlers.list(),
    practiceHandlers.noReminder(),
    entriesHandlers.pendingCount(() => list.filter(({ pending }) => pending).length),
    entriesHandlers.list(() => list),
    http.patch('/api/entries/:id', async ({ request, params }) => {
      const body = (await request.json()) as { explanation?: string; tagIds?: string[] }
      list = list.map((item) => {
        if (item.id !== params.id) return item
        const explanation = body.explanation ?? item.explanation
        const tags = body.tagIds ? [tagNamed('Gramática')] : item.tags
        return { ...item, explanation, tags, pending: !explanation || !tags.length }
      })
      return HttpResponse.json(list.find(({ id }) => id === params.id))
    }),
  )
}

function nth(items: readonly HTMLElement[], index: number): HTMLElement {
  const item = items[index]
  if (!item) throw new Error(`There is no item ${index.toString()}`)
  return item
}

beforeEach(() => {
  setViewport('mobile')
})

describe('the pending count in the navigation', () => {
  it('shows a badge with the count in the name of Registros on mobile', async () => {
    serve()
    renderRoutes(routes, '/')

    expect(await screen.findByRole('link', { name: 'Registros, 3 pendientes' })).toBeInTheDocument()
  })

  it('shows the amber number that leads to Pendientes on desktop', async () => {
    setViewport('desktop')
    serve()
    const { router } = renderRoutes(routes, '/')

    const count = await screen.findByRole('link', { name: '3 pendientes' })
    expect(count).toHaveTextContent(/^3$/)
    expect(count).toHaveAttribute('title', '3 pendientes')
    await userEvent.click(count)

    expect(router.state.location.pathname).toBe('/pendientes')
    expect(
      within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('link', {
        name: /^Registros/,
      }),
    ).toHaveAttribute('aria-current', 'page')
  })

  it('words the number in singular', async () => {
    setViewport('desktop')
    serve([oldest])
    renderRoutes(routes, '/')

    expect(await screen.findByRole('link', { name: '1 pendiente' })).toHaveTextContent(/^1$/)
  })

  it('shows nothing in the navigation when everything is done', async () => {
    setViewport('desktop')
    serve([done])
    renderRoutes(routes, '/')

    await screen.findByText('Already done.')
    expect(
      within(screen.getByRole('navigation', { name: 'Principal' })).getAllByRole('link'),
    ).toHaveLength(4)
    expect(screen.queryByRole('link', { name: /pendiente/ })).not.toBeInTheDocument()
  })

  it('shows nothing when the count cannot be loaded', async () => {
    setViewport('desktop')
    serve()
    server.use(entriesHandlers.pendingCountUnavailable())
    renderRoutes(routes, '/')

    await screen.findByRole('navigation', { name: 'Principal' })
    expect(screen.queryByRole('link', { name: /pendiente/ })).not.toBeInTheDocument()
  })
})

describe('the banner of Registros', () => {
  it('invites to complete the pending entries on mobile', async () => {
    serve()
    const { router } = renderRoutes(routes, '/')

    const banner = await screen.findByRole('link', { name: /3 entradas por completar/ })
    expect(banner).toHaveTextContent(/^3 entradas por completarCompletar$/)
    expect(banner.querySelectorAll('svg')).toHaveLength(1)
    await userEvent.click(banner)

    expect(router.state.location.pathname).toBe('/pendientes')
  })

  it('says it in singular', async () => {
    serve([oldest])
    renderRoutes(routes, '/')

    expect(await screen.findByRole('link', { name: /1 entrada por completar/ })).toBeInTheDocument()
  })

  it('is not shown without pending entries or on desktop', async () => {
    serve([done])
    renderRoutes(routes, '/')
    await screen.findByText('Already done.')

    expect(screen.queryByRole('link', { name: /pendientes?/ })).not.toBeInTheDocument()
  })
})

describe('Pendientes on mobile', () => {
  it('lists the pending entries from the oldest and hides the bottom bar', async () => {
    serve()
    renderRoutes(routes, '/pendientes')

    expect(
      await screen.findByText('3 entradas por completar, las más antiguas primero'),
    ).toBeVisible()
    const cards = screen.getAllByRole('listitem')
    ;[oldest, middle, newest].forEach((item, index) => {
      expect(within(nth(cards, index)).getByText(item.originalText)).toBeInTheDocument()
    })
    expect(within(nth(cards, 0)).getByText('Faltan explicación y etiquetas')).toBeInTheDocument()
    expect(within(nth(cards, 1)).getByText('Faltan las etiquetas')).toBeInTheDocument()
    expect(within(nth(cards, 2)).getByText('Falta la explicación')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Principal' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nueva entrada' })).not.toBeInTheDocument()
  })

  it('goes back to Registros', async () => {
    serve()
    const { router } = renderRoutes(routes, '/pendientes')

    await userEvent.click(await screen.findByRole('link', { name: 'Volver' }))

    expect(router.state.location.pathname).toBe('/')
  })

  it('shows skeletons while loading', async () => {
    serve()
    server.use(entriesHandlers.listPending())
    renderRoutes(routes, '/pendientes')

    expect(await screen.findByText('Cargando tus pendientes…')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Completarlas todas' })).not.toBeInTheDocument()
  })

  it('shows all caught up when nothing is pending', async () => {
    serve([done])
    renderRoutes(routes, '/pendientes')

    expect(await screen.findByRole('heading', { name: 'Todo al día' })).toBeInTheDocument()
    expect(
      screen.getByText('Todas tus entradas tienen explicación y etiquetas.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver a Registros' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Completarlas todas' })).not.toBeInTheDocument()
  })

  it('offers to try again when the list cannot be loaded', async () => {
    serve()
    server.use(entriesHandlers.pendingListUnavailable())
    renderRoutes(routes, '/pendientes')

    expect(await screen.findByText('No se han podido cargar tus pendientes.')).toBeInTheDocument()

    server.resetHandlers()
    serve()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(
      await screen.findByText('3 entradas por completar, las más antiguas primero'),
    ).toBeVisible()
  })
})

describe('Pendientes on desktop', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('shows the table with what each entry lacks and keeps the sidebar', async () => {
    serve()
    renderRoutes(routes, '/pendientes')

    await screen.findByText('Explicación y etiquetas')
    const table = screen.getByRole('table')
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Fecha', 'Tipo', 'Lo que dije', 'Cómo se dice', 'Le falta', 'Acciones'])
    const rows = within(table).getAllByRole('row').slice(1)
    expect(within(nth(rows, 0)).getByText('Explicación y etiquetas')).toBeInTheDocument()
    expect(within(nth(rows, 1)).getByText('Etiquetas')).toBeInTheDocument()
    expect(within(nth(rows, 2)).getByText('Explicación')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nueva entrada' })).toBeInTheDocument()
  })

  it('shows all caught up without a button', async () => {
    serve([done])
    renderRoutes(routes, '/pendientes')

    expect(await screen.findByRole('heading', { name: 'Todo al día' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Volver a Registros' })).not.toBeInTheDocument()
  })
})

describe('completing from Pendientes', () => {
  it('walks through all of them with the class stamp and drops each completed one', async () => {
    serve()
    const person = userEvent.setup()
    renderRoutes(routes, '/pendientes')
    await person.click(await screen.findByRole('button', { name: 'Completarlas todas' }))

    const sheet = await screen.findByRole('dialog', { name: 'Completar pendientes' })
    expect(within(sheet).getByText('1 de 3')).toBeInTheDocument()
    expect(within(sheet).getByText('We arrived to Madrid at night.')).toBeInTheDocument()
    expect(
      await within(sheet).findByText('Clase con Sarah · jue 8 oct · 20:02'),
    ).toBeInTheDocument()
    expect(within(sheet).queryByText('Pendiente')).not.toBeInTheDocument()

    await person.type(within(sheet).getByLabelText(/Explicación/), 'Arrive in a city')
    await person.click(within(sheet).getByRole('button', { name: 'Gramática' }))
    await person.click(within(sheet).getByRole('button', { name: 'Guardar y siguiente' }))

    expect(await within(sheet).findByText('2 de 3')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Entrada completada')
    await person.click(within(sheet).getByRole('button', { name: 'Cerrar' }))

    expect(
      await screen.findByText('2 entradas por completar, las más antiguas primero'),
    ).toBeVisible()
    expect(screen.queryByText('We arrived to Madrid at night.')).not.toBeInTheDocument()
  })

  it('completes a single entry and ends with all caught up', async () => {
    serve([oldest])
    const person = userEvent.setup()
    renderRoutes(routes, '/pendientes')
    await person.click(await screen.findByRole('button', { name: 'Completar' }))

    const sheet = await screen.findByRole('dialog', { name: 'Completar pendientes' })
    expect(within(sheet).getByText('1 de 1')).toBeInTheDocument()
    await person.type(within(sheet).getByLabelText(/Explicación/), 'Arrive in a city')
    await person.click(within(sheet).getByRole('button', { name: 'Gramática' }))
    await person.click(within(sheet).getByRole('button', { name: 'Guardar y terminar' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(await screen.findByRole('heading', { name: 'Todo al día' })).toBeInTheDocument()
  })

  it('leaves the entry pending when it is skipped', async () => {
    serve()
    const person = userEvent.setup()
    renderRoutes(routes, '/pendientes')
    await person.click(await screen.findByRole('button', { name: 'Completarlas todas' }))
    const sheet = await screen.findByRole('dialog', { name: 'Completar pendientes' })

    await person.click(within(sheet).getByRole('button', { name: 'Saltar' }))
    await person.click(within(sheet).getByRole('button', { name: 'Cerrar' }))

    expect(
      await screen.findByText('3 entradas por completar, las más antiguas primero'),
    ).toBeVisible()
  })
})

describe('completing from Pendientes with motion', () => {
  it('lets the sheet slide out with what it was showing', async () => {
    serve()
    const person = userEvent.setup()
    renderRoutes(routes, '/pendientes')
    await person.click(await screen.findByRole('button', { name: 'Completarlas todas' }))
    const sheet = await screen.findByRole('dialog', { name: 'Completar pendientes' })

    // The app splash only lets go of the screen with reduced motion.
    act(() => {
      setReducedMotion(false)
    })
    await person.click(within(sheet).getByRole('button', { name: 'Cerrar' }))

    expect(sheet).toHaveAttribute('data-closing')
    expect(within(sheet).getByText('1 de 3')).toBeInTheDocument()
    await waitFor(() => {
      expect(sheet).not.toBeInTheDocument()
    })
  })
})
