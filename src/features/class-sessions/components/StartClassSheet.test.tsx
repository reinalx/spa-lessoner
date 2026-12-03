import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { ACTIVE_CLASS_SESSION_PATH } from '../paths'
import { classSession, classSessionHandlers } from '../testing/classSessionHandlers'
import { ClassSessionIndicator } from './ClassSessionIndicator'
import { StartClassButton } from './StartClassButton'

const CLASS_SCREEN = 'Pantalla de la clase en curso'

afterEach(() => {
  vi.useRealTimers()
})

async function openSheet() {
  server.use(classSessionHandlers.none())
  const view = renderRoutes(
    [
      {
        path: '/',
        element: (
          <>
            <ClassSessionIndicator />
            <StartClassButton on="mobile" />
          </>
        ),
      },
      { path: ACTIVE_CLASS_SESSION_PATH, element: <p>{CLASS_SCREEN}</p> },
    ],
    '/',
  )
  await userEvent.click(await screen.findByRole('button', { name: /Empezar clase/ }))
  const sheet = screen.getByRole('dialog', { name: 'Empezar clase' })
  return { ...view, sheet }
}

describe('Start class sheet', () => {
  it('opens without focusing a text field and with the example title', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 9, 13, 18, 0) })
    const { sheet } = await openSheet()

    expect(within(sheet).getByRole('textbox', { name: /Título/ })).toHaveAttribute(
      'placeholder',
      'Clase del mar 13 oct',
    )
    expect(within(sheet).getByRole('textbox', { name: /Título/ })).toHaveAttribute(
      'maxlength',
      '120',
    )
    expect(within(sheet).getByRole('textbox', { name: /Nota/ })).toHaveAttribute(
      'maxlength',
      '1000',
    )
    expect(sheet).not.toContainElement(document.activeElement as HTMLElement | null)
    expect(
      within(sheet).getByText(
        'Si aún no sabes de qué va, empieza sin título: podrás ponérselo después.',
      ),
    ).toBeInTheDocument()
  })

  it('closes without starting anything', async () => {
    let requests = 0
    server.events.on('request:start', ({ request }) => {
      if (request.method === 'POST') requests++
    })
    const { sheet } = await openSheet()

    await userEvent.click(within(sheet).getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Empezar clase/ })).toBeInTheDocument()
    expect(requests).toBe(0)
    server.events.removeAllListeners()
  })

  it('starts without anything written and takes to the class in progress with the notice', async () => {
    const requests: unknown[] = []
    server.use(classSessionHandlers.startAccepted((body) => requests.push(body)))
    const { sheet, ...view } = await openSheet()

    await userEvent.click(within(sheet).getByRole('button', { name: 'Empezar clase' }))

    expect(await screen.findByText(CLASS_SCREEN)).toBeInTheDocument()
    expect(view.router.state.location.pathname).toBe(ACTIVE_CLASS_SESSION_PATH)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Clase empezada. Lo que apuntes irá a ella.')).toBeInTheDocument()
    expect(requests).toEqual([{ title: null, note: null, finishActive: false }])
  })

  it('sends the trimmed title and note', async () => {
    const requests: unknown[] = []
    server.use(classSessionHandlers.startAccepted((body) => requests.push(body)))
    const { sheet } = await openSheet()

    await userEvent.type(
      within(sheet).getByRole('textbox', { name: /Título/ }),
      '  Clase con Sarah ',
    )
    await userEvent.type(within(sheet).getByRole('textbox', { name: /Nota/ }), 'Passive voice')
    await userEvent.click(within(sheet).getByRole('button', { name: 'Empezar clase' }))

    await screen.findByText(CLASS_SCREEN)
    expect(requests).toEqual([
      { title: 'Clase con Sarah', note: 'Passive voice', finishActive: false },
    ])
  })

  it('shows Empezando… and a disabled button while it waits', async () => {
    const { sheet } = await openSheet()
    server.use(classSessionHandlers.startPending())

    await userEvent.click(within(sheet).getByRole('button', { name: 'Empezar clase' }))

    expect(await within(sheet).findByRole('button', { name: 'Empezando…' })).toBeDisabled()
  })

  it('keeps what was written when there is no connection and retries the same request', async () => {
    server.use(classSessionHandlers.startOffline())
    const { sheet } = await openSheet()
    await userEvent.type(within(sheet).getByRole('textbox', { name: /Título/ }), 'Clase con Sarah')

    await userEvent.click(within(sheet).getByRole('button', { name: 'Empezar clase' }))

    expect(
      await within(sheet).findByText(
        'Sin conexión. La clase no ha empezado, pero lo que has escrito sigue aquí.',
      ),
    ).toBeInTheDocument()
    expect(within(sheet).getByRole('textbox', { name: /Título/ })).toHaveValue('Clase con Sarah')

    const requests: unknown[] = []
    server.use(classSessionHandlers.startAccepted((body) => requests.push(body)))
    await userEvent.click(within(sheet).getByRole('button', { name: 'Reintentar' }))

    await screen.findByText(CLASS_SCREEN)
    expect(requests).toEqual([{ title: 'Clase con Sarah', note: null, finishActive: false }])
  })

  it('shows the server error with its notice and a retry', async () => {
    server.use(classSessionHandlers.startUnavailable())
    const { sheet } = await openSheet()

    await userEvent.click(within(sheet).getByRole('button', { name: 'Empezar clase' }))

    expect(
      await within(sheet).findByText(
        'No se ha podido empezar la clase. Lo que has escrito sigue aquí; vuelve a intentarlo.',
      ),
    ).toBeInTheDocument()
    expect(within(sheet).getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })
})

