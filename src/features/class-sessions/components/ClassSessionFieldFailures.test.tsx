import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AddEntryButton, entriesHandlers, type CapturedRegistration } from '@/features/entries'
import { tagsHandlers } from '@/features/tags'
import { renderWithProviders } from '@/shared/test/render'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { server } from '@/shared/test/server'
import type { ClassSession } from '../model/classSession'
import {
  classSession,
  classSessionHandlers,
  classSessionOverview,
  classSessionSummary,
} from '../testing/classSessionHandlers'
import { classSessionFieldSlot } from './classSessionFieldSlot'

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
const inProgress = classSession({ id: 'running', title: 'Clase en curso', endedAt: null })

const registrations: CapturedRegistration[] = []
let active: ClassSession | null = null

async function openSheet() {
  const user = userEvent.setup()
  const { queryClient } = renderWithProviders(
    <AddEntryButton renderClassField={classSessionFieldSlot} />,
  )
  await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))
  return { user, queryClient, dialog: screen.getByRole('dialog', { name: 'Nueva entrada' }) }
}

async function type(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Lo que dije'), 'I have 30 years')
  await user.type(screen.getByLabelText('Cómo se dice'), 'I am 30 years old')
}

const saveButton = () => screen.getByRole('button', { name: /^(Guardar|Reintentar)$/ })

async function choose(user: ReturnType<typeof userEvent.setup>, name: RegExp) {
  await user.click(await screen.findByRole('button', { name: /^Cambiar la clase/ }))
  await user.click(await screen.findByRole('option', { name }))
}

const onRequest = (registration: CapturedRegistration) => registrations.push(registration)

describe('Class field when saving fails', () => {
  beforeEach(() => {
    registrations.length = 0
    active = null
    server.use(
      tagsHandlers.list(),
      classSessionHandlers.activeNow(() => active),
      classSessionHandlers.list(
        [sarah, thursday].map((session) => classSessionOverview({ session })),
      ),
      classSessionHandlers.summary(thursday.id, classSessionSummary({ session: thursday })),
    )
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('retries with the same key and the same class', async () => {
    server.use(entriesHandlers.offline(onRequest))
    const { user } = await openSheet()
    await choose(user, /Clase con Sarah/)
    await type(user)
    await user.click(saveButton())
    await screen.findByText(/Sin conexión/)

    await user.click(saveButton())

    await waitFor(() => {
      expect(registrations).toHaveLength(2)
    })
    expect(registrations[1]?.headers.get('Idempotency-Key')).toBe(
      registrations[0]?.headers.get('Idempotency-Key'),
    )
    expect(registrations[1]?.body.classSession).toEqual({ id: 'sarah' })
  })

  it('uses a new key when the class changes after a failure', async () => {
    server.use(entriesHandlers.offline(onRequest))
    const { user } = await openSheet()
    await choose(user, /Clase con Sarah/)
    await type(user)
    await user.click(saveButton())
    await screen.findByText(/Sin conexión/)

    await choose(user, /Clase del jue 8 oct/)
    await user.click(saveButton())

    await waitFor(() => {
      expect(registrations).toHaveLength(2)
    })
    expect(registrations[1]?.headers.get('Idempotency-Key')).not.toBe(
      registrations[0]?.headers.get('Idempotency-Key'),
    )
    expect(registrations[1]?.body.classSession).toEqual({ id: 'thursday' })
  })

  it('recovers the class of the draft after reloading the app', async () => {
    server.use(entriesHandlers.offline(onRequest))
    const first = await openSheet()
    await choose(first.user, /Clase del jue 8 oct/)
    await type(first.user)
    await first.user.click(saveButton())
    await screen.findByText(/Sin conexión/)
    document.body.replaceChildren()

    const { dialog } = await openSheet()

    expect(await within(dialog).findByText('Clase del jue 8 oct')).toBeInTheDocument()
    expect(screen.getByLabelText('Lo que dije')).toHaveValue('I have 30 years')
  })

  it('keeps what was written and shows the class in progress when one has started', async () => {
    server.use(entriesHandlers.registerClassInProgress(inProgress, onRequest))
    const { user, dialog } = await openSheet()
    await choose(user, /Clase con Sarah/)
    await type(user)
    active = inProgress
    await user.click(saveButton())

    expect(
      await screen.findByText('Ha empezado una clase. La entrada se guardará en ella.'),
    ).toBeInTheDocument()
    expect(await within(dialog).findByText('En curso')).toBeInTheDocument()
    expect(screen.getByLabelText('Lo que dije')).toHaveValue('I have 30 years')
    expect(saveButton()).toHaveTextContent('Guardar')

    server.use(entriesHandlers.registered(onRequest, inProgress.id))
    await user.click(saveButton())

    await waitFor(() => {
      expect(registrations).toHaveLength(2)
    })
    expect(registrations[1]?.body).not.toHaveProperty('classSession')
    expect(registrations[1]?.headers.get('Idempotency-Key')).not.toBe(
      registrations[0]?.headers.get('Idempotency-Key'),
    )
  })

  it('keeps what was written and asks for another class when the one chosen is gone', async () => {
    server.use(entriesHandlers.registerClassNotFound())
    const { user, dialog } = await openSheet()
    await choose(user, /Clase con Sarah/)
    await type(user)
    await user.click(saveButton())

    expect(await screen.findByText('Esa clase ya no existe. Elige otra.')).toBeInTheDocument()
    expect(within(dialog).getByText('Sin clase')).toBeInTheDocument()
    expect(screen.getByLabelText('Lo que dije')).toHaveValue('I have 30 years')
  })

  it('drops the class chosen when a class starts with the sheet open', async () => {
    const { user, queryClient, dialog } = await openSheet()
    await choose(user, /Clase con Sarah/)
    expect(within(dialog).getByText(/Se apuntará hoy/)).toBeInTheDocument()

    active = inProgress
    invalidateDependentQueries(queryClient, 'entries')

    expect(await within(dialog).findByText('En curso')).toBeInTheDocument()
    expect(within(dialog).queryByText('Clase con Sarah')).not.toBeInTheDocument()
    expect(within(dialog).queryByText(/Se apuntará hoy/)).not.toBeInTheDocument()
  })

  it('does not let change the class while it is still asking for the one in progress', async () => {
    server.use(classSessionHandlers.activePending())
    const { dialog } = await openSheet()

    expect(within(dialog).getByRole('button', { name: /^Cambiar la clase/ })).toBeDisabled()
  })

  it('lets change the class when the one in progress cannot be asked for', async () => {
    server.use(classSessionHandlers.activeUnavailable())
    const { dialog } = await openSheet()

    expect(await within(dialog).findByRole('button', { name: /^Cambiar la clase/ })).toBeEnabled()
  })
})
