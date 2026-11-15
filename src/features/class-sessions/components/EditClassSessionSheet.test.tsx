import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { useActiveClassSession } from '../hooks/useActiveClassSession'
import type { ClassSession } from '../model/classSession'
import { classSession, classSessionHandlers } from '../testing/classSessionHandlers'
import { EditClassSessionSheet } from './EditClassSessionSheet'

let stored: ClassSession
const session = classSession({
  note: 'Passive voice',
  startedAt: new Date(2026, 9, 13, 18, 0).toISOString(),
})

function ActiveTitle() {
  const { data } = useActiveClassSession()
  return <p>{`Activa: ${data?.title ?? 'sin título'}`}</p>
}

function renderSheet() {
  stored = session
  server.use(classSessionHandlers.active(() => stored))
  renderWithProviders(
    <>
      <ActiveTitle />
      <EditClassSessionSheet session={session} open onClose={() => undefined} />
    </>,
  )
  return screen.getByRole('dialog', { name: 'Título y nota' })
}

describe('EditClassSessionSheet', () => {
  it('explains the default name and fills in what the class has', () => {
    const sheet = renderSheet()

    expect(
      within(sheet).getByText(
        'Si dejas el título vacío, la clase se llamará «Clase del mar 13 oct».',
      ),
    ).toBeInTheDocument()
    expect(within(sheet).getByRole('textbox', { name: /Título/ })).toHaveValue('')
    expect(within(sheet).getByRole('textbox', { name: /Nota/ })).toHaveValue('Passive voice')
  })

  it('saves title and note together and shows them where the class is shown', async () => {
    const requests: unknown[] = []
    const sheet = renderSheet()
    server.use(
      classSessionHandlers.updateAccepted(session, (body) => {
        requests.push(body)
        stored = { ...session, ...body }
      }),
    )

    await userEvent.type(within(sheet).getByRole('textbox', { name: /Título/ }), 'Clase con Sarah')
    await userEvent.click(within(sheet).getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('Título y nota guardados')).toBeInTheDocument()
    expect(requests).toEqual([{ title: 'Clase con Sarah', note: 'Passive voice' }])
    expect(await screen.findByText('Activa: Clase con Sarah')).toBeInTheDocument()
  })

  it('sends blank fields as empty', async () => {
    const requests: unknown[] = []
    const sheet = renderSheet()
    server.use(
      classSessionHandlers.updateAccepted(session, (body) => {
        requests.push(body)
        stored = { ...session, ...body }
      }),
    )

    await userEvent.clear(within(sheet).getByRole('textbox', { name: /Nota/ }))
    await userEvent.click(within(sheet).getByRole('button', { name: 'Guardar' }))

    await screen.findByText('Título y nota guardados')
    expect(requests).toEqual([{ title: null, note: null }])
  })

  it('shows Guardando… while it waits', async () => {
    const sheet = renderSheet()
    server.use(classSessionHandlers.updatePending())

    await userEvent.click(within(sheet).getByRole('button', { name: 'Guardar' }))

    expect(await within(sheet).findByRole('button', { name: 'Guardando…' })).toBeDisabled()
  })

  it('keeps what was written without connection and offers to retry', async () => {
    const sheet = renderSheet()
    server.use(classSessionHandlers.updateOffline())
    await userEvent.type(within(sheet).getByRole('textbox', { name: /Título/ }), 'Clase con Sarah')

    await userEvent.click(within(sheet).getByRole('button', { name: 'Guardar' }))

    expect(
      await within(sheet).findByText(
        'Sin conexión. No se han guardado los cambios, pero lo que has escrito sigue aquí.',
      ),
    ).toBeInTheDocument()
    expect(within(sheet).getByRole('textbox', { name: /Título/ })).toHaveValue('Clase con Sarah')
    expect(within(sheet).getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })
})
