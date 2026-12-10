import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { tagsHandlers } from '@/features/tags'
import { entriesHandlers, type CapturedRegistration } from '../testing/entriesHandlers'
import { AddEntryButton } from './AddEntryButton'

const SAVED = 'Guardada. Ya puedes apuntar la siguiente.'
const OFFLINE = 'Sin conexión. La entrada no se ha guardado, pero lo que has escrito sigue aquí.'
const UNEXPECTED = 'No se ha podido guardar. Inténtalo de nuevo.'

function captureRegistrations() {
  const registrations: CapturedRegistration[] = []
  return {
    registrations,
    onRequest: (registration: CapturedRegistration) => registrations.push(registration),
  }
}

async function openForm() {
  const user = userEvent.setup()
  const view = renderWithProviders(<AddEntryButton />)
  await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))
  return { user, ...view }
}

const original = () => screen.getByLabelText('Lo que dije')
const corrected = () => screen.getByLabelText('Cómo se dice')
const submit = () => screen.getByRole('button', { name: /Guardar|Guardando|Reintentar/ })

async function fillIn(
  user: ReturnType<typeof userEvent.setup>,
  said = 'I have 30 years',
  right = 'I am 30 years old',
) {
  await user.type(original(), said)
  await user.type(corrected(), right)
}

