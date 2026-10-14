import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mostUsed, tagNamed, tagsHandlers } from '@/features/tags'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { entriesHandlers, type CapturedRegistration } from '../testing/entriesHandlers'
import { AddEntryButton } from './AddEntryButton'

const SAVED = 'Guardada. Ya puedes apuntar la siguiente.'
const OFFLINE = 'Sin conexión. La entrada no se ha guardado, pero lo que has escrito sigue aquí.'
const TAG_GONE =
  'Alguna etiqueta ya no existe y se ha quitado. Revisa las etiquetas y vuelve a guardar.'
const STORAGE_KEY = 'lessoner.entries.unsavedDraft'

const grammar = tagNamed('Gramática')
const prepositions = tagNamed('Preposiciones')
const articles = tagNamed('Artículos')

function captureRegistrations() {
  const registrations: CapturedRegistration[] = []
  return {
    registrations,
    onRequest: (registration: CapturedRegistration) => registrations.push(registration),
  }
}

async function openForm() {
  const user = userEvent.setup()
  renderWithProviders(<AddEntryButton />)
  await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))
  await screen.findByRole('group', { name: 'Etiquetas' })
  return user
}

const chip = (name: string) => screen.getByRole('button', { name })
const submit = () => screen.getByRole('button', { name: /Guardar|Guardando|Reintentar/ })

async function write(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Lo que dije'), 'I arrived to Madrid')
  await user.type(screen.getByLabelText('Cómo se dice'), 'I arrived in Madrid')
}

