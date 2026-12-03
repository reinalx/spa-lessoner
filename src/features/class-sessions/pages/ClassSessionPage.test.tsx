import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { entry } from '@/features/entries'
import { mostUsed, tagNamed, tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { ACTIVE_CLASS_SESSION_PATH, classSessionPath } from '../paths'
import {
  classSession,
  classSessionEntries,
  classSessionHandlers,
  classSessionSummary,
} from '../testing/classSessionHandlers'
import { ClassSessionPage } from './ClassSessionPage'

const at = (hours: number, minutes: number) => new Date(2026, 9, 13, hours, minutes).toISOString()

const finished = classSession({
  title: 'Clase con Sarah',
  note: 'Passive voice',
  startedAt: at(18, 0),
  endedAt: at(19, 5),
})

const entriesOfTheClass = () => [
  entry({ classSessionId: finished.id, occurredAt: at(18, 50), pending: false, explanation: 'x' }),
  entry({ classSessionId: finished.id, occurredAt: at(18, 43) }),
  entry({ classSessionId: finished.id, occurredAt: at(18, 35) }),
  entry({ classSessionId: finished.id, occurredAt: at(18, 20), pending: false, explanation: 'x' }),
  entry({ classSessionId: finished.id, occurredAt: at(18, 10), pending: false, explanation: 'x' }),
  entry({ classSessionId: finished.id, occurredAt: at(18, 5), pending: false, explanation: 'x' }),
]

const summaryOf = (overrides: Parameters<typeof classSessionSummary>[0] = {}) =>
  classSessionSummary({
    session: finished,
    entryCount: 6,
    errorCount: 5,
    improvementCount: 1,
    pendingCount: 2,
    ...overrides,
  })

function serve(
  summary = summaryOf(),
  list: ReturnType<typeof entriesOfTheClass> = entriesOfTheClass(),
) {
  server.use(
    classSessionHandlers.summary(finished.id, summary),
    classSessionHandlers.entries(finished.id, classSessionEntries(list)),
    tagsHandlers.list(),
  )
}

function renderScreen(path = classSessionPath(finished.id)) {
  return renderRoutes(
    [
      { path: '/', element: <p>Registros</p> },
      { path: '/clases', element: <p>Clases</p> },
      { path: ACTIVE_CLASS_SESSION_PATH, element: <p>Clase en curso</p> },
      { path: '/clases/:id', element: <ClassSessionPage /> },
    ],
    path,
  )
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['Date', 'setInterval', 'clearInterval'],
    now: new Date(2026, 9, 13, 19, 6).getTime(),
  })
})

afterEach(() => {
  vi.useRealTimers()
})

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