describe('NewEntrySheet', () => {
  beforeEach(() => {
    server.use(tagsHandlers.list())
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('opening and closing', () => {
    it('opens the dialog with the focus on what was said', async () => {
      await openForm()

      expect(screen.getByRole('dialog', { name: 'Nueva entrada' })).toBeInTheDocument()
      expect(original()).toHaveFocus()
    })

    it.each([
      ['the close button', () => userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))],
      [
        'Escape',
        () => fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true })),
      ],
      ['outside the sheet', () => userEvent.click(screen.getByRole('dialog'))],
    ])('closes with %s', async (_way, close) => {
      await openForm()

      await close()

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('keeps what was written when it is closed and opened again', async () => {
      const { user } = await openForm()
      await user.type(original(), 'I have 30 years')

      await user.click(screen.getByRole('button', { name: 'Cerrar' }))
      await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))

      expect(original()).toHaveValue('I have 30 years')
    })
  })

  describe('fields', () => {
    it('starts with the two phrases, the explanation folded and the save button', async () => {
      await openForm()

      expect(original()).toBeInTheDocument()
      expect(corrected()).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Añadir explicación' })).toBeInTheDocument()
      expect(screen.queryByLabelText(/Explicación/)).not.toBeInTheDocument()
      expect(submit()).toHaveTextContent('Guardar')
    })

    it('unfolds the explanation with the focus on it', async () => {
      const { user } = await openForm()

      await user.click(screen.getByRole('button', { name: 'Añadir explicación' }))

      expect(screen.getByLabelText('Explicación (opcional)')).toHaveFocus()
    })

    it('does not correct what is written', async () => {
      await openForm()

      for (const field of [original(), corrected()]) {
        expect(field).toHaveAttribute('lang', 'en')
        expect(field).toHaveAttribute('autocorrect', 'off')
        expect(field).toHaveAttribute('spellcheck', 'false')
        expect(field).toHaveAttribute('autocomplete', 'off')
      }
      expect(original()).toHaveAttribute('enterkeyhint', 'next')
      expect(corrected()).toHaveAttribute('enterkeyhint', 'send')
    })
  })

  describe('keyboard', () => {
    it('moves to the right phrase with Enter without sending anything', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.registered(onRequest))
      const { user } = await openForm()

      await user.type(original(), 'I have 30 years{Enter}')

      expect(corrected()).toHaveFocus()
      expect(registrations).toHaveLength(0)
    })

    it('saves with Enter in the right phrase', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.registered(onRequest))
      const { user } = await openForm()
      await user.type(original(), 'I have 30 years{Enter}')

      await user.type(corrected(), 'I am 30 years old{Enter}')

      expect(await screen.findByText(SAVED)).toBeInTheDocument()
      expect(registrations).toHaveLength(1)
    })
  })

  describe('required fields', () => {
    it('marks what is missing, focuses it and sends nothing', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.registered(onRequest))
      const { user } = await openForm()
      await user.type(original(), 'I have 30 years')

      await user.click(submit())

      expect(corrected()).toBeInvalid()
      expect(screen.getByText('Escribe cómo se dice')).toBeInTheDocument()
      expect(corrected()).toHaveFocus()
      expect(original()).toHaveValue('I have 30 years')
      expect(registrations).toHaveLength(0)
    })

    it('marks a phrase that only has spaces and clears the error when typing', async () => {
      const { user } = await openForm()
      await user.type(original(), '   ')
      await user.type(corrected(), 'I am 30')

      await user.click(submit())

      expect(screen.getByText('Escribe lo que dijiste')).toBeInTheDocument()
      expect(original()).toHaveFocus()

      await user.type(original(), 'a')

      expect(screen.queryByText('Escribe lo que dijiste')).not.toBeInTheDocument()
    })

    it('marks the field the server rejects and keeps what was written', async () => {
      server.use(entriesHandlers.invalid('correctedText'))
      const { user } = await openForm()
      await fillIn(user)

      await user.click(submit())

      await waitFor(() => {
        expect(corrected()).toBeInvalid()
      })
      expect(corrected()).toHaveFocus()
      expect(original()).toHaveValue('I have 30 years')
    })

    it('unfolds the explanation when the server rejects it', async () => {
      server.use(entriesHandlers.invalid('explanation'))
      const { user } = await openForm()
      await fillIn(user)

      await user.click(submit())

      expect(await screen.findByLabelText('Explicación (opcional)')).toBeInvalid()
    })
  })

  describe('sending', () => {
    it('sends the trimmed phrases with the key and the CSRF token', async () => {
      document.cookie = 'XSRF-TOKEN=csrf-token'
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.registered(onRequest))
      const { user } = await openForm()
      await fillIn(user, '  I have 30 years ', 'I am 30 years old')

      await user.click(submit())

      await screen.findByText(SAVED)
      const [registration] = registrations
      expect(registration?.body).toEqual({
        type: 'ERROR',
        originalText: 'I have 30 years',
        correctedText: 'I am 30 years old',
      })
      expect(registration?.headers.get('Idempotency-Key')).toMatch(/^[0-9a-f-]{36}$/)
      expect(registration?.headers.get('X-XSRF-TOKEN')).toBe('csrf-token')
      document.cookie = 'XSRF-TOKEN=; max-age=0'
    })

    it('sends the explanation when there is one', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.registered(onRequest))
      const { user } = await openForm()
      await fillIn(user)
      await user.click(screen.getByRole('button', { name: 'Añadir explicación' }))
      await user.type(screen.getByLabelText('Explicación (opcional)'), 'Age uses to be')

      await user.click(submit())

      await screen.findByText(SAVED)
      expect(registrations[0]?.body.explanation).toBe('Age uses to be')
    })

    it('shows saving and does not send twice while waiting', async () => {
      const { registrations, onRequest } = captureRegistrations()
      let respond!: () => void
      const response = new Promise<void>((resolve) => {
        respond = resolve
      })
      server.use(
        http.post('/api/entries', async ({ request }) => {
          onRequest({
            body: (await request.json()) as CapturedRegistration['body'],
            headers: request.headers,
          })
          await response
          return HttpResponse.error()
        }),
      )
      const { user } = await openForm()
      await user.type(original(), 'I have 30 years')
      await user.type(corrected(), 'I am 30{Enter}')

      expect(submit()).toHaveTextContent('Guardando…')
      await user.type(corrected(), '{Enter}')
      await user.click(submit())
      respond()

      await screen.findByText(OFFLINE)
      expect(registrations).toHaveLength(1)
    })
  })

  describe('after saving', () => {
    it('leaves the form clean, focused and open with the notice', async () => {
      server.use(entriesHandlers.registered())
      const { user } = await openForm()
      await user.click(screen.getByRole('button', { name: 'Añadir explicación' }))
      await fillIn(user)

      await user.click(submit())

      expect((await screen.findByText(SAVED)).closest('[role]')).toHaveAttribute('role', 'status')
      expect(original()).toHaveValue('')
      expect(corrected()).toHaveValue('')
      expect(screen.queryByLabelText(/Explicación/)).not.toBeInTheDocument()
      expect(original()).toHaveFocus()
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('also treats a replayed registration as saved', async () => {
      server.use(entriesHandlers.replayed())
      const { user } = await openForm()
      await fillIn(user)

      await user.click(submit())

      expect(await screen.findByText(SAVED)).toBeInTheDocument()
    })

    it('hides the notice when writing the next entry', async () => {
      server.use(entriesHandlers.registered())
      const { user } = await openForm()
      await fillIn(user)
      await user.click(submit())
      await screen.findByText(SAVED)

      await user.type(original(), 'I')

      expect(screen.queryByText(SAVED)).not.toBeInTheDocument()
    })

    it('uses another key for the next entry', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.registered(onRequest))
      const { user } = await openForm()
      await fillIn(user)
      await user.click(submit())
      await screen.findByText(SAVED)

      await fillIn(user, 'She have a dog', 'She has a dog')
      await user.click(submit())

      await waitFor(() => {
        expect(registrations).toHaveLength(2)
      })
      const [first, second] = registrations.map((r) => r.headers.get('Idempotency-Key'))
      expect(second).not.toBe(first)
    })
  })

  describe('when saving fails', () => {
    it.each([
      ['without connection', entriesHandlers.offline, OFFLINE],
      ['with a server error', entriesHandlers.serverError, UNEXPECTED],
    ])('keeps what was written and offers to retry %s', async (_case, handler, message) => {
      server.use(handler())
      const { user } = await openForm()
      await fillIn(user)

      await user.click(submit())

      expect((await screen.findByText(message)).closest('[role]')).toHaveAttribute('role', 'alert')
      expect(submit()).toHaveTextContent('Reintentar')
      expect(original()).toHaveValue('I have 30 years')
      expect(corrected()).toHaveValue('I am 30 years old')
    })

    it('retries with the same key and clears the form when it works', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.offline(onRequest))
      const { user } = await openForm()
      await fillIn(user)
      await user.click(submit())
      await screen.findByText(OFFLINE)
      server.use(entriesHandlers.replayed(onRequest))

      await user.click(submit())

      await screen.findByText(SAVED)
      const keys = registrations.map((r) => r.headers.get('Idempotency-Key'))
      expect(keys).toHaveLength(2)
      expect(keys[1]).toBe(keys[0])
      expect(original()).toHaveValue('')
    })

    it('uses another key once the text was corrected', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.offline(onRequest))
      const { user } = await openForm()
      await fillIn(user)
      await user.click(submit())
      await screen.findByText(OFFLINE)

      await user.type(corrected(), '!')
      await user.click(submit())

      await waitFor(() => {
        expect(registrations).toHaveLength(2)
      })
      const [first, second] = registrations.map((r) => r.headers.get('Idempotency-Key'))
      expect(second).not.toBe(first)
    })

    it('shows the unexpected error on a reused key and uses another key afterwards', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.keyReused(onRequest))
      const { user } = await openForm()
      await fillIn(user)
      await user.click(submit())
      expect(await screen.findByText(UNEXPECTED)).toBeInTheDocument()

      await user.click(submit())

      await waitFor(() => {
        expect(registrations).toHaveLength(2)
      })
      const [first, second] = registrations.map((r) => r.headers.get('Idempotency-Key'))
      expect(second).not.toBe(first)
    })
  })

  describe('draft on the device', () => {
    const STORAGE_KEY = 'lessoner.entries.unsavedDraft'

    it('keeps the draft after a failure and recovers it when the form is mounted again', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.offline())
      const first = await openForm()
      await fillIn(first.user)
      await first.user.click(submit())
      await screen.findByText(OFFLINE)
      expect(localStorage.getItem(STORAGE_KEY)).toContain('I have 30 years')
      const failedKey = (
        JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { attempt: { key: string } }
      ).attempt.key
      cleanup()

      server.use(entriesHandlers.registered(onRequest))
      const second = await openForm()
      expect(original()).toHaveValue('I have 30 years')
      expect(corrected()).toHaveValue('I am 30 years old')
      await second.user.click(submit())

      await screen.findByText(SAVED)
      expect(registrations[0]?.headers.get('Idempotency-Key')).toBe(failedKey)
    })

    it('updates the draft when it is corrected after a failure', async () => {
      server.use(entriesHandlers.serverError())
      const { user } = await openForm()
      await fillIn(user)
      await user.click(submit())
      await screen.findByText(UNEXPECTED)

      await user.type(corrected(), '!')

      expect(localStorage.getItem(STORAGE_KEY)).toContain('I am 30 years old!')
    })

    it('removes the draft once it is saved', async () => {
      server.use(entriesHandlers.offline())
      const { user } = await openForm()
      await fillIn(user)
      await user.click(submit())
      await screen.findByText(OFFLINE)
      server.use(entriesHandlers.registered())

      await user.click(submit())

      await screen.findByText(SAVED)
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
      expect(original()).toHaveValue('')
    })

    it('keeps working when the device cannot store the draft', async () => {
      server.use(entriesHandlers.serverError())
      const { user } = await openForm()
      await fillIn(user)
      const blocked = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('full')
      })

      await user.click(submit())

      expect(await screen.findByText(UNEXPECTED)).toBeInTheDocument()
      blocked.mockRestore()
    })
  })
})