describe('Already active dialog', () => {
  const active = () =>
    classSession({ title: 'Clase con Sarah', startedAt: new Date().toISOString() })

  async function openConflict() {
    const session = active()
    const view = await openSheet()
    server.use(classSessionHandlers.startConflict(session))
    await userEvent.type(
      within(view.sheet).getByRole('textbox', { name: /Título/ }),
      'Clase con Tom',
    )
    await userEvent.click(within(view.sheet).getByRole('button', { name: 'Empezar clase' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Ya tienes una clase en curso' })
    return { ...view, dialog, session }
  }

  it('says which class is in progress and since when', async () => {
    const { dialog } = await openConflict()

    const startedAt = new Date()
    const time = `${String(startedAt.getHours()).padStart(2, '0')}:${String(startedAt.getMinutes()).padStart(2, '0')}`
    expect(dialog).toHaveAccessibleDescription(
      `«Clase con Sarah» empezó hoy a las ${time} y sigue abierta. Solo puede haber una clase en curso a la vez.`,
    )
    expect(within(dialog).getByRole('button', { name: 'Volver a la clase' })).toHaveFocus()
  })

  it('names a class without title by its default name', async () => {
    const session = classSession({ startedAt: new Date(2026, 9, 12, 18, 0).toISOString() })
    const { sheet } = await openSheet()
    server.use(classSessionHandlers.startConflict(session))

    await userEvent.click(within(sheet).getByRole('button', { name: 'Empezar clase' }))

    const dialog = await screen.findByRole('alertdialog')
    expect(dialog).toHaveAccessibleDescription(/^«Clase del lun 12 oct» empezó /)
  })

  it('goes back to the class in progress without more requests', async () => {
    const { dialog, session } = await openConflict()
    let posts = 0
    server.events.on('request:start', ({ request }) => {
      if (request.method !== 'GET') posts++
    })

    await userEvent.click(within(dialog).getByRole('button', { name: 'Volver a la clase' }))

    expect(await screen.findByText(/^Clase en curso/)).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(session.title).toBe('Clase con Sarah')
    expect(posts).toBe(0)
    server.events.removeAllListeners()
  })

  it('finishes the class in progress and starts another with what was written', async () => {
    const { dialog } = await openConflict()
    const requests: unknown[] = []
    server.use(classSessionHandlers.startAccepted((body) => requests.push(body)))

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Finalizarla y empezar otra' }),
    )

    expect(await screen.findByText(CLASS_SCREEN)).toBeInTheDocument()
    expect(screen.getByText('Clase empezada. Lo que apuntes irá a ella.')).toBeInTheDocument()
    expect(requests).toEqual([{ title: 'Clase con Tom', note: null, finishActive: true }])
  })

  it('goes back to the sheet without connection and retries finishing the other class', async () => {
    const { dialog, sheet } = await openConflict()
    server.use(classSessionHandlers.startOffline())

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Finalizarla y empezar otra' }),
    )

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })
    expect(await within(sheet).findByText(/^Sin conexión/)).toBeInTheDocument()

    const requests: unknown[] = []
    server.use(classSessionHandlers.startAccepted((body) => requests.push(body)))
    await userEvent.click(within(sheet).getByRole('button', { name: 'Reintentar' }))

    await screen.findByText(CLASS_SCREEN)
    expect(requests).toEqual([{ title: 'Clase con Tom', note: null, finishActive: true }])
  })
})