describe('ClassSessionPage header', () => {
  it('shows the title, the time range with the duration and the note', async () => {
    serve()

    renderScreen()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Clase con Sarah' }),
    ).toBeInTheDocument()
    expect(screen.getByText('mar 13 oct · 18:00–19:05 · 1 h 05 min')).toBeInTheDocument()
    expect(screen.getByText('Passive voice')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Finalizar' })).not.toBeInTheDocument()
    expect(screen.queryByText(/Clase finalizada a las/)).not.toBeInTheDocument()
  })

  it.each([
    [60, 'mar 13 oct · 18:00–19:05 · 1 h'],
    [45, 'mar 13 oct · 18:00–19:05 · 45 min'],
  ])('writes a duration of %i minutes', async (durationMinutes, text) => {
    serve(summaryOf({ durationMinutes }))

    renderScreen()

    expect(await screen.findByText(text)).toBeInTheDocument()
  })

  it('goes back to the screen the user came from', async () => {
    serve()
    const { router } = renderScreen('/')
    await act(() => router.navigate(classSessionPath(finished.id)))
    await screen.findByText('Clase con Sarah')

    await user().click(screen.getByRole('button', { name: 'Volver' }))

    expect(router.state.location.pathname).toBe('/')
  })

  it('goes to Clases when the class is the first screen', async () => {
    serve()
    const { router } = renderScreen()
    await screen.findByText('Clase con Sarah')

    await user().click(screen.getByRole('button', { name: 'Volver' }))

    expect(router.state.location.pathname).toBe('/clases')
  })

  it('edits the title and the note from the menu', async () => {
    let current = finished
    server.use(
      classSessionHandlers.summary(finished.id, () => summaryOf({ session: current })),
      classSessionHandlers.entries(finished.id, classSessionEntries(entriesOfTheClass())),
      classSessionHandlers.updateAccepted(finished, (request) => {
        current = { ...finished, title: request.title ?? null }
      }),
      tagsHandlers.list(),
    )
    renderScreen()
    await screen.findByText('Clase con Sarah')
    const person = user()

    await person.click(screen.getByRole('button', { name: 'Más opciones' }))
    await person.click(screen.getByRole('menuitem', { name: 'Editar título y nota' }))
    const sheet = screen.getByRole('dialog', { name: 'Título y nota' })
    await person.clear(within(sheet).getByLabelText(/Título/))
    await person.type(within(sheet).getByLabelText(/Título/), 'Clase de repaso')
    await person.click(within(sheet).getByRole('button', { name: 'Guardar' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Clase de repaso' }),
    ).toBeInTheDocument()
  })

  it('replaces the route when the class is still in progress', async () => {
    serve(summaryOf({ session: { ...finished, endedAt: null }, durationMinutes: null }))

    const { router } = renderScreen()

    expect(await screen.findByText('Clase en curso')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(ACTIVE_CLASS_SESSION_PATH)
  })
})

describe('ClassSessionPage summary', () => {
  it('shows the counters of the server', async () => {
    serve()

    renderScreen()

    expect(await screen.findByRole('group', { name: '5 errores' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '1 mejora' })).toBeInTheDocument()
  })

  it('shows the most repeated tags in order, each against the first', async () => {
    const [grammar, prepositions, literal] = mostUsed(
      'Gramática',
      'Preposiciones',
      'Traducción literal',
    ).slice(0, 3)
    if (!grammar || !prepositions || !literal) throw new Error('The catalog is missing tags')
    serve(
      summaryOf({
        topTags: [
          { tag: grammar, count: 2 },
          { tag: prepositions, count: 1 },
          { tag: literal, count: 1 },
        ],
      }),
    )

    renderScreen()

    const section = await screen.findByRole('region', { name: 'Etiquetas más repetidas' })
    const items = within(section).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual([
      'Gramática2',
      'Preposiciones1',
      'Traducción literal1',
    ])
    const widths = items.map(
      (item) => item.querySelector<HTMLElement>('[aria-hidden] > span')?.style.width,
    )
    expect(widths).toEqual(['100%', '50%', '50%'])
  })

  it('has no section of tags when the class has none', async () => {
    serve()

    renderScreen()
    await screen.findByRole('group', { name: '5 errores' })

    expect(screen.queryByText('Etiquetas más repetidas')).not.toBeInTheDocument()
  })

  it('shows the pending entries card', async () => {
    serve()

    renderScreen()

    expect(await screen.findByText('2 entradas pendientes')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Les falta la explicación o las etiquetas. Mejor ahora, que aún te acuerdas.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Completarlas ahora' })).toBeInTheDocument()
  })

  it('uses the singular for one pending entry', async () => {
    serve(summaryOf({ pendingCount: 1 }))

    renderScreen()

    expect(await screen.findByText('1 entrada pendiente')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Le falta la explicación o las etiquetas. Mejor ahora, que aún te acuerdas.',
      ),
    ).toBeInTheDocument()
  })

  it('shows neither the card nor "Todo completado" when nothing was pending on arrival', async () => {
    serve(summaryOf({ pendingCount: 0 }))

    renderScreen()
    await screen.findByRole('group', { name: '5 errores' })

    expect(screen.queryByText(/entradas? pendientes?/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Todo completado/)).not.toBeInTheDocument()
  })

  it('shows a class without mistakes', async () => {
    serve(summaryOf({ entryCount: 0, errorCount: 0, improvementCount: 0, pendingCount: 0 }), [])

    renderScreen()

    expect(await screen.findByRole('group', { name: '0 errores' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '0 mejoras' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Clase sin errores' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'No apuntaste nada en esta clase. Cuenta como una clase sin errores en tus métricas.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Entradas ·/)).not.toBeInTheDocument()
    expect(screen.queryByText('Etiquetas más repetidas')).not.toBeInTheDocument()
  })
})

describe('ClassSessionPage entries', () => {
  it('lists the cards, the most recent first, on a phone', async () => {
    serve()

    renderScreen()

    expect(await screen.findByRole('heading', { name: 'Entradas · 6' })).toBeInTheDocument()
    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(6)
    expect(cards.map((card) => within(card).getByText(/^\d\d:\d\d$/).textContent)[0]).toBe('18:50')
    expect(screen.getAllByRole('img', { name: 'Pendiente' })).toHaveLength(2)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('lists a table on a desktop', async () => {
    setViewport('desktop')
    serve()

    renderScreen()

    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('replaces the card by "Todo completado" when the last pending entry is completed', async () => {
    const stored = entriesOfTheClass()
    const pendingOnly = stored.filter(({ pending }) => pending)
    let list = stored
    server.use(
      classSessionHandlers.summary(finished.id, () =>
        summaryOf({ pendingCount: list.filter(({ pending }) => pending).length }),
      ),
      classSessionHandlers.entries(finished.id, () => classSessionEntries(list)),
      tagsHandlers.list(),
      http.patch('/api/entries/:id', ({ params }) => {
        list = list.map((item) =>
          item.id === params.id
            ? { ...item, explanation: 'Why', tags: [tagNamed('Gramática')], pending: false }
            : item,
        )
        return Response.json(list.find(({ id }) => id === params.id))
      }),
    )
    renderScreen()
    await screen.findByText('2 entradas pendientes')
    const person = user()

    for (const [index] of pendingOnly.entries()) {
      const [complete] = screen.getAllByRole('button', { name: 'Completar' })
      if (!complete) throw new Error(`No entry to complete at step ${index.toString()}`)
      await person.click(complete)
      const sheet = await screen.findByRole('dialog', { name: 'Editar entrada' })
      await person.type(within(sheet).getByLabelText(/Explicación/), 'Why')
      await person.click(await within(sheet).findByRole('button', { name: 'Gramática' }))
      await person.click(within(sheet).getByRole('button', { name: 'Guardar cambios' }))
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      })
    }

    expect(
      await screen.findByText('Todo completado: no queda ninguna pendiente.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Completarlas ahora' })).not.toBeInTheDocument()
  })
})

describe('ClassSessionPage loading and errors', () => {
  it('shows a skeleton and announces it while the class loads', () => {
    server.use(http.get('/api/class-sessions/:id/summary', () => delay('infinite')))

    renderScreen()

    expect(screen.getByText('Cargando la clase…')).toBeInTheDocument()
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  })

  it('shows the skeleton while the entries load', async () => {
    server.use(
      classSessionHandlers.summary(finished.id, summaryOf()),
      http.get('/api/class-sessions/:id/entries', () => delay('infinite')),
    )

    renderScreen()

    expect(await screen.findByText('Cargando la clase…')).toBeInTheDocument()
    expect(screen.queryByRole('group')).not.toBeInTheDocument()
  })

  it('explains the failure and asks again for the summary and the entries', async () => {
    server.use(classSessionHandlers.summaryUnavailable(finished.id), tagsHandlers.list())
    server.use(classSessionHandlers.entries(finished.id, classSessionEntries(entriesOfTheClass())))
    renderScreen()

    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido cargar la clase.')

    serve()
    await user().click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('group', { name: '5 errores' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('says that the class does not exist and links to Clases', async () => {
    server.use(classSessionHandlers.summaryNotFound(), tagsHandlers.list())
    server.use(
      http.get('/api/class-sessions/:id/entries', () =>
        Response.json(
          { type: 'about:blank', title: 'Not Found', status: 404, code: 'CLASS_SESSION_NOT_FOUND' },
          { status: 404, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    )

    const { router } = renderScreen()

    expect(await screen.findByText('Esta clase no existe.')).toBeInTheDocument()
    await user().click(screen.getByRole('link', { name: 'Ir a Clases' }))
    expect(router.state.location.pathname).toBe('/clases')
  })
})
