import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import {
  ACTIVE_CLASS_SESSION_PATH,
  classSession,
  classSessionEntries,
  classSessionHandlers,
  classSessionOverview,
  classSessionPath,
  classSessionSummary,
} from '@/features/class-sessions'
import { entry, type Entry } from '@/features/entries'
import { tagNamed, tagsHandlers } from '@/features/tags'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

const at = (hours: number, minutes: number) => new Date(2026, 9, 8, hours, minutes).toISOString()

const finished = classSession({
  title: 'Clase con Sarah',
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

function serveTheClass(state: { session: typeof finished; entries: Entry[] }) {
  const pendingCount = () => state.entries.filter(({ pending }) => pending).length
  server.use(
    authHandlers.signedIn(),
    tagsHandlers.list(),
    classSessionHandlers.none(),
    classSessionHandlers.list(() => [
      classSessionOverview({
        session: state.session,
        entryCount: state.entries.length,
        errorCount: state.entries.length,
        pendingCount: pendingCount(),
      }),
    ]),
    classSessionHandlers.summary(finished.id, () =>
      classSessionSummary({
        session: state.session,
        entryCount: state.entries.length,
        errorCount: state.entries.length,
        pendingCount: pendingCount(),
      }),
    ),
    classSessionHandlers.entries(finished.id, () => classSessionEntries(state.entries)),
    classSessionHandlers.updateAccepted(finished, (request) => {
      state.session = { ...finished, title: request.title ?? null }
    }),
    http.patch('/api/entries/:id', ({ params }) => {
      state.entries = state.entries.map((item) =>
        item.id === params.id
          ? { ...item, explanation: 'Why', tags: [tagNamed('Gramática')], pending: false }
          : item,
      )
      return Response.json(state.entries.find(({ id }) => id === params.id))
    }),
  )
}

async function openTheClass(path = '/clases') {
  const view = renderRoutes(routes, path)
  const person = userEvent.setup()
  await person.click(await screen.findByRole('link', { name: /^Clase / }))
  await screen.findByRole('heading', { level: 1, name: /^Clase / })
  return { ...view, person }
}

describe('past classes inside the app', () => {
  it('opens a class from the list with its entries, and goes back to the list', async () => {
    serveTheClass({ session: finished, entries: entriesOfTheClass() })

    const { router, person } = await openTheClass()

    expect(router.state.location.pathname).toBe(classSessionPath(finished.id))
    expect(await screen.findByRole('heading', { name: 'Entradas · 6' })).toBeInTheDocument()
    expect(screen.queryByText(/Clase finalizada a las/)).not.toBeInTheDocument()

    await person.click(screen.getByRole('button', { name: 'Volver' }))

    expect(router.state.location.pathname).toBe('/clases')
    expect(await screen.findByRole('heading', { name: 'Octubre 2026 · 1 clase' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Clase con Sarah' })).toBeInTheDocument()
  })

  it('offers Ajustes in the menu of the class and comes back to it', async () => {
    serveTheClass({ session: finished, entries: entriesOfTheClass() })
    const { person, router } = await openTheClass()

    await person.click(await screen.findByRole('button', { name: 'Más opciones' }))
    await person.click(screen.getByRole('menuitem', { name: 'Ajustes' }))
    await person.click(await screen.findByRole('link', { name: 'Volver' }))

    expect(router.state.location.pathname).toBe(classSessionPath(finished.id))
  })

  it('shows the new title in the list after editing it from the class', async () => {
    serveTheClass({ session: finished, entries: entriesOfTheClass() })
    const { person } = await openTheClass()

    await person.click(await screen.findByRole('button', { name: 'Más opciones' }))
    await person.click(screen.getByRole('menuitem', { name: 'Editar título y nota' }))
    const sheet = screen.getByRole('dialog', { name: 'Título y nota' })
    await person.clear(within(sheet).getByLabelText(/Título/))
    await person.type(within(sheet).getByLabelText(/Título/), 'Clase con Tom')
    await person.click(within(sheet).getByRole('button', { name: 'Guardar' }))
    await screen.findByRole('heading', { level: 1, name: 'Clase con Tom' })
    await person.click(screen.getByRole('button', { name: 'Volver' }))

    expect(await screen.findByRole('link', { name: 'Clase con Tom' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Clase con Sarah' })).not.toBeInTheDocument()
  })

  it('shows one pending entry less in the list after completing one from the class', async () => {
    serveTheClass({ session: finished, entries: entriesOfTheClass() })
    const { person, router } = await openTheClass()
    await screen.findByText('2 entradas pendientes')

    const [complete] = screen.getAllByRole('button', { name: 'Completar' })
    if (!complete) throw new Error('The class has no pending entry to complete')
    await person.click(complete)
    const sheet = await screen.findByRole('dialog', { name: 'Editar entrada' })
    await person.type(within(sheet).getByLabelText(/Explicación/), 'Why')
    await person.click(await within(sheet).findByRole('button', { name: 'Gramática' }))
    await person.click(within(sheet).getByRole('button', { name: 'Guardar cambios' }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    await person.click(screen.getByRole('button', { name: 'Volver' }))

    expect(router.state.location.pathname).toBe('/clases')
    expect(await screen.findByText(/· 1 pendiente$/)).toBeInTheDocument()
    expect(screen.queryByText(/2 pendientes/)).not.toBeInTheDocument()
  })

  it('lists a class that has just been finished first', async () => {
    const earlier = classSessionOverview({
      session: classSession({
        id: crypto.randomUUID(),
        title: 'Clase de repaso',
        startedAt: at(10, 0),
        endedAt: at(11, 0),
      }),
    })
    const inProgress = { ...finished, endedAt: null }
    let classes = [earlier]
    server.use(
      authHandlers.signedIn(),
      tagsHandlers.list(),
      classSessionHandlers.active(inProgress),
      classSessionHandlers.entries(finished.id, classSessionEntries(entriesOfTheClass())),
      classSessionHandlers.summary(finished.id, classSessionSummary({ session: finished })),
      classSessionHandlers.list(() => classes),
      classSessionHandlers.finishAccepted(finished, () => {
        classes = [classSessionOverview({ session: finished }), earlier]
        server.use(classSessionHandlers.none())
      }),
    )
    const { router } = renderRoutes(routes, '/clases')
    await screen.findByRole('link', { name: 'Clase de repaso' })
    const person = userEvent.setup()

    await act(() => router.navigate(ACTIVE_CLASS_SESSION_PATH))
    await person.click(await screen.findByRole('button', { name: 'Finalizar' }))
    await person.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Finalizar' }),
    )
    await screen.findByRole('heading', { level: 1, name: 'Clase con Sarah' })
    await act(() => router.navigate('/clases'))

    await waitFor(() => {
      expect(
        screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent),
      ).toEqual(['Clase con Sarah', 'Clase de repaso'])
    })
  })
})
