import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  EditEntryButton,
  entriesHandlers,
  entry,
  type CapturedEdit,
  type Entry,
} from '@/features/entries'
import { tagNamed, tagsHandlers } from '@/features/tags'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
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

const logged = entry({
  originalText: 'I have 30 years',
  correctedText: 'I am 30 years old',
  explanation: 'Age goes with to be',
  tags: [tagNamed('Gramática')],
  pending: false,
  classSessionId: sarah.id,
  occurredAt: at(13, 18, 14),
})

const edits: CapturedEdit[] = []
const moves: [Entry, string | null][] = []

async function open(saved: Entry = logged) {
  const user = userEvent.setup()
  renderWithProviders(
    <EditEntryButton
      entry={saved}
      renderClassField={classSessionFieldSlot}
      onMoved={(entryMoved, from) => moves.push([entryMoved, from])}
    />,
  )
  await user.click(screen.getByRole('button', { name: 'Editar entrada' }))
  return { user, dialog: await screen.findByRole('dialog', { name: 'Editar entrada' }) }
}

async function choose(user: ReturnType<typeof userEvent.setup>, name: string | RegExp) {
  await user.click(await screen.findByRole('button', { name: /^Cambiar la clase/ }))
  await user.click(await screen.findByRole('option', { name }))
}

const save = () => screen.getByRole('button', { name: /^(Guardar cambios|Reintentar)$/ })
const onEdit = (edit: CapturedEdit) => edits.push(edit)

