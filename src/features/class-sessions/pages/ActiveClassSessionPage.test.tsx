import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LogoutMenuItem } from '@/features/auth'
import { entriesHandlers, entry } from '@/features/entries'
import { tagNamed, tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { ACTIVE_CLASS_SESSION_PATH } from '../paths'
import {
  classSession,
  classSessionEntries,
  classSessionHandlers,
} from '../testing/classSessionHandlers'
import { ActiveClassSessionPage } from './ActiveClassSessionPage'

const NOW = new Date(2026, 9, 13, 18, 42).getTime()
const STARTED_AT = new Date(2026, 9, 13, 18, 0).toISOString()
const FAKE_CLOCK: Parameters<typeof vi.useFakeTimers>[0] = {
  toFake: ['Date', 'setInterval', 'clearInterval'],
  now: NOW,
}

const session = classSession({
  title: 'Clase con Sarah',
  note: 'Passive voice',
  startedAt: STARTED_AT,
})

const at = (hours: number, minutes: number) => new Date(2026, 9, 13, hours, minutes).toISOString()

const entriesOfTheClass = () => [
  entry({
    originalText: 'The bridge was build in 1990.',
    correctedText: 'The bridge was built in 1990.',
    occurredAt: at(18, 41),
    explanation: 'Verb to be plus participle',
    pending: false,
  }),
  entry({
    originalText: 'We arrived to Madrid at night.',
    correctedText: 'We arrived in Madrid at night.',
    occurredAt: at(18, 14),
  }),
  entry({
    originalText: 'I have 30 years.',
    correctedText: 'I am 30 years old.',
    occurredAt: at(18, 6),
  }),
]

function renderScreen(initialPath: string = ACTIVE_CLASS_SESSION_PATH) {
  return renderRoutes(
    [
      { path: '/', element: <p>Registros</p> },
      { path: '/clases', element: <p>Clases</p> },
      {
        path: ACTIVE_CLASS_SESSION_PATH,
        element: (
          <ActiveClassSessionPage accountMenu={(close) => <LogoutMenuItem onFailure={close} />} />
        ),
      },
    ],
    initialPath,
  )
}

function serve(data = classSessionEntries(entriesOfTheClass())) {
  server.use(classSessionHandlers.active(session), classSessionHandlers.entries(session.id, data))
}

beforeEach(() => {
  vi.useFakeTimers(FAKE_CLOCK)
  server.use(tagsHandlers.list())
})

afterEach(() => {
  vi.useRealTimers()
})

function firstRow(): HTMLElement {
  const [row] = screen.getAllByRole('row').slice(1)
  if (!row) throw new Error('The table has no entries')
  return row
}

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

describe('ActiveClassSessionPage header', () => {
  it('shows the title, the time in class, when it started and the note', async () => {
    serve()

    renderScreen()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Clase con Sarah' }),
    ).toBeInTheDocument()
    expect(screen.getByText('En curso · 00:42')).toBeInTheDocument()
    expect(screen.getByText('Empezó a las 18:00')).toBeInTheDocument()
    expect(screen.getByText('Passive voice')).toBeInTheDocument()
  })

  it('names a class without title after its day', async () => {
    server.use(
      classSessionHandlers.active(classSession({ startedAt: STARTED_AT })),
      classSessionHandlers.entries(session.id, classSessionEntries()),
    )

    renderScreen()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Clase del mar 13 oct' }),
    ).toBeInTheDocument()
  })

  it('says yesterday when the class began the day before', async () => {
    server.use(
      classSessionHandlers.active(
        classSession({ startedAt: new Date(2026, 9, 12, 18, 0).toISOString() }),
      ),
      classSessionHandlers.entries(session.id, classSessionEntries()),
    )

    renderScreen()

    expect(await screen.findByText('Empezó ayer a las 18:00')).toBeInTheDocument()
  })

  it('advances the time by itself', async () => {
    serve()
    renderScreen()
    await screen.findByText('En curso · 00:42')

    await act(() => vi.advanceTimersByTimeAsync(60_000))

    expect(screen.getByText('En curso · 00:43')).toBeInTheDocument()
  })

  it('offers to finish the class', async () => {
    serve()

    renderScreen()
    await screen.findByText('En curso · 00:42')

    expect(screen.getByRole('button', { name: 'Finalizar' })).toBeInTheDocument()
  })

  it('goes back to the screen the user came from', async () => {
    serve()
    const { router } = renderScreen('/')
    await act(() => router.navigate(ACTIVE_CLASS_SESSION_PATH))
    await screen.findByText('En curso · 00:42')

    await user().click(screen.getByRole('button', { name: 'Volver' }))

    expect(router.state.location.pathname).toBe('/')
  })

  it('goes to Clases when the class is the first screen', async () => {
    serve()
    const { router } = renderScreen()
    await screen.findByText('En curso · 00:42')

    await user().click(screen.getByRole('button', { name: 'Volver' }))

    expect(router.state.location.pathname).toBe('/clases')
  })

  describe('menu', () => {
    it('edits the title and the note of the class', async () => {
      let current = session
      server.use(
        classSessionHandlers.active(() => current),
        classSessionHandlers.entries(session.id, classSessionEntries()),
        classSessionHandlers.updateAccepted(session, (request) => {
          current = { ...session, title: request.title ?? null }
        }),
      )
      renderScreen()
      await screen.findByText('En curso · 00:42')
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

    it('has the log out only on a phone', async () => {
      serve()
      renderScreen()
      await screen.findByText('En curso · 00:42')
      await user().click(screen.getByRole('button', { name: 'Más opciones' }))

      expect(screen.getByRole('menuitem', { name: /Cerrar sesión/ })).toBeInTheDocument()
    })

    it('has no log out on a desktop, where the side menu has it', async () => {
      setViewport('desktop')
      serve()
      renderScreen()
      await screen.findByText('En curso · 00:42')
      await user().click(screen.getByRole('button', { name: 'Más opciones' }))

      expect(screen.getByRole('menuitem', { name: 'Editar título y nota' })).toBeInTheDocument()
      expect(screen.queryByRole('menuitem', { name: /Cerrar sesión/ })).not.toBeInTheDocument()
    })
  })
})

describe('ActiveClassSessionPage counters', () => {
  it('shows the errors and the improvements', async () => {
    serve(classSessionEntries(entriesOfTheClass().concat(entry()), { errorCount: 4 }))

    renderScreen()

    expect(await screen.findByRole('group', { name: '4 errores' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '0 mejoras' })).toBeInTheDocument()
  })

  it('uses the singular for one', async () => {
    serve(classSessionEntries([entry()], { improvementCount: 1, errorCount: 1 }))

    renderScreen()

    expect(await screen.findByRole('group', { name: '1 error' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '1 mejora' })).toBeInTheDocument()
  })
})

describe('ActiveClassSessionPage entries', () => {
  it('lists the cards, the most recent first, on a phone', async () => {
    serve()

    renderScreen()

    const cards = await screen.findAllByRole('article')
    expect(cards.map((card) => within(card).getByText(/^\d\d:\d\d$/).textContent)).toEqual([
      '18:41',
      '18:14',
      '18:06',
    ])
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.queryByRole('form', { name: 'Nueva entrada' })).not.toBeInTheDocument()
  })

  it('lists a table with the fixed form on a desktop', async () => {
    setViewport('desktop')
    serve()

    renderScreen()

    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Hora',
      'Tipo',
      'Lo que dije',
      'Cómo se dice',
      'Etiquetas',
      'Acciones',
    ])
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
    expect(screen.getByRole('form', { name: 'Nueva entrada' })).toBeInTheDocument()
    expect(screen.getByText('Se guarda en esta clase')).toBeInTheDocument()
    expect(within(firstRow()).getByText('18:41')).toBeInTheDocument()
  })

  it('marks as pending the entries without explanation', async () => {
    serve()

    renderScreen()

    await screen.findAllByRole('article')
    expect(screen.getAllByRole('img', { name: 'Pendiente' })).toHaveLength(2)
  })

  it('shows the empty state of a phone with the counters at zero', async () => {
    serve(classSessionEntries())

    renderScreen()

    expect(await screen.findByText('Aún no has apuntado nada')).toBeInTheDocument()
    expect(
      screen.getByText(/Cuando te corrijan algo, pulsa «Añadir»\. Lo que guardes aparecerá aquí/),
    ).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '0 errores' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '0 mejoras' })).toBeInTheDocument()
  })

  it('shows the empty state of a desktop under the form', async () => {
    setViewport('desktop')
    serve(classSessionEntries())

    renderScreen()

    expect(await screen.findByText('Aún no has apuntado nada')).toBeInTheDocument()
    expect(screen.getByText(/escríbelo arriba y pulsa Enter/)).toBeInTheDocument()
    expect(screen.getByRole('form', { name: 'Nueva entrada' })).toBeInTheDocument()
  })
})

