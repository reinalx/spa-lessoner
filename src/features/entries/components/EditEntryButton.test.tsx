import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setReducedMotion } from '@/shared/test/matchMedia'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { tagNamed, tagsHandlers } from '@/features/tags'
import { entriesHandlers, entry, type CapturedEdit } from '../testing/entriesHandlers'
import { EditEntryButton } from './EditEntryButton'

const OFFLINE = 'Sin conexión. Los cambios no se han guardado, pero siguen aquí.'
const UNEXPECTED = 'No se han podido guardar los cambios. Inténtalo de nuevo.'
const MISSING = 'Pendiente: falta la explicación'
const MISSING_BOTH = 'Pendiente: falta la explicación y las etiquetas'
const MISSING_TAGS = 'Pendiente: faltan las etiquetas'

const explained = entry({
  originalText: 'I have 30 years',
  correctedText: 'I am 30 years old',
  explanation: 'Age goes with to be',
  tags: [tagNamed('Gramática')],
  pending: false,
})
const pending = entry({ originalText: 'I have 30 years', correctedText: 'I am 30 years old' })

function captureEdits() {
  const edits: CapturedEdit[] = []
  return { edits, onEdit: (edit: CapturedEdit) => edits.push(edit) }
}

async function open(saved = explained, variant: 'edit' | 'complete' = 'edit') {
  const user = userEvent.setup()
  const view = renderWithProviders(<EditEntryButton entry={saved} variant={variant} />)
  await user.click(
    screen.getByRole('button', { name: variant === 'edit' ? 'Editar entrada' : 'Completar' }),
  )
  return { user, ...view }
}

const original = () => screen.getByLabelText('Lo que dije')
const corrected = () => screen.getByLabelText('Cómo se dice')
const explanation = () => screen.getByLabelText(/Explicación/)
const save = () => screen.getByRole('button', { name: /Guardar cambios|Guardando|Reintentar/ })
const sheet = () => screen.queryByRole('dialog', { name: 'Editar entrada' })

async function replace(user: ReturnType<typeof userEvent.setup>, field: HTMLElement, text: string) {
  await user.clear(field)
  await user.type(field, text)
}