describe('NewEntrySheet with tags', () => {
  beforeEach(() => {
    server.use(tagsHandlers.list(mostUsed('Preposiciones', 'Gramática', 'Artículos')))
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('shows the tags under the phrases, in the order of the server', async () => {
    await openForm()

    expect(screen.getByRole('group', { name: 'Etiquetas' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { pressed: false }).slice(0, 2)).toEqual([
      chip('Preposiciones'),
      chip('Gramática'),
    ])
  })

  it('sends the chosen tags', async () => {
    const { registrations, onRequest } = captureRegistrations()
    server.use(entriesHandlers.registered(onRequest))
    const user = await openForm()
    await write(user)

    await user.click(chip('Preposiciones'))
    await user.click(chip('Gramática'))
    await user.click(submit())

    await screen.findByText(SAVED)
    expect(registrations[0]?.body.tagIds).toEqual([prepositions.id, grammar.id])
  })

  it('does not send tagIds when none is chosen, and the entry is saved', async () => {
    const { registrations, onRequest } = captureRegistrations()
    server.use(entriesHandlers.registered(onRequest))
    const user = await openForm()
    await write(user)

    await user.click(submit())

    await screen.findByText(SAVED)
    expect(registrations[0]?.body).not.toHaveProperty('tagIds')
  })

  it('does not send a tag that was chosen and removed', async () => {
    const { registrations, onRequest } = captureRegistrations()
    server.use(entriesHandlers.registered(onRequest))
    const user = await openForm()
    await write(user)

    await user.click(chip('Gramática'))
    await user.click(chip('Gramática'))
    await user.click(submit())

    await screen.findByText(SAVED)
    expect(registrations[0]?.body).not.toHaveProperty('tagIds')
  })

  it('leaves no chip chosen after saving, and shows the first ones again', async () => {
    server.use(entriesHandlers.registered())
    const user = await openForm()
    await write(user)
    await user.click(screen.getByRole('button', { name: 'Más etiquetas' }))
    await user.click(chip('Vocabulario'))
    await user.click(chip('Gramática'))

    await user.click(submit())

    await screen.findByText(SAVED)
    expect(screen.queryAllByRole('button', { pressed: true })).toHaveLength(0)
    expect(screen.queryByRole('button', { name: 'Vocabulario' })).not.toBeInTheDocument()
  })

  it('asks for the tags again after saving', async () => {
    let requests = 0
    server.use(tagsHandlers.list(mostUsed('Preposiciones'), () => requests++))
    server.use(entriesHandlers.registered())
    const user = await openForm()
    await write(user)

    await user.click(submit())

    await screen.findByText(SAVED)
    await waitFor(() => {
      expect(requests).toBe(2)
    })
  })

  it('shows the new order in the empty form after saving', async () => {
    const user = await openForm()
    await write(user)
    await user.click(chip('Preposiciones'))
    server.use(tagsHandlers.list(mostUsed('Vocabulario')), entriesHandlers.registered())

    await user.click(submit())

    await screen.findByText(SAVED)
    const first = await screen.findByRole('button', { name: 'Vocabulario' })
    expect(screen.getAllByRole('button', { pressed: false })[0]).toBe(first)
  })

  describe('retrying', () => {
    it('uses the same key and the same tags when nothing changed', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.offline(onRequest))
      const user = await openForm()
      await write(user)
      await user.click(chip('Gramática'))
      await user.click(chip('Preposiciones'))
      await user.click(submit())
      await screen.findByText(OFFLINE)
      server.use(entriesHandlers.replayed(onRequest))

      await user.click(submit())

      await screen.findByText(SAVED)
      const [first, second] = registrations
      expect(second?.headers.get('Idempotency-Key')).toBe(first?.headers.get('Idempotency-Key'))
      expect(second?.body.tagIds).toEqual(first?.body.tagIds)
    })

    it('uses the same key when the same tags are chosen in another order', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.offline(onRequest))
      const user = await openForm()
      await write(user)
      await user.click(chip('Gramática'))
      await user.click(chip('Preposiciones'))
      await user.click(submit())
      await screen.findByText(OFFLINE)
      server.use(entriesHandlers.replayed(onRequest))

      await user.click(chip('Gramática'))
      await user.click(chip('Gramática'))
      await user.click(submit())

      await screen.findByText(SAVED)
      const keys = registrations.map((r) => r.headers.get('Idempotency-Key'))
      expect(keys[1]).toBe(keys[0])
    })

    it('uses another key when the tags changed', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.offline(onRequest))
      const user = await openForm()
      await write(user)
      await user.click(chip('Gramática'))
      await user.click(submit())
      await screen.findByText(OFFLINE)

      await user.click(chip('Artículos'))
      await user.click(submit())

      await waitFor(() => {
        expect(registrations).toHaveLength(2)
      })
      const keys = registrations.map((r) => r.headers.get('Idempotency-Key'))
      expect(keys[1]).not.toBe(keys[0])
    })
  })

  it('recovers the chosen tags with the draft', async () => {
    server.use(entriesHandlers.offline())
    const user = await openForm()
    await write(user)
    await user.click(chip('Gramática'))
    await user.click(submit())
    await screen.findByText(OFFLINE)
    expect(localStorage.getItem(STORAGE_KEY)).toContain(grammar.id)
    cleanup()

    await openForm()

    expect(chip('Gramática')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('Lo que dije')).toHaveValue('I arrived to Madrid')
  })

  describe('a tag that no longer exists', () => {
    it('removes it from the selection, asks for the tags again and keeps the rest', async () => {
      let requests = 0
      server.use(
        tagsHandlers.list(mostUsed('Preposiciones', 'Gramática', 'Artículos'), () => requests++),
        entriesHandlers.registerTagNotFound(articles.id),
      )
      const user = await openForm()
      await write(user)
      await user.click(chip('Gramática'))
      await user.click(chip('Artículos'))

      await user.click(submit())

      expect(await screen.findByText(TAG_GONE)).toBeInTheDocument()
      expect(chip('Artículos')).toHaveAttribute('aria-pressed', 'false')
      expect(chip('Gramática')).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByLabelText('Lo que dije')).toHaveValue('I arrived to Madrid')
      expect(screen.getByLabelText('Cómo se dice')).toHaveValue('I arrived in Madrid')
      await waitFor(() => {
        expect(requests).toBe(2)
      })
    })

    it('does not retry by itself, and sends the new selection with a new key when saved again', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(entriesHandlers.registerTagNotFound(articles.id))
      const user = await openForm()
      await write(user)
      await user.click(chip('Gramática'))
      await user.click(chip('Artículos'))
      await user.click(submit())
      await screen.findByText(TAG_GONE)
      expect(registrations).toHaveLength(0)
      const captured: CapturedRegistration[] = []
      server.use(
        entriesHandlers.registered((registration) => {
          captured.push(registration)
          onRequest(registration)
        }),
      )

      await user.click(submit())

      await screen.findByText(SAVED)
      expect(captured[0]?.body.tagIds).toEqual([grammar.id])
      expect(screen.queryByText(TAG_GONE)).not.toBeInTheDocument()
    })

    it('hides the notice once the tags change', async () => {
      server.use(entriesHandlers.registerTagNotFound(articles.id))
      const user = await openForm()
      await write(user)
      await user.click(chip('Artículos'))
      await user.click(submit())
      await screen.findByText(TAG_GONE)

      await user.click(chip('Gramática'))

      expect(screen.queryByText(TAG_GONE)).not.toBeInTheDocument()
    })
  })

  describe('when the tags do not load', () => {
    it('saves the entry without tags', async () => {
      const { registrations, onRequest } = captureRegistrations()
      server.use(tagsHandlers.listError(), entriesHandlers.registered(onRequest))
      const user = userEvent.setup()
      renderWithProviders(<AddEntryButton />)
      await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))
      expect(await screen.findByText('No se han podido cargar las etiquetas.')).toBeInTheDocument()
      await write(user)

      await user.click(screen.getByRole('button', { name: 'Guardar' }))

      await screen.findByText(SAVED)
      expect(registrations[0]?.body).not.toHaveProperty('tagIds')
    })
  })
})
