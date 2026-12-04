import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { CATALOG, newTag, tagNamed, tagsHandlers } from '../testing/tagsHandlers'
import type { Tag } from '../model/tag'
import { TagPicker } from './TagPicker'

function Harness({ initial = [], entryTags }: { initial?: string[]; entryTags?: readonly Tag[] }) {
  const [selectedIds, setSelectedIds] = useState(initial)
  return <TagPicker selectedIds={selectedIds} onChange={setSelectedIds} entryTags={entryTags} />
}

const chips = () =>
  within(screen.getByRole('group', { name: 'Etiquetas' }))
    .queryAllByRole('button')
    .map((chip) => chip.textContent)
const chip = (name: string) => screen.getByRole('button', { name })
const field = () => screen.getByRole('combobox', { name: 'Nombre de la etiqueta' })
const options = () =>
  within(screen.getByRole('listbox', { name: 'Etiquetas' }))
    .queryAllByRole('option')
    .map((option) => option.textContent)

async function openField(props: Parameters<typeof Harness>[0] = {}) {
  const user = userEvent.setup()
  renderWithProviders(<Harness {...props} />)
  await user.click(await screen.findByRole('button', { name: 'Nueva etiqueta' }))
  return user
}

function countingList() {
  const requests = { count: 0 }
  server.use(tagsHandlers.list(CATALOG, () => (requests.count += 1)))
  return requests
}

describe('creating a tag from the picker', () => {
  it('creates it, chooses it as the last chip and does not move the others', async () => {
    const requests = countingList()
    const created: string[] = []
    server.use(tagsHandlers.create((tag) => created.push(tag.name)))
    const user = await openField()
    const before = chips()
    expect(field()).toHaveFocus()
    expect(screen.getByText('Escribe el nombre de la etiqueta.')).toBeInTheDocument()

    await user.type(field(), '  Inglés   de oficina {Enter}')

    expect(await screen.findByRole('button', { name: 'Inglés de oficina' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(created).toEqual(['Inglés de oficina'])
    expect(chips()).toEqual([...before, 'Inglés de oficina'])
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(chip('Nueva etiqueta')).toHaveFocus()
    expect(requests.count).toBe(1)
  })

  it('lists the matching ones and offers to create what was typed', async () => {
    server.use(tagsHandlers.list())
    const user = await openField()

    await user.type(field(), 'colloc')

    expect(options()).toEqual(['Collocations', 'Crear «colloc»'])
  })

  it('chooses the existing one on Enter, ignoring accents, without asking', async () => {
    server.use(tagsHandlers.list())
    const user = await openField()

    await user.type(field(), 'gramatica')
    expect(options()).toEqual(['Gramática'])
    await user.keyboard('{Enter}')

    expect(chip('Gramática')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('removes a chosen tag from the list', async () => {
    server.use(tagsHandlers.list())
    const user = await openField({ initial: [tagNamed('Artículos').id] })

    await user.type(field(), 'artic')
    await user.click(screen.getByRole('option', { name: 'Artículos' }))

    expect(chip('Artículos')).toHaveAttribute('aria-pressed', 'false')
  })

  it('chooses a recovered tag', async () => {
    server.use(tagsHandlers.list(), tagsHandlers.createRecovered(newTag('Modismos', 5)))
    const user = await openField()

    await user.type(field(), 'modismos')
    await user.click(screen.getByRole('option', { name: 'Crear «modismos»' }))

    expect(await screen.findByRole('button', { name: 'Modismos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it.each([
    ['the server fails', tagsHandlers.createError()],
    ['there is no network', tagsHandlers.createOffline()],
  ])('keeps the field when %s', async (_, handler) => {
    server.use(tagsHandlers.list(), handler)
    const user = await openField()

    await user.type(field(), 'Modismos{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido crear la etiqueta.')
    expect(field()).toHaveValue('Modismos')
    expect(screen.queryByRole('button', { pressed: true })).not.toBeInTheDocument()
  })

  it('chooses the tag that already has the name on the server', async () => {
    const existing = newTag('Modismos')
    server.use(tagsHandlers.list(), tagsHandlers.createConflict(existing))
    const user = await openField()

    await user.type(field(), 'Modismos{Enter}')

    expect(await screen.findByRole('button', { name: 'Modismos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('closes with Escape or the cancel button', async () => {
    server.use(tagsHandlers.list())
    const user = await openField()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()

    await user.click(chip('Nueva etiqueta'))
    await user.click(chip('Cancelar nueva etiqueta'))
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('shows a deleted tag of the entry, removable and choosable again, but not searchable', async () => {
    server.use(tagsHandlers.list())
    const deleted = newTag('Modismos')
    const user = await openField({ initial: [deleted.id], entryTags: [deleted] })

    expect(chip('Modismos')).toHaveAttribute('aria-pressed', 'true')
    await user.type(field(), 'modis')
    expect(options()).toEqual(['Crear «modis»'])

    await user.click(chip('Modismos'))
    expect(chip('Modismos')).toHaveAttribute('aria-pressed', 'false')
    await user.click(chip('Modismos'))
    expect(chip('Modismos')).toHaveAttribute('aria-pressed', 'true')
  })
})
