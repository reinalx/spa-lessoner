import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AddEntryButton, entriesHandlers } from '@/features/entries'
import { tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { useStartClassOnSave } from '../hooks/useStartClassOnSave'
import { classSession, classSessionHandlers } from '../testing/classSessionHandlers'
import { classSessionFieldSlot } from './classSessionFieldSlot'

const NEW_CLASS = 'Empezar una clase ahora'

function NewEntry() {
  const prepareClass = useStartClassOnSave()
  return <AddEntryButton renderClassField={classSessionFieldSlot} prepareClass={prepareClass} />
}

async function openSheet() {
  const user = userEvent.setup()
  renderWithProviders(<NewEntry />)
  await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))
  return { user, dialog: screen.getByRole('dialog', { name: 'Nueva entrada' }) }
}

async function chooseNewClass(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: /^Cambiar la clase/ }))
  await user.click(await screen.findByRole('option', { name: NEW_CLASS }))
}

async function writeAndSave(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Lo que dije'), 'I have 30 years')
  await user.type(screen.getByLabelText('Cómo se dice'), 'I am 30 years old')
  await user.click(screen.getByRole('button', { name: /Guardar|Reintentar/ }))
}

function track() {
  const requests: string[] = []
  const entryBodies: unknown[] = []
  server.use(
    classSessionHandlers.startAccepted((body) => {
      requests.push(`class ${JSON.stringify(body)}`)
      server.use(classSessionHandlers.active(classSession({ endedAt: null })))
    }),
    entriesHandlers.registered(({ body }) => {
      requests.push('entry')
      entryBodies.push(body)
    }),
  )
  return { requests, entryBodies }
}

describe('starting a class from the class field', () => {
  beforeEach(() => {
    setViewport('mobile')
    server.use(tagsHandlers.list(), classSessionHandlers.none(), classSessionHandlers.listEmpty())
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('offers it first on mobile and says that it starts when saving', async () => {
    const { user, dialog } = await openSheet()

    await user.click(await screen.findByRole('button', { name: /^Cambiar la clase/ }))
    const options = await screen.findAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual([NEW_CLASS, 'Sin clase'])

    await user.click(screen.getByRole('option', { name: NEW_CLASS }))

    expect(within(dialog).getByText('Clase nueva')).toBeInTheDocument()
    expect(within(dialog).getByText('Empieza al guardar')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Cambiar la clase/ })).toHaveFocus()
  })

  it('is not offered on desktop', async () => {
    setViewport('desktop')
    const { user } = await openSheet()

    await user.click(await screen.findByRole('button', { name: /^Cambiar la clase/ }))

    expect(await screen.findByRole('option', { name: 'Sin clase' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: NEW_CLASS })).not.toBeInTheDocument()
  })

  it('starts the class when saving and then sends the entry without classSession', async () => {
    const { requests, entryBodies } = track()
    const { user, dialog } = await openSheet()
    await chooseNewClass(user)

    await writeAndSave(user)

    await screen.findByText(/^Guardada/)
    expect(requests).toEqual(['class {"title":null,"note":null,"finishActive":false}', 'entry'])
    expect(entryBodies[0]).not.toHaveProperty('classSession')
    expect(within(dialog).getByText('En curso')).toBeInTheDocument()
  })

  it('starts nothing when the sheet is closed without saving', async () => {
    const { requests } = track()
    const { user, dialog } = await openSheet()
    await chooseNewClass(user)

    await user.click(within(dialog).getByRole('button', { name: 'Cerrar' }))
    await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))

    expect(await within(dialog).findByText('Sin clase')).toBeInTheDocument()
    expect(requests).toEqual([])
  })

  it('does not send the entry when the class cannot start, and keeps what was written', async () => {
    const entries: unknown[] = []
    server.use(
      classSessionHandlers.startUnavailable(),
      entriesHandlers.registered(({ body }) => entries.push(body)),
    )
    const { user } = await openSheet()
    await chooseNewClass(user)

    await writeAndSave(user)

    expect(await screen.findByText('No se ha podido guardar. Inténtalo de nuevo.')).toBeVisible()
    expect(entries).toEqual([])
    expect(screen.getByLabelText('Lo que dije')).toHaveValue('I have 30 years')
    expect(screen.getByText('Clase nueva')).toBeInTheDocument()
  })

  it('retries the entry in the started class without starting another one', async () => {
    const started: unknown[] = []
    server.use(
      classSessionHandlers.startAccepted((body) => started.push(body)),
      entriesHandlers.serverError(),
    )
    const { user } = await openSheet()
    await chooseNewClass(user)
    await writeAndSave(user)
    await screen.findByText('No se ha podido guardar. Inténtalo de nuevo.')

    const { entryBodies } = track()
    await user.click(screen.getByRole('button', { name: /Guardar|Reintentar/ }))

    await waitFor(() => {
      expect(entryBodies).toHaveLength(1)
    })
    expect(started).toHaveLength(1)
    expect(entryBodies[0]).not.toHaveProperty('classSession')
  })
})
