import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { CATALOG, mostUsed, tagNamed, tagsHandlers } from '../testing/tagsHandlers'
import { TagPicker, type TagPickerHandle } from './TagPicker'

function Harness({ initial = [], error }: { initial?: string[]; error?: string }) {
  const [selectedIds, setSelectedIds] = useState(initial)
  const picker = useRef<TagPickerHandle>(null)
  return (
    <>
      <TagPicker ref={picker} selectedIds={selectedIds} onChange={setSelectedIds} error={error} />
      <button
        onClick={() => {
          picker.current?.collapse()
        }}
      >
        collapse
      </button>
      <button
        onClick={() => {
          picker.current?.focusFirst()
        }}
      >
        focus
      </button>
      <output>{selectedIds.length}</output>
    </>
  )
}

const chip = (name: string) => screen.getByRole('button', { name })
const chips = () => within(screen.getByRole('group', { name: 'Etiquetas' })).getAllByRole('button')
const names = () => chips().map((button) => button.textContent)

async function open(initial?: string[]) {
  const user = userEvent.setup()
  renderWithProviders(<Harness initial={initial} />)
  await screen.findByRole('group', { name: 'Etiquetas' })
  return user
}

describe('TagPicker', () => {
  describe('choosing', () => {
    it('chooses and removes tags with a touch, keeping the others', async () => {
      server.use(tagsHandlers.list(mostUsed('Preposiciones', 'Gramática')))
      const user = await open()

      await user.click(chip('Preposiciones'))
      await user.click(chip('Gramática'))

      expect(chip('Preposiciones')).toHaveAttribute('aria-pressed', 'true')
      expect(chip('Gramática')).toHaveAttribute('aria-pressed', 'true')
      expect(chip('Artículos')).toHaveAttribute('aria-pressed', 'false')

      await user.click(chip('Gramática'))

      expect(chip('Gramática')).toHaveAttribute('aria-pressed', 'false')
      expect(chip('Preposiciones')).toHaveAttribute('aria-pressed', 'true')
    })

    it('marks the chosen tags the same way, without the color of the tag', async () => {
      server.use(tagsHandlers.list(mostUsed('Preposiciones', 'Gramática')))
      const user = await open()

      await user.click(chip('Preposiciones'))
      await user.click(chip('Gramática'))

      for (const name of ['Preposiciones', 'Gramática']) {
        expect(chip(name)).toHaveAttribute('aria-pressed', 'true')
        expect(chip(name).querySelector('svg')).not.toBeNull()
        expect(chip(name).getAttribute('style')).toBeNull()
      }
    })

    it('keeps the order of the server when choosing', async () => {
      server.use(tagsHandlers.list(mostUsed('Vocabulario', 'Artículos')))
      const user = await open()
      expect(names().slice(0, 2)).toEqual(['Vocabulario', 'Artículos'])

      await user.click(chip('Artículos'))

      expect(names().slice(0, 2)).toEqual(['Vocabulario', 'Artículos'])
    })
  })

  describe('what is in view', () => {
    it('shows six tags and the way to see more', async () => {
      server.use(tagsHandlers.list())
      await open()

      expect(chips()).toHaveLength(6)
      expect(screen.getByRole('button', { name: 'Más etiquetas' })).toHaveAttribute(
        'aria-expanded',
        'false',
      )
    })

    it('shows all of them on request and stops offering more', async () => {
      server.use(tagsHandlers.list())
      const user = await open()

      await user.click(screen.getByRole('button', { name: 'Más etiquetas' }))

      expect(chips()).toHaveLength(CATALOG.length)
      expect(screen.queryByRole('button', { name: 'Más etiquetas' })).not.toBeInTheDocument()
      expect(chip('Phrasal verbs')).toHaveFocus()
    })

    it('always shows a chosen tag, even one that is not among the first', async () => {
      server.use(tagsHandlers.list())
      await open([tagNamed('Traducción literal').id])

      expect(chips()).toHaveLength(7)
      expect(chip('Traducción literal')).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByRole('button', { name: 'Más etiquetas' })).toBeInTheDocument()
    })

    it('does not offer more when there are no more than six', async () => {
      server.use(tagsHandlers.list(CATALOG.slice(0, 4)))
      await open()

      expect(chips()).toHaveLength(4)
      expect(screen.queryByRole('button', { name: 'Más etiquetas' })).not.toBeInTheDocument()
    })

    it('goes back to the first ones when it is collapsed', async () => {
      server.use(tagsHandlers.list())
      const user = await open()
      await user.click(screen.getByRole('button', { name: 'Más etiquetas' }))

      await user.click(screen.getByRole('button', { name: 'collapse' }))

      expect(chips()).toHaveLength(6)
    })
  })

  describe('states', () => {
    it('shows the label and skeletons while loading, without blocking the rest', async () => {
      server.use(tagsHandlers.listPending())
      renderWithProviders(<Harness />)

      expect(await screen.findByText('Etiquetas')).toBeInTheDocument()
      expect(screen.queryByRole('group')).not.toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('says that the tags did not load and loads them again on request', async () => {
      server.use(tagsHandlers.listError())
      const user = userEvent.setup()
      renderWithProviders(<Harness />)
      expect(await screen.findByText('No se han podido cargar las etiquetas.')).toBeInTheDocument()

      server.use(tagsHandlers.list())
      await user.click(screen.getByRole('button', { name: 'Reintentar' }))

      expect(await screen.findByRole('group', { name: 'Etiquetas' })).toBeInTheDocument()
      expect(screen.queryByText('No se han podido cargar las etiquetas.')).not.toBeInTheDocument()
    })

    it('offers only a new tag when there are none', async () => {
      server.use(tagsHandlers.list([]))
      renderWithProviders(<Harness />)

      expect(await screen.findByRole('button', { name: 'Nueva etiqueta' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { pressed: false })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Más etiquetas' })).not.toBeInTheDocument()
    })

    it('shows the error it is given under the chips', async () => {
      server.use(tagsHandlers.list())
      renderWithProviders(<Harness error="Alguna etiqueta ya no existe." />)

      expect(await screen.findByRole('alert')).toHaveTextContent('Alguna etiqueta ya no existe.')
    })
  })

  describe('focus', () => {
    it('focuses the first chip', async () => {
      server.use(tagsHandlers.list())
      const user = await open()

      await user.click(screen.getByRole('button', { name: 'focus' }))

      expect(chips()[0]).toHaveFocus()
    })

    it('focuses the first chip as soon as the tags arrive when asked before', async () => {
      server.use(tagsHandlers.list())
      renderWithProviders(<Harness />)

      screen.getByRole('button', { name: 'focus' }).click()

      await screen.findByRole('group', { name: 'Etiquetas' })
      expect(chips()[0]).toHaveFocus()
    })
  })
})
