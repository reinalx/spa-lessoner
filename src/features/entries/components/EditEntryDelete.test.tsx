import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { entriesHandlers, entry } from '../testing/entriesHandlers'
import { EditEntryButton } from './EditEntryButton'

const pending = entry({ originalText: 'I have 30 years', correctedText: 'I am 30 years old' })

const sheet = () => screen.queryByRole('dialog', { name: 'Editar entrada' })
const deleteButton = () => screen.getByRole('button', { name: 'Eliminar entrada' })

async function open(variant: 'edit' | 'complete' = 'edit') {
  const user = userEvent.setup()
  renderWithProviders(<EditEntryButton entry={pending} variant={variant} />)
  await user.click(
    screen.getByRole('button', { name: variant === 'edit' ? 'Editar entrada' : 'Completar' }),
  )
  await screen.findByRole('dialog', { name: 'Editar entrada' })
  return user
}

describe('Deleting from the «Editar entrada» sheet', () => {
  let deleted: string[]

  beforeEach(() => {
    deleted = []
    server.use(
      tagsHandlers.list(),
      entriesHandlers.remove((id) => deleted.push(id)),
    )
  })

  it('closes the sheet, deletes the entry and offers to undo', async () => {
    const user = await open()

    await user.click(deleteButton())

    expect(sheet()).not.toBeInTheDocument()
    expect(await screen.findByText('Entrada eliminada')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Deshacer' })).toBeInTheDocument()
    expect(deleted).toEqual([pending.id])
  })

  it('shows «Eliminar entrada» in the desktop dialog', async () => {
    setViewport('desktop')
    await open()

    expect(deleteButton()).toBeInTheDocument()
  })

  it('shows «Eliminar entrada» when completing an entry', async () => {
    const user = await open('complete')

    await user.click(deleteButton())

    expect(await screen.findByText('Entrada eliminada')).toBeInTheDocument()
  })

  it('cannot be pressed while saving', async () => {
    server.use(http.patch('/api/entries/:id', () => new Promise<Response>(() => undefined)))
    const user = await open()

    await user.type(screen.getByLabelText('Cómo se dice'), '!')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() => {
      expect(deleteButton()).toBeDisabled()
    })
    expect(deleted).toEqual([])
  })
})