describe('Class field when editing an entry', () => {
  beforeEach(() => {
    edits.length = 0
    moves.length = 0
    server.use(
      tagsHandlers.list(),
      classSessionHandlers.none(),
      classSessionHandlers.list(
        [sarah, thursday].map((session) => classSessionOverview({ session })),
      ),
      classSessionHandlers.summary(sarah.id, classSessionSummary({ session: sarah })),
      entriesHandlers.edited(logged, onEdit),
    )
  })

  it('shows the class of the entry, taken from its summary when it is not cached', async () => {
    const { dialog } = await open()

    expect(await within(dialog).findByText('Clase con Sarah')).toBeInTheDocument()
    expect(within(dialog).getByText('mar 13 oct · 18:00–19:05')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: /^Cambiar la clase/ })).toBeEnabled()
  })

  it('has no date field', async () => {
    await open()

    expect(screen.queryByLabelText(/fecha/i)).not.toBeInTheDocument()
  })

  it('proposes no class for an entry without one', async () => {
    const { dialog } = await open(entry({ ...logged, classSessionId: null }))

    expect(within(dialog).getByText('Sin clase')).toBeInTheDocument()
  })

  it('sends only the class when moving the entry, and tells where it was moved from', async () => {
    const { user } = await open()
    await choose(user, /Clase del jue 8 oct/)

    await user.click(save())

    await waitFor(() => {
      expect(moves).toHaveLength(1)
    })
    expect(edits[0]?.body).toEqual({ classSession: { id: 'thursday' } })
    expect(moves[0]?.[0].classSessionId).toBe('thursday')
    expect(moves[0]?.[1]).toBe('sarah')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sends a null id when taking the entry out of its class', async () => {
    const { user } = await open()
    await choose(user, 'Sin clase')

    await user.click(save())

    await waitFor(() => {
      expect(moves).toHaveLength(1)
    })
    expect(edits[0]?.body).toEqual({ classSession: { id: null } })
    expect(moves[0]?.[1]).toBe('sarah')
  })

  it('warns that the entry keeps its date when it is after the end of the new class', async () => {
    const { user, dialog } = await open()

    await choose(user, /Clase del jue 8 oct/)

    expect(
      within(dialog).getByText(
        'Conserva su fecha, mar 13 oct a las 18:14, posterior a esa clase. Aparecerá como apuntada después.',
      ),
    ).toBeInTheDocument()
  })

  it('does not warn when choosing again the class the entry already has', async () => {
    const { user, dialog } = await open()

    await choose(user, /Clase del jue 8 oct/)
    expect(within(dialog).getByText(/Conserva su fecha/)).toBeInTheDocument()
    await choose(user, /Clase con Sarah/)

    expect(within(dialog).queryByText(/Conserva su fecha/)).not.toBeInTheDocument()
  })

  it('does not warn when the entry falls inside the new class', async () => {
    const earlier = entry({ ...logged, occurredAt: at(8, 20, 21), classSessionId: null })
    const { user, dialog } = await open(earlier)

    await choose(user, /Clase del jue 8 oct/)

    expect(within(dialog).queryByText(/Conserva su fecha/)).not.toBeInTheDocument()
  })

  it('closes without sending anything when the same class is chosen again', async () => {
    const { user } = await open()
    await choose(user, /Clase con Sarah/)

    await user.click(save())

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(edits).toHaveLength(0)
    expect(moves).toHaveLength(0)
  })

  it('does not call onMoved when the class does not change', async () => {
    const { user } = await open()
    await user.clear(screen.getByLabelText('Cómo se dice'))
    await user.type(screen.getByLabelText('Cómo se dice'), 'I am thirty')

    await user.click(save())

    expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument()
    expect(edits[0]?.body).not.toHaveProperty('classSession')
    expect(moves).toHaveLength(0)
  })

  describe('with a class in progress', () => {
    beforeEach(() => {
      server.use(classSessionHandlers.active(inProgress))
    })

    it('shows the class of the entry fixed, says when it can change and does not send it', async () => {
      const { user, dialog } = await open()

      expect(await within(dialog).findByText('Clase con Sarah')).toBeInTheDocument()
      expect(
        within(dialog).getByText(
          'Podrás cambiar la clase de esta entrada cuando termine la que está en curso.',
        ),
      ).toBeInTheDocument()
      expect(within(dialog).queryByRole('button', { name: /^Cambiar/ })).not.toBeInTheDocument()
      expect(within(dialog).getByRole('img', { name: /No se puede cambiar/ })).toBeInTheDocument()

      await user.clear(screen.getByLabelText('Cómo se dice'))
      await user.type(screen.getByLabelText('Cómo se dice'), 'I am thirty')
      await user.click(save())

      await screen.findByText('Cambios guardados.')
      expect(edits[0]?.body).not.toHaveProperty('classSession')
    })
  })

  describe('when the server refuses the class', () => {
    it('keeps the sheet open with the edit and says a class is in progress', async () => {
      server.use(entriesHandlers.editClassInProgress(inProgress, onEdit))
      const { user, dialog } = await open()
      await choose(user, /Clase del jue 8 oct/)
      server.use(classSessionHandlers.active(inProgress))

      await user.click(save())

      expect(
        await screen.findByText(
          'Hay una clase en curso: podrás cambiar la clase de esta entrada cuando termine.',
        ),
      ).toBeInTheDocument()
      expect(screen.getByRole('dialog', { name: 'Editar entrada' })).toBeInTheDocument()
      expect(await within(dialog).findByText('Clase con Sarah')).toBeInTheDocument()
      await waitFor(() => {
        expect(within(dialog).queryByRole('button', { name: /^Cambiar/ })).not.toBeInTheDocument()
      })
      expect(moves).toHaveLength(0)
    })

    it('keeps the sheet open and asks for another class when the one chosen is gone', async () => {
      server.use(entriesHandlers.editClassNotFound(onEdit))
      const { user, dialog } = await open()
      await choose(user, /Clase del jue 8 oct/)

      await user.click(save())

      expect(await screen.findByText('Esa clase ya no existe. Elige otra.')).toBeInTheDocument()
      expect(within(dialog).getByText('Clase con Sarah')).toBeInTheDocument()
      expect(moves).toHaveLength(0)
    })
  })
})
