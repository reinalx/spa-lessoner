import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import {
  classSession,
  classSessionEntries,
  classSessionHandlers,
  classSessionOverview,
  classSessionSummary,
  classSessionPath,
} from '@/features/class-sessions'
import { entry, type Entry } from '@/features/entries'
import { tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

const at = (day: number, hours: number, minutes: number) =>
  new Date(2026, 9, day, hours, minutes).toISOString()

const sarah = classSession({
  id: 'sarah',
  title: 'Clase con Sarah',
  startedAt: at(13, 18, 0),
  endedAt: at(13, 19, 5),
})
const thursday = classSession({
  id: 'thursday',
  startedAt: at(8, 19, 30),
  endedAt: at(8, 20, 28),
})
const sessions = [sarah, thursday]

const during = entry({
  id: 'during',
  originalText: 'She explained me the problem.',
  correctedText: 'She explained the problem to me.',
  classSessionId: sarah.id,
  occurredAt: at(13, 18, 30),
})
const later = entry({
  id: 'later',
  originalText: 'I have 30 years.',
  correctedText: 'I am 30 years old.',
  classSessionId: sarah.id,
  occurredAt: at(14, 21, 15),
})

interface World {
  entries: Entry[]
  patches: { id: string; body: Record<string, unknown> }[]
  failUndo: boolean
}

let world: World

function serve() {
  const entriesOf = (id: string) =>
    world.entries
      .filter(({ classSessionId }) => classSessionId === id)
      .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
  const summaryOf = (id: string) => {
    const session = sessions.find((candidate) => candidate.id === id) ?? sarah
    const count = entriesOf(id).length
    return classSessionSummary({ session, entryCount: count, errorCount: count })
  }
  server.use(
    authHandlers.signedIn(),
    tagsHandlers.list(),
    classSessionHandlers.none(),
    classSessionHandlers.list(() => sessions.map((session) => classSessionOverview({ session }))),
    http.get('/api/class-sessions/:id/summary', ({ params }) =>
      HttpResponse.json(summaryOf(String(params.id))),
    ),
    http.get('/api/class-sessions/:id/entries', ({ params }) =>
      HttpResponse.json(classSessionEntries(entriesOf(String(params.id)))),
    ),
    http.patch('/api/entries/:id', async ({ request, params }) => {
      const body = (await request.json()) as {
        classSession?: { id: string | null }
        correctedText?: string
      }
      const id = String(params.id)
      world.patches.push({ id, body })
      if (world.failUndo && world.patches.length > 1) return HttpResponse.error()
      world.entries = world.entries.map((candidate) =>
        candidate.id === id
          ? {
              ...candidate,
              classSessionId: body.classSession ? body.classSession.id : candidate.classSessionId,
            }
          : candidate,
      )
      return HttpResponse.json(world.entries.find((candidate) => candidate.id === id))
    }),
  )
}

async function openSarah() {
  const view = renderRoutes(routes, classSessionPath(sarah.id))
  await screen.findByRole('heading', { level: 1, name: 'Clase con Sarah' })
  await screen.findByRole('heading', { name: /^Entradas · / })
  return { ...view, person: userEvent.setup() }
}

async function moveTheEntryDuringTheClass(
  person: ReturnType<typeof userEvent.setup>,
  destination: string | RegExp,
) {
  const [, edit] = await screen.findAllByRole('button', { name: 'Editar entrada' })
  if (!edit) throw new Error('The class has no entry to edit')
  await person.click(edit)
  const sheet = await screen.findByRole('dialog', { name: 'Editar entrada' })
  await person.click(await within(sheet).findByRole('button', { name: /^Cambiar la clase/ }))
  await person.click(await screen.findByRole('option', { name: destination }))
  await person.click(within(sheet).getByRole('button', { name: 'Guardar cambios' }))
}

beforeEach(() => {
  world = { entries: [during, later], patches: [], failUndo: false }
  serve()
})

describe.each(['mobile', 'desktop'] as const)('assigning entries to classes (%s)', (viewport) => {
  beforeEach(() => {
    setViewport(viewport)
  })

  it('marks only the entry logged after the class, with its date and time', async () => {
    await openSarah()

    expect(screen.getAllByText('Apuntada después')).toHaveLength(1)
    expect(screen.getByText('mié 14 oct · 21:15')).toBeInTheDocument()
    expect(screen.getByText('18:30')).toBeInTheDocument()
  })

  it('opens the class it was moved to with the notice, and the entry leaves the old one', async () => {
    const { person, router } = await openSarah()

    await moveTheEntryDuringTheClass(person, /Clase del jue 8 oct/)

    await screen.findByRole('heading', { level: 1, name: 'Clase del jue 8 oct' })
    expect(router.state.location.pathname).toBe(classSessionPath(thursday.id))
    expect(await screen.findByText('Movida a «Clase del jue 8 oct»')).toBeInTheDocument()
    expect(await screen.findByText('She explained me the problem.')).toBeInTheDocument()
    expect(screen.getByText('Apuntada después')).toBeInTheDocument()
    expect(world.patches[0]?.body).toEqual({ classSession: { id: thursday.id } })
  })

  it('undoes the move: sends the previous class and goes back to it', async () => {
    const { person, router } = await openSarah()
    await moveTheEntryDuringTheClass(person, /Clase del jue 8 oct/)
    await screen.findByText('Movida a «Clase del jue 8 oct»')

    await person.click(screen.getByRole('button', { name: 'Deshacer' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe(classSessionPath(sarah.id))
    })
    expect(world.patches[1]).toEqual({ id: during.id, body: { classSession: { id: sarah.id } } })
    expect(await screen.findByText('She explained me the problem.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Entradas · 2' })).toBeInTheDocument()
  })

  it('stays in the class when the class is removed, and says where it was removed from', async () => {
    const { person, router } = await openSarah()

    await moveTheEntryDuringTheClass(person, 'Sin clase')

    expect(await screen.findByText('Quitada de «Clase con Sarah»')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(classSessionPath(sarah.id))
    expect(world.patches[0]?.body).toEqual({ classSession: { id: null } })
    await waitFor(() => {
      expect(screen.queryByText('She explained me the problem.')).not.toBeInTheDocument()
    })

    await person.click(screen.getByRole('button', { name: 'Deshacer' }))

    expect(await screen.findByText('She explained me the problem.')).toBeInTheDocument()
    expect(world.patches[1]?.body).toEqual({ classSession: { id: sarah.id } })
  })

  it('warns when the move cannot be undone', async () => {
    world.failUndo = true
    const { person } = await openSarah()
    await moveTheEntryDuringTheClass(person, /Clase del jue 8 oct/)
    await screen.findByText('Movida a «Clase del jue 8 oct»')

    await person.click(screen.getByRole('button', { name: 'Deshacer' }))

    expect(await screen.findByText('No se ha podido deshacer el cambio.')).toBeInTheDocument()
  })
})

describe('the class in progress', () => {
  it('marks no entry as logged late', async () => {
    const running = classSession({ id: 'running', title: 'Clase en curso', endedAt: null })
    server.use(
      classSessionHandlers.active(running),
      classSessionHandlers.entries(
        running.id,
        classSessionEntries([entry({ classSessionId: running.id, occurredAt: at(14, 21, 15) })]),
      ),
    )
    renderRoutes(routes, '/clases/en-curso')

    expect(await screen.findByText('21:15')).toBeInTheDocument()
    expect(screen.queryByText('Apuntada después')).not.toBeInTheDocument()
  })
})

describe('the global sheet', () => {
  it('registers an entry in a past class with the field of the sheet', async () => {
    const registrations: unknown[] = []
    server.use(
      http.post('/api/entries', async ({ request }) => {
        registrations.push(await request.json())
        return HttpResponse.json(
          entry({ classSessionId: thursday.id, occurredAt: new Date().toISOString() }),
          { status: 201 },
        )
      }),
    )
    renderRoutes(routes, '/clases')
    const person = userEvent.setup()
    await person.click(await screen.findByRole('button', { name: 'Nueva entrada' }))
    const sheet = await screen.findByRole('dialog', { name: 'Nueva entrada' })

    await person.click(await within(sheet).findByRole('button', { name: /^Cambiar la clase/ }))
    await person.click(await screen.findByRole('option', { name: /Clase del jue 8 oct/ }))
    await person.type(within(sheet).getByLabelText('Lo que dije'), 'I have 30 years')
    await person.type(within(sheet).getByLabelText('Cómo se dice'), 'I am 30 years old')
    await person.click(within(sheet).getByRole('button', { name: 'Guardar' }))

    await screen.findByText('Guardada en la clase. Ya puedes apuntar la siguiente.')
    expect(registrations[0]).toMatchObject({ classSession: { id: thursday.id } })
  })
})
