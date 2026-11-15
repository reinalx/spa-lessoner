import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { tagsHandlers } from '@/features/tags'
import { entriesHandlers, type CapturedRegistration } from '../testing/entriesHandlers'
import { AddEntryButton } from './AddEntryButton'

const CLASS_ID = '5d4a1c1e-6a52-4a39-9a8a-2f6ad2b3c001'

async function openSheet(destination?: { title: string }) {
  const user = userEvent.setup()
  renderWithProviders(<AddEntryButton destination={destination} />)
  await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))
  return { user, dialog: screen.getByRole('dialog', { name: 'Nueva entrada' }) }
}

async function save(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Lo que dije'), 'I have 30 years')
  await user.type(screen.getByLabelText('Cómo se dice'), 'I am 30 years old')
  await user.click(screen.getByRole('button', { name: 'Guardar' }))
}

describe('NewEntrySheet in a class', () => {
  beforeEach(() => {
    server.use(tagsHandlers.list())
  })

  it('shows the fixed class field with its name, status and lock', async () => {
    const { dialog } = await openSheet({ title: 'Clase con Sarah' })

    expect(within(dialog).getByText('Clase')).toBeInTheDocument()
    expect(within(dialog).getByText('Clase con Sarah')).toBeInTheDocument()
    expect(within(dialog).getByText('En curso')).toBeInTheDocument()
    expect(
      within(dialog).getByRole('img', {
        name: 'No se puede cambiar mientras la clase esté en curso',
      }),
    ).toBeInTheDocument()
    expect(
      within(dialog).getByText(
        'Mientras la clase esté en curso, lo que apuntes se guarda en ella.',
      ),
    ).toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: /Cambiar/ })).not.toBeInTheDocument()
  })

  it('does not show the class field without a class in progress', async () => {
    const { dialog } = await openSheet()

    expect(within(dialog).queryByText('Clase')).not.toBeInTheDocument()
    expect(within(dialog).queryByText('En curso')).not.toBeInTheDocument()
  })

  it('does not send the class and says the entry was saved in it when the server assigns one', async () => {
    const registrations: CapturedRegistration[] = []
    server.use(entriesHandlers.registered((r) => registrations.push(r), CLASS_ID))
    const { user } = await openSheet({ title: 'Clase con Sarah' })

    await save(user)

    expect(
      await screen.findByText('Guardada en la clase. Ya puedes apuntar la siguiente.'),
    ).toBeInTheDocument()
    expect(Object.keys(registrations[0]?.body ?? {})).not.toContain('classSessionId')
  })

  it('says the usual message when the server saves the entry without a class', async () => {
    server.use(entriesHandlers.registered())
    const { user } = await openSheet({ title: 'Clase con Sarah' })

    await save(user)

    expect(await screen.findByText('Guardada. Ya puedes apuntar la siguiente.')).toBeInTheDocument()
  })
})
