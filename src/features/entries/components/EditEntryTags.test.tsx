import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { mostUsed, newTag, tagNamed, tagsHandlers } from '@/features/tags'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { entriesHandlers, entry, type CapturedEdit } from '../testing/entriesHandlers'
import { EditEntryButton } from './EditEntryButton'

const TAG_GONE =
  'Alguna etiqueta ya no existe y se ha quitado. Revisa las etiquetas y vuelve a guardar.'

const grammar = tagNamed('Gramática')
const articles = tagNamed('Artículos')
const literal = tagNamed('Traducción literal')

const tagged = entry({
  originalText: 'I have 30 years',
  correctedText: 'I am 30 years old',
  explanation: 'Age goes with to be',
  tags: [grammar],
  pending: false,
})

function captureEdits() {
  const edits: CapturedEdit[] = []
  return { edits, onEdit: (edit: CapturedEdit) => edits.push(edit) }
}

async function open(saved = tagged, variant: 'edit' | 'complete' = 'edit') {
  const user = userEvent.setup()
  renderWithProviders(<EditEntryButton entry={saved} variant={variant} />)
  await user.click(
    screen.getByRole('button', { name: variant === 'edit' ? 'Editar entrada' : 'Completar' }),
  )
  await screen.findByRole('group', { name: 'Etiquetas' })
  return user
}

const chip = (name: string) => screen.getByRole('button', { name })
const save = () => screen.getByRole('button', { name: /Guardar cambios|Guardando|Reintentar/ })
const sheet = () => screen.queryByRole('dialog', { name: 'Editar entrada' })