describe('EditEntryButton', () => {
  beforeEach(() => {
    server.use(tagsHandlers.list())
  })

  afterEach(() => {
    document.cookie = 'XSRF-TOKEN=; max-age=0'
  })

  describe('opening', () => {
    it('opens the sheet with the values of the entry and the focus on what was said', async () => {
      await open()

      expect(sheet()).toBeInTheDocument()
      expect(original()).toHaveValue('I have 30 years')
      expect(corrected()).toHaveValue('I am 30 years old')
      expect(explanation()).toHaveValue('Age goes with to be')
      expect(original()).toHaveFocus()
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
      expect(save()).toHaveTextContent('Guardar cambios')
    })

    it('has no date field', async () => {
      await open()

      expect(screen.queryByLabelText(/fecha/i)).not.toBeInTheDocument()
    })

    it('does not mount the sheet until it is opened', () => {
      renderWithProviders(<EditEntryButton entry={explained} />)

      expect(sheet()).not.toBeInTheDocument()
    })

    it('opens a pending entry with what it is missing and the way to add the explanation', async () => {
      await open(pending)

      expect(screen.getByText(MISSING_BOTH)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Añadir explicación' })).toBeInTheDocument()
      expect(screen.queryByLabelText(/Explicación/)).not.toBeInTheDocument()
    })

    it('opens "Completar" with the explanation shown and focused', async () => {
      await open(pending, 'complete')

      expect(explanation()).toBeVisible()
      expect(explanation()).toHaveFocus()
    })

    it('stops asking for the explanation once it is written, and for the tags once chosen', async () => {
      const { user } = await open(pending)

      await user.click(screen.getByRole('button', { name: 'Añadir explicación' }))
      await user.type(explanation(), 'Age goes with to be')
      expect(screen.getByText(MISSING_TAGS)).toBeInTheDocument()

      await user.click(await screen.findByRole('button', { name: 'Gramática' }))

      expect(screen.queryByText(/Pendiente/)).not.toBeInTheDocument()
    })

    it('keeps the explanation field while it is cleared', async () => {
      const { user } = await open()

      await user.clear(explanation())

      expect(explanation()).toBeInTheDocument()
      expect(screen.getByText(MISSING)).toBeInTheDocument()
    })
  })

  describe('saving', () => {
    it('sends only what changed, trimmed, with the CSRF token, and closes', async () => {
      document.cookie = 'XSRF-TOKEN=token-1'
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.edited(explained, onEdit))
      const { user } = await open()

      await replace(user, corrected(), '  I am thirty  ')
      await user.click(save())

      await waitFor(() => {
        expect(sheet()).not.toBeInTheDocument()
      })
      expect(edits).toHaveLength(1)
      expect(edits[0]?.id).toBe(explained.id)
      expect(edits[0]?.body).toEqual({ correctedText: 'I am thirty' })
      expect(edits[0]?.headers.get('X-XSRF-TOKEN')).toBe('token-1')
      expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument()
    })

    it('saves with Enter in the corrected phrase', async () => {
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.edited(explained, onEdit))
      const { user } = await open()

      await replace(user, original(), 'I has 30 years')
      await user.type(corrected(), '{Enter}')

      await waitFor(() => {
        expect(edits).toHaveLength(1)
      })
      expect(edits[0]?.body).toEqual({ originalText: 'I has 30 years' })
    })

    it('sends an empty explanation when it is cleared', async () => {
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.edited(explained, onEdit))
      const { user } = await open()

      await user.clear(explanation())
      await user.click(save())

      await waitFor(() => {
        expect(edits[0]?.body).toEqual({ explanation: '' })
      })
    })

    it.each([
      ['nothing changed', () => Promise.resolve()],
      [
        'only spaces were added',
        async (user: ReturnType<typeof userEvent.setup>) => {
          await user.type(original(), '  ')
        },
      ],
    ])('closes without sending anything when %s', async (_case, change) => {
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.edited(explained, onEdit))
      const { user } = await open()

      await change(user)
      await user.click(save())

      expect(sheet()).not.toBeInTheDocument()
      expect(edits).toHaveLength(0)
      expect(screen.queryByText('Cambios guardados.')).not.toBeInTheDocument()
    })

    it('shows that it is saving, sends once and does not close', async () => {
      let requests = 0
      let respond!: () => void
      const response = new Promise<void>((resolve) => {
        respond = resolve
      })
      server.use(
        http.patch('/api/entries/:id', async () => {
          requests++
          await response
          return HttpResponse.json(explained)
        }),
      )
      const { user } = await open()
      await replace(user, corrected(), 'I am thirty')

      await user.click(save())
      expect(await screen.findByRole('button', { name: /Guardando/ })).toBeDisabled()
      await user.type(corrected(), '{Enter}')
      await user.click(screen.getByRole('button', { name: 'Cancelar' }))
      fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))
      await user.click(screen.getByRole('button', { name: 'Cerrar' }))

      expect(sheet()).toBeInTheDocument()
      respond()
      await waitFor(() => {
        expect(sheet()).not.toBeInTheDocument()
      })
      expect(requests).toBe(1)
    })

    it('says that a pending entry is now complete', async () => {
      server.use(entriesHandlers.edited(pending))
      const { user } = await open(pending)

      await user.click(screen.getByRole('button', { name: 'Añadir explicación' }))
      await user.type(explanation(), 'Age goes with to be')
      await user.click(await screen.findByRole('button', { name: 'Gramática' }))
      await user.click(save())

      expect(await screen.findByText('Entrada completada.')).toBeInTheDocument()
      expect(screen.queryByText('Cambios guardados.')).not.toBeInTheDocument()
    })

    it('says that the changes are saved when the entry stays pending', async () => {
      server.use(entriesHandlers.edited(pending))
      const { user } = await open(pending)

      await replace(user, original(), 'I has 30 years')
      await user.click(save())

      expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument()
    })
  })

  describe('cancelling', () => {
    it.each([
      ['Cancelar', () => userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))],
      ['Cerrar', () => userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))],
      [
        'Escape',
        () => fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true })),
      ],
      ['a click outside', () => userEvent.click(screen.getByRole('dialog'))],
    ])('closes with %s without sending anything', async (_way, close) => {
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.edited(explained, onEdit))
      const { user } = await open()
      await replace(user, original(), 'Something else')

      await close()

      expect(sheet()).not.toBeInTheDocument()
      expect(edits).toHaveLength(0)
    })

    it('opens again with the saved values', async () => {
      const { user } = await open()
      await replace(user, original(), 'Something else')
      await user.click(screen.getByRole('button', { name: 'Cancelar' }))

      await user.click(screen.getByRole('button', { name: 'Editar entrada' }))

      expect(original()).toHaveValue('I have 30 years')
    })
  })

  describe('required fields', () => {
    it('marks the blank phrase, focuses it, keeps the rest and sends nothing', async () => {
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.edited(explained, onEdit))
      const { user } = await open()
      await replace(user, original(), 'Something else')

      await user.clear(corrected())
      await user.click(save())

      expect(corrected()).toBeInvalid()
      expect(screen.getByText('Escribe cómo se dice')).toBeInTheDocument()
      expect(corrected()).toHaveFocus()
      expect(original()).toHaveValue('Something else')
      expect(sheet()).toBeInTheDocument()
      expect(edits).toHaveLength(0)
    })

    it('marks the field the server rejects and keeps what was written', async () => {
      server.use(entriesHandlers.editInvalid('explanation'))
      const { user } = await open()

      await replace(user, explanation(), 'Too long, says the server')
      await user.click(save())

      expect(await screen.findByText('Revisa la explicación')).toBeInTheDocument()
      expect(explanation()).toBeInvalid()
      expect(explanation()).toHaveValue('Too long, says the server')
    })
  })

  describe('failures', () => {
    it('keeps the changes and offers to retry when there is no connection', async () => {
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.editOffline(onEdit))
      const { user } = await open()
      await replace(user, corrected(), 'I am thirty')

      await user.click(save())

      expect(await screen.findByText(OFFLINE)).toBeInTheDocument()
      expect(corrected()).toHaveValue('I am thirty')
      expect(save()).toHaveTextContent('Reintentar')

      server.use(entriesHandlers.edited(explained, onEdit))
      await user.click(save())

      expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument()
      expect(edits).toHaveLength(2)
      expect(edits[1]?.body).toEqual(edits[0]?.body)
      expect(sheet()).not.toBeInTheDocument()
    })

    it('keeps the changes when the server fails', async () => {
      server.use(entriesHandlers.editServerError())
      const { user } = await open()
      await replace(user, corrected(), 'I am thirty')

      await user.click(save())

      expect(await screen.findByText(UNEXPECTED)).toBeInTheDocument()
      expect(corrected()).toHaveValue('I am thirty')
      expect(save()).toHaveTextContent('Reintentar')
    })

    it('closes and says so when the entry no longer exists', async () => {
      server.use(entriesHandlers.editNotFound())
      const { user } = await open()
      await replace(user, corrected(), 'I am thirty')

      await user.click(save())

      expect(await screen.findByText('Esta entrada ya no existe.')).toBeInTheDocument()
      expect(sheet()).not.toBeInTheDocument()
    })

    it('shows no notice when the session has ended', async () => {
      server.use(entriesHandlers.editSessionExpired())
      const { user } = await open()
      await replace(user, corrected(), 'I am thirty')

      await user.click(save())

      await waitFor(() => {
        expect(save()).toHaveTextContent('Guardar cambios')
      })
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  it('slides the sheet out before removing it', async () => {
    setReducedMotion(false)
    const { user } = await open()

    await user.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(sheet()).toHaveAttribute('data-closing')
    await waitFor(() => {
      expect(sheet()).not.toBeInTheDocument()
    })
  })
})