describe('ActiveClassSessionPage loading and errors', () => {
  it('shows a skeleton and announces it while the class loads', () => {
    server.use(http.get('/api/class-sessions/active', () => delay('infinite')))

    renderScreen()

    expect(screen.getByText('Cargando la clase…')).toBeInTheDocument()
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(screen.queryByText('Aún no has apuntado nada')).not.toBeInTheDocument()
  })

  it('shows the skeleton while the entries load', async () => {
    server.use(
      classSessionHandlers.active(session),
      http.get('/api/class-sessions/:id/entries', () => delay('infinite')),
    )

    renderScreen()

    expect(await screen.findByText('Cargando la clase…')).toBeInTheDocument()
    expect(screen.queryByRole('group')).not.toBeInTheDocument()
  })

  it('explains the failure, keeps the way to add and retries', async () => {
    server.use(
      classSessionHandlers.active(session),
      classSessionHandlers.entriesUnavailable(session.id),
    )
    renderScreen()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se ha podido cargar la clase. La clase sigue en curso y lo que apuntes se guardará en ella.',
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Clase en curso' })).toBeInTheDocument()

    server.use(classSessionHandlers.entries(session.id, classSessionEntries(entriesOfTheClass())))
    await user().click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findAllByRole('article')).toHaveLength(3)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('explains the failure when the class itself cannot be asked', async () => {
    server.use(classSessionHandlers.activeUnavailable())

    renderScreen()

    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })

  it('replaces the route with Clases when there is no class in progress', async () => {
    server.use(classSessionHandlers.none())
    const { router } = renderScreen('/')
    await act(() => router.navigate(ACTIVE_CLASS_SESSION_PATH))

    expect(await screen.findByText('Clases')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/clases')

    await act(() => router.navigate(-1))

    expect(router.state.location.pathname).toBe('/')
  })
})

describe('ActiveClassSessionPage adding entries', () => {
  const saved = entry({
    originalText: 'Everybody were happy.',
    correctedText: 'Everybody was happy.',
    classSessionId: session.id,
    occurredAt: at(18, 43),
  })

  function serveAServerThatKeepsEntries() {
    const requests = { active: 0, entries: 0 }
    let stored = entriesOfTheClass()
    let held = false
    server.use(
      http.get('/api/class-sessions/active', () => {
        requests.active++
        return HttpResponse.json(session)
      }),
      http.get('/api/class-sessions/:id/entries', async () => {
        requests.entries++
        if (held) await delay(50)
        return HttpResponse.json(classSessionEntries(stored))
      }),
      http.post('/api/entries', () => {
        stored = [saved, ...stored]
        held = true
        return HttpResponse.json(saved, { status: 201 })
      }),
    )
    return requests
  }

  it('puts an entry saved in the fixed form first, highlighted, and counts it', async () => {
    setViewport('desktop')
    const requests = serveAServerThatKeepsEntries()
    renderScreen()
    await screen.findByRole('table')
    const person = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

    await person.type(screen.getByLabelText('Lo que dije'), 'Everybody were happy.{Enter}')
    await person.type(screen.getByLabelText('Cómo se dice'), 'Everybody was happy.{Enter}')

    expect(await screen.findByRole('group', { name: '4 errores' })).toBeInTheDocument()
    expect(within(firstRow()).getByText('Everybody were happy.')).toBeInTheDocument()
    expect(firstRow().className).toMatch(/highlighted/)
    expect(screen.getByLabelText('Lo que dije')).toHaveValue('')
    expect(screen.getByLabelText('Lo que dije')).toHaveFocus()
    expect(screen.getByText('Guardada. Ya puedes apuntar la siguiente.')).toBeInTheDocument()

    await waitFor(() => {
      expect(requests).toEqual({ active: 2, entries: 2 })
    })
    expect(screen.queryByText('Cargando la clase…')).not.toBeInTheDocument()
    expect(screen.getByRole('group', { name: '4 errores' })).toBeInTheDocument()
  })

  it('lets go of the highlight after a few seconds', async () => {
    vi.useRealTimers()
    vi.useFakeTimers({ now: NOW, shouldAdvanceTime: true })
    setViewport('desktop')
    serveAServerThatKeepsEntries()
    renderScreen()
    await screen.findByRole('table')
    const person = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    await person.type(screen.getByLabelText('Lo que dije'), 'Everybody were happy.{Enter}')
    await person.type(screen.getByLabelText('Cómo se dice'), 'Everybody was happy.{Enter}')
    await screen.findByRole('group', { name: '4 errores' })

    await act(() => vi.advanceTimersByTimeAsync(4000))

    expect(firstRow().className).not.toMatch(/highlighted/)
  })
})

describe('ActiveClassSessionPage editing entries', () => {
  const pendingEntry = entry({
    originalText: 'We arrived to Madrid at night.',
    correctedText: 'We arrived in Madrid at night.',
    occurredAt: at(18, 14),
    classSessionId: session.id,
  })

  function serveAServerThatEditsEntries() {
    const edits: unknown[] = []
    let stored = [pendingEntry]
    server.use(
      classSessionHandlers.active(session),
      http.get('/api/class-sessions/:id/entries', () =>
        HttpResponse.json(classSessionEntries(stored)),
      ),
      http.patch('/api/entries/:id', async ({ request }) => {
        const body = (await request.json()) as { correctedText?: string; explanation?: string }
        edits.push(body)
        const edited = {
          ...pendingEntry,
          correctedText: body.correctedText ?? pendingEntry.correctedText,
          explanation: body.explanation ?? pendingEntry.explanation,
          pending: !(body.explanation ?? pendingEntry.explanation),
        }
        stored = [edited]
        return HttpResponse.json(edited)
      }),
    )
    return edits
  }

  it('shows the corrected phrase of an edited entry without reloading', async () => {
    const edits = serveAServerThatEditsEntries()
    renderScreen()
    const person = user()
    await person.click(await screen.findByRole('button', { name: 'Editar entrada' }))

    await person.clear(screen.getByLabelText('Cómo se dice'))
    await person.type(screen.getByLabelText('Cómo se dice'), 'We got to Madrid at night.')
    await person.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument()
    expect(await screen.findByText('got')).toHaveProperty('tagName', 'MARK')
    expect(edits).toEqual([{ correctedText: 'We got to Madrid at night.' }])
  })

  it('stops marking as pending an entry that is completed', async () => {
    serveAServerThatEditsEntries()
    renderScreen()
    const person = user()
    await person.click(await screen.findByRole('button', { name: 'Completar' }))

    await person.type(screen.getByLabelText(/Explicación/), 'Arrive in a city')
    await person.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Entrada completada.')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByRole('img', { name: 'Pendiente' })).not.toBeInTheDocument()
    })
    expect(screen.getByText('Arrive in a city')).toBeInTheDocument()
  })

  it('leaves the list as it was when the edit is cancelled', async () => {
    const edits = serveAServerThatEditsEntries()
    renderScreen()
    const person = user()
    await person.click(await screen.findByRole('button', { name: 'Editar entrada' }))
    await person.type(screen.getByLabelText('Lo que dije'), ' and more')

    await person.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('We arrived to Madrid at night.')).toBeInTheDocument()
    expect(edits).toEqual([])
  })

  it('drops a deleted entry from the class and its counters', async () => {
    const other = entry({ occurredAt: at(18, 6), classSessionId: session.id })
    let stored = [pendingEntry, other]
    server.use(
      classSessionHandlers.active(session),
      classSessionHandlers.entries(session.id, () => classSessionEntries(stored)),
      entriesHandlers.remove((id) => {
        stored = stored.filter((kept) => kept.id !== id)
      }),
    )
    renderScreen()
    const person = user()
    expect(await screen.findByRole('group', { name: '2 errores' })).toBeInTheDocument()

    await person.click(
      screen.getAllByRole('button', { name: 'Editar entrada' })[0] ?? document.body,
    )
    await person.click(screen.getByRole('button', { name: 'Eliminar entrada' }))

    expect(await screen.findByText('Entrada eliminada')).toBeInTheDocument()
    expect(await screen.findByRole('group', { name: '1 error' })).toBeInTheDocument()
    expect(screen.queryByText('We arrived to Madrid at night.')).not.toBeInTheDocument()
  })

  it('has an edit button on every row of the desktop table', async () => {
    setViewport('desktop')
    serveAServerThatEditsEntries()
    renderScreen()

    await screen.findByRole('table')

    expect(within(firstRow()).getByRole('button', { name: 'Editar entrada' })).toBeInTheDocument()
    expect(within(firstRow()).getByRole('button', { name: 'Completar' })).toBeInTheDocument()
  })
})

