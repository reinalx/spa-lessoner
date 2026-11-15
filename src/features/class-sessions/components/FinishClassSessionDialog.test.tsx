import { act, fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { entry } from '@/features/entries'
import { tagsHandlers } from '@/features/tags'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { ActiveClassSessionPage } from '../pages/ActiveClassSessionPage'
import { ACTIVE_CLASS_SESSION_PATH, classSessionPath } from '../paths'
import {
  classSession,
  classSessionEntries,
  classSessionHandlers,
} from '../testing/classSessionHandlers'
import { ClassSessionIndicator } from './ClassSessionIndicator'

const NOW = new Date(2026, 9, 13, 18, 30).getTime()
const FAKE_CLOCK: Parameters<typeof vi.useFakeTimers>[0] = {
  toFake: ['Date', 'setInterval', 'clearInterval'],
  now: NOW,
}

const inClass = classSession({ startedAt: new Date(2026, 9, 13, 18, 0).toISOString() })
const forgotten = classSession({ startedAt: new Date(2026, 9, 13, 15, 10).toISOString() })
const finishedAt = new Date(2026, 9, 13, 19, 5).toISOString()

const entries = (total: number, pending: number) =>
  Array.from({ length: total }, (_, index) => entry({ pending: index < pending }))

function renderFrom(path: string) {
  return renderRoutes(
    [
      { path: '/', element: <ClassSessionIndicator /> },
      { path: '/clases', element: <p>Clases</p> },
      { path: ACTIVE_CLASS_SESSION_PATH, element: <ActiveClassSessionPage /> },
      { path: '/clases/:id', element: <p>Resumen de la clase</p> },
    ],
    path,
  )
}

function serve(session = inClass, list = entries(6, 2)) {
  server.use(
    classSessionHandlers.active(session),
    classSessionHandlers.entries(session.id, classSessionEntries(list)),
    tagsHandlers.list(),
  )
}

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

async function openFromTheClass() {
  const person = user()
  renderFrom(ACTIVE_CLASS_SESSION_PATH)
  await person.click(await screen.findByRole('button', { name: 'Finalizar' }))
  const dialog = await screen.findByRole('alertdialog', { name: '¿Finalizar la clase?' })
  return { person, dialog }
}

beforeEach(() => {
  vi.useFakeTimers(FAKE_CLOCK)
})

afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

describe('opening the confirmation', () => {
  it('opens from the class in progress without sending anything', async () => {
    const requests = vi.fn()
    serve()
    server.use(classSessionHandlers.finishAccepted({ ...inClass, endedAt: finishedAt }, requests))

    const { dialog } = await openFromTheClass()

    expect(within(dialog).getByRole('button', { name: 'Finalizar' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Seguir en clase' })).toBeInTheDocument()
    expect(requests).not.toHaveBeenCalled()
  })

  it('opens from "¿Sigues en clase?" in the indicator', async () => {
    serve(forgotten)
    renderFrom('/')
    await screen.findByText('¿Sigues en clase?')

    await user().click(screen.getByRole('button', { name: 'Finalizar' }))

    expect(await screen.findByRole('alertdialog', { name: '¿Finalizar la clase?' })).toBeVisible()
  })

  it('closes with "Seguir en clase" and sends nothing', async () => {
    const requests = vi.fn()
    serve()
    server.use(classSessionHandlers.finishAccepted({ ...inClass, endedAt: finishedAt }, requests))
    const { person } = await openFromTheClass()

    await person.click(screen.getByRole('button', { name: 'Seguir en clase' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(requests).not.toHaveBeenCalled()
  })

  it('closes with Escape and sends nothing', async () => {
    const requests = vi.fn()
    serve()
    server.use(classSessionHandlers.finishAccepted({ ...inClass, endedAt: finishedAt }, requests))
    const { dialog } = await openFromTheClass()

    fireEvent(dialog, new Event('cancel', { cancelable: true }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(requests).not.toHaveBeenCalled()
  })
})

describe('the text of the confirmation', () => {
  it.each([
    [
      entries(6, 2),
      'Has apuntado 6 entradas; 2 están pendientes de completar. Podrás completarlas después.',
    ],
    [
      entries(6, 1),
      'Has apuntado 6 entradas; 1 está pendiente de completar. Podrás completarla después.',
    ],
    [entries(6, 0), 'Has apuntado 6 entradas, todas completas.'],
    [[], 'No has apuntado nada. Contará como una clase sin errores.'],
  ])('describes the entries of the class', async (list, text) => {
    serve(inClass, list)

    const { dialog } = await openFromTheClass()

    expect(dialog).toHaveAccessibleDescription(text)
  })

  it('warns about the duration of a class that was left open', async () => {
    serve(forgotten, entries(3, 1))
    renderFrom('/')
    await screen.findByText('¿Sigues en clase?')

    await user().click(screen.getByRole('button', { name: 'Finalizar' }))

    expect(await screen.findByRole('alertdialog')).toHaveAccessibleDescription(
      'Empezó a las 15:10 y has apuntado 3 entradas. Terminará ahora, a las 18:30, así que durará 3 h 20 min.',
    )
  })

  it('moves the end time forward while the dialog is open', async () => {
    serve(forgotten, entries(3, 1))
    renderFrom('/')
    await screen.findByText('¿Sigues en clase?')
    await user().click(screen.getByRole('button', { name: 'Finalizar' }))
    await screen.findByRole('alertdialog')

    await act(() => vi.advanceTimersByTimeAsync(60_000))

    expect(screen.getByRole('alertdialog')).toHaveAccessibleDescription(/a las 18:31.*3 h 21 min/)
  })
})

describe('finishing', () => {
  it('shows that it is finishing and does not let the dialog close', async () => {
    serve()
    server.use(classSessionHandlers.finishPending())
    const { person, dialog } = await openFromTheClass()

    await person.click(within(dialog).getByRole('button', { name: 'Finalizar' }))

    const finishing = await within(dialog).findByRole('button', { name: 'Finalizando…' })
    expect(finishing).toBeDisabled()
    expect(within(dialog).getByRole('button', { name: 'Seguir en clase' })).toBeDisabled()
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('opens the summary and announces when the server finished the class', async () => {
    serve()
    server.use(classSessionHandlers.finishAccepted({ ...inClass, endedAt: finishedAt }))
    const { person, dialog } = await openFromTheClass()

    await person.click(within(dialog).getByRole('button', { name: 'Finalizar' }))

    expect(await screen.findByText('Resumen de la clase')).toBeInTheDocument()
    expect(screen.getByText('Clase finalizada a las 19:05')).toBeInTheDocument()
  })

  it('opens the summary without an announcement when it was already finished', async () => {
    serve()
    server.use(classSessionHandlers.finishAlreadyFinished())
    const { person, dialog } = await openFromTheClass()

    await person.click(within(dialog).getByRole('button', { name: 'Finalizar' }))

    expect(await screen.findByText('Resumen de la clase')).toBeInTheDocument()
    expect(screen.queryByText(/Clase finalizada a las/)).not.toBeInTheDocument()
  })

  it('goes back to the page it came from, not to the class in progress', async () => {
    serve()
    server.use(classSessionHandlers.finishAccepted({ ...inClass, endedAt: finishedAt }))
    const { router } = renderFrom('/')
    await act(() => router.navigate(ACTIVE_CLASS_SESSION_PATH))
    const person = user()
    await person.click(await screen.findByRole('button', { name: 'Finalizar' }))
    await person.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Finalizar' }),
    )
    await screen.findByText('Resumen de la clase')
    expect(router.state.location.pathname).toBe(classSessionPath(inClass.id))

    await act(() => router.navigate(-1))

    expect(router.state.location.pathname).toBe('/')
  })
})

describe('a failure', () => {
  it('keeps the dialog open, says there is no connection and retries', async () => {
    serve()
    server.use(classSessionHandlers.finishOffline())
    const { person, dialog } = await openFromTheClass()

    await person.click(within(dialog).getByRole('button', { name: 'Finalizar' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Sin conexión. La clase sigue en curso; vuelve a intentarlo.',
    )

    server.use(classSessionHandlers.finishAccepted({ ...inClass, endedAt: finishedAt }))
    await person.click(within(dialog).getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Resumen de la clase')).toBeInTheDocument()
    expect(screen.getByText('Clase finalizada a las 19:05')).toBeInTheDocument()
  })

  it('explains any other error', async () => {
    serve()
    server.use(classSessionHandlers.finishUnavailable())
    const { person, dialog } = await openFromTheClass()

    await person.click(within(dialog).getByRole('button', { name: 'Finalizar' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'No se ha podido finalizar la clase. La clase sigue en curso; vuelve a intentarlo.',
    )
    expect(within(dialog).getByRole('button', { name: 'Reintentar' })).toBeEnabled()
  })
})