describe('EditEntryButton with tags', () => {
  beforeEach(() => {
    server.use(tagsHandlers.list(mostUsed('Gramática', 'Artículos')))
  })

  describe('opening', () => {
    it('shows the tags of the entry chosen', async () => {
      await open()

      expect(chip('Gramática')).toHaveAttribute('aria-pressed', 'true')
      expect(chip('Artículos')).toHaveAttribute('aria-pressed', 'false')
    })

    it('shows a chosen tag that is not among the first ones', async () => {
      server.use(tagsHandlers.list())
      const rare = entry({ ...tagged, tags: [literal] })

      await open(rare)

      expect(screen.getAllByRole('button', { pressed: true })).toEqual([chip('Traducción literal')])
      expect(screen.getByRole('button', { name: 'Más etiquetas' })).toBeInTheDocument()
    })

    it('has no notice of what is missing when the entry is complete', async () => {
      await open()

      expect(screen.queryByText(/Pendiente/)).not.toBeInTheDocument()
    })

    it('focuses the first tag when completing an entry that only lacks tags', async () => {
      const lacksTags = entry({ ...tagged, tags: [], pending: true })

      await open(lacksTags, 'complete')

      expect(screen.getByText('Pendiente: faltan las etiquetas')).toBeInTheDocument()
      expect(screen.getByRole('group', { name: 'Etiquetas' }).querySelector('button')).toHaveFocus()
    })

    it('focuses the explanation, shown, when completing an entry that lacks both', async () => {
      await open(entry({ originalText: 'a', correctedText: 'b' }), 'complete')

      expect(screen.getByLabelText(/Explicación/)).toHaveFocus()
      expect(
        screen.getByText('Pendiente: falta la explicación y las etiquetas'),
      ).toBeInTheDocument()
    })

    it('focuses the explanation when it is the only thing missing', async () => {
      await open(entry({ ...tagged, explanation: null, pending: true }), 'complete')

      expect(screen.getByText('Pendiente: falta la explicación')).toBeInTheDocument()
      expect(screen.getByLabelText(/Explicación/)).toHaveFocus()
    })

    it('focuses what was said when only editing', async () => {
      await open(entry({ ...tagged, tags: [], pending: true }))

      expect(screen.getByLabelText('Lo que dije')).toHaveFocus()
    })
  })

  describe('what is missing', () => {
    it('follows the explanation and the tags as they are written and chosen', async () => {
      const user = await open(entry({ originalText: 'a', correctedText: 'b' }))
      expect(
        screen.getByText('Pendiente: falta la explicación y las etiquetas'),
      ).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Añadir explicación' }))
      await user.type(screen.getByLabelText(/Explicación/), 'Because')
      expect(screen.getByText('Pendiente: faltan las etiquetas')).toBeInTheDocument()

      await user.click(chip('Gramática'))
      expect(screen.queryByText(/Pendiente/)).not.toBeInTheDocument()

      await user.click(chip('Gramática'))
      expect(screen.getByText('Pendiente: faltan las etiquetas')).toBeInTheDocument()
    })
  })

  describe('saving', () => {
    it('sends the whole list when a tag is added', async () => {
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.edited(tagged, onEdit))
      const user = await open()

      await user.click(chip('Artículos'))
      await user.click(save())

      await waitFor(() => {
        expect(edits).toHaveLength(1)
      })
      expect(edits[0]?.body.tagIds).toHaveLength(2)
      expect(edits[0]?.body.tagIds).toEqual(expect.arrayContaining([grammar.id, articles.id]))
      expect(Object.keys(edits[0]?.body ?? {})).toEqual(['tagIds'])
    })

    it('sends an empty list when the only tag is removed', async () => {
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.edited(tagged, onEdit))
      const user = await open()

      await user.click(chip('Gramática'))
      await user.click(save())

      await waitFor(() => {
        expect(edits).toHaveLength(1)
      })
      expect(edits[0]?.body).toEqual({ tagIds: [] })
      expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument()
    })

    it('closes without sending anything when a tag is removed and chosen again', async () => {
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.edited(tagged, onEdit))
      const user = await open()

      await user.click(chip('Gramática'))
      await user.click(chip('Gramática'))
      await user.click(save())

      expect(sheet()).not.toBeInTheDocument()
      expect(edits).toHaveLength(0)
    })

    it('does not send tagIds when only the text changes', async () => {
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.edited(tagged, onEdit))
      const user = await open()

      await user.type(screen.getByLabelText('Cómo se dice'), '!')
      await user.click(save())

      await waitFor(() => {
        expect(edits).toHaveLength(1)
      })
      expect(edits[0]?.body).toEqual({ correctedText: 'I am 30 years old!' })
    })

    it('says that an entry is completed when the tags were the missing part', async () => {
      const lacksTags = entry({ ...tagged, tags: [], pending: true })
      server.use(entriesHandlers.edited(lacksTags))
      const user = await open(lacksTags, 'complete')

      await user.click(chip('Gramática'))
      await user.click(save())

      expect(await screen.findByText('Entrada completada.')).toBeInTheDocument()
    })

    it('asks for the tags again after saving', async () => {
      let requests = 0
      server.use(
        tagsHandlers.list(undefined, () => requests++),
        entriesHandlers.edited(tagged),
      )
      const user = await open()

      await user.click(chip('Artículos'))
      await user.click(save())

      await waitFor(() => {
        expect(requests).toBe(2)
      })
    })
  })

  describe('a tag that no longer exists', () => {
    it('keeps the sheet open with what was edited, without that tag, and asks for the tags again', async () => {
      let requests = 0
      server.use(
        tagsHandlers.list(undefined, () => requests++),
        entriesHandlers.editTagNotFound(articles.id),
      )
      const user = await open()
      await user.type(screen.getByLabelText('Cómo se dice'), '!')
      await user.click(chip('Artículos'))

      await user.click(save())

      expect(await screen.findByText(TAG_GONE)).toBeInTheDocument()
      expect(sheet()).toBeInTheDocument()
      expect(chip('Artículos')).toHaveAttribute('aria-pressed', 'false')
      expect(chip('Gramática')).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByLabelText('Cómo se dice')).toHaveValue('I am 30 years old!')
      await waitFor(() => {
        expect(requests).toBe(2)
      })
      expect(save()).toHaveTextContent('Guardar cambios')
    })

    it('still closes and says so when it is the entry that no longer exists', async () => {
      server.use(entriesHandlers.editNotFound())
      const user = await open()
      await user.click(chip('Artículos'))

      await user.click(save())

      expect(await screen.findByText('Esta entrada ya no existe.')).toBeInTheDocument()
      expect(sheet()).not.toBeInTheDocument()
    })
  })

  describe('with a deleted tag', () => {
    const deleted = newTag('Modismos')
    const withDeleted = entry({ ...tagged, tags: [grammar, deleted] })

    it('shows it chosen and saves without it once removed', async () => {
      const { edits, onEdit } = captureEdits()
      server.use(entriesHandlers.edited(withDeleted, onEdit))
      const user = await open(withDeleted)
      expect(chip('Gramática')).toHaveAttribute('aria-pressed', 'true')
      expect(chip('Modismos')).toHaveAttribute('aria-pressed', 'true')

      await user.click(chip('Modismos'))
      await user.click(save())

      await waitFor(() => {
        expect(edits[0]?.body.tagIds).toEqual([grammar.id])
      })
    })

    it('sends nothing when it is removed and chosen again', async () => {
      const user = await open(withDeleted)

      await user.click(chip('Modismos'))
      await user.click(chip('Modismos'))
      await user.click(save())

      await waitFor(() => {
        expect(sheet()).not.toBeInTheDocument()
      })
    })
  })
})