describe('ActiveClassSessionPage tags', () => {
  const grammar = tagNamed('Gramática')

  it('shows the chips of the tags of each entry in the cards and the table', async () => {
    const tagged = entry({ occurredAt: at(18, 41), tags: [grammar], pending: false })
    server.use(
      classSessionHandlers.active(session),
      classSessionHandlers.entries(session.id, classSessionEntries([tagged])),
    )
    renderScreen()

    const card = await screen.findByRole('article')
    expect(within(card).getByRole('list', { name: 'Etiquetas' })).toHaveTextContent('Gramática')
  })

  it('shows an entry saved with a tag with its chip, and asks for the tags again', async () => {
    setViewport('desktop')
    let tagRequests = 0
    let stored: ReturnType<typeof entry>[] = []
    server.use(
      classSessionHandlers.active(session),
      http.get('/api/class-sessions/:id/entries', () =>
        HttpResponse.json(classSessionEntries(stored)),
      ),
      tagsHandlers.list(undefined, () => tagRequests++),
      http.post('/api/entries', async ({ request }) => {
        const body = (await request.json()) as { tagIds?: string[] }
        const saved = entry({
          originalText: 'Everybody were happy.',
          correctedText: 'Everybody was happy.',
          classSessionId: session.id,
          tags: body.tagIds?.includes(grammar.id) ? [grammar] : [],
        })
        stored = [saved]
        return HttpResponse.json(saved, { status: 201 })
      }),
    )
    renderScreen()
    await screen.findByRole('form', { name: 'Nueva entrada' })
    const person = user()

    await person.type(screen.getByLabelText('Lo que dije'), 'Everybody were happy.')
    await person.type(screen.getByLabelText('Cómo se dice'), 'Everybody was happy.')
    await person.click(screen.getByRole('button', { name: 'Añadir explicación y etiquetas' }))
    await person.click(await screen.findByRole('button', { name: 'Gramática' }))
    await person.click(screen.getByRole('button', { name: /^Guardar/ }))

    const table = await screen.findByRole('table')
    expect(await within(table).findByText('Gramática')).toBeInTheDocument()
    await waitFor(() => {
      expect(tagRequests).toBe(2)
    })
  })
})
