import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSession, classSessionHandlers, classSessionOverview } from '@/features/class-sessions'
import { entriesHandlers, entry, type Entry } from '@/features/entries'
import { tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

function serveEntries(read: () => readonly Entry[], requests: URLSearchParams[]) {
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    classSessionHandlers.listEmpty(),
    tagsHandlers.list(),
    entriesHandlers.pendingCount(() => read().filter(({ pending }) => pending).length),
    entriesHandlers.list(read, (query) => requests.push(query)),
  )
}

const phrase = (text: string) => (_: string, element: Element | null) =>
  element?.textContent === text && !element.querySelector('*')?.textContent.includes(text)

function pullDown() {
  fireEvent.touchStart(window, { touches: [{ clientY: 100 }] })
  fireEvent.touchMove(window, { touches: [{ clientY: 180 }] })
  fireEvent.touchMove(window, { touches: [{ clientY: 260 }] })
  fireEvent.touchEnd(window, { touches: [] })
}

describe('Reloading the lists', () => {
  it('reloads Registros on desktop keeping the rows on screen', async () => {
    setViewport('desktop')
    let entries: Entry[] = [entry({ correctedText: 'She goes home.' })]
    const requests: URLSearchParams[] = []
    serveEntries(() => entries, requests)
    renderRoutes(routes, '/')
    expect((await screen.findAllByText(phrase('She goes home.')))[0]).toBeInTheDocument()
    const before = requests.length

    entries = [entry({ correctedText: 'They were late.' }), ...entries]
    const reload = screen.getByRole('button', { name: 'Recargar' })
    await userEvent.click(reload)

    expect(reload).toHaveAttribute('aria-busy', 'true')
    expect(screen.getAllByText(phrase('She goes home.'))[0]).toBeInTheDocument()
    expect(screen.queryByText('Cargando tus entradas…')).not.toBeInTheDocument()
    expect((await screen.findAllByText(phrase('They were late.')))[0]).toBeInTheDocument()
    expect(requests.length).toBeGreaterThan(before)
    await waitFor(() => {
      expect(reload).toHaveAttribute('aria-busy', 'false')
    })
  })

  it('reloads Registros on mobile when pulled down from the top', async () => {
    setViewport('mobile')
    let entries: Entry[] = [entry({ correctedText: 'She goes home.' })]
    serveEntries(() => entries, [])
    renderRoutes(routes, '/')
    expect((await screen.findAllByText(phrase('She goes home.')))[0]).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Recargar' })).not.toBeInTheDocument()

    entries = [entry({ correctedText: 'They were late.' }), ...entries]
    pullDown()

    expect((await screen.findAllByText(phrase('They were late.')))[0]).toBeInTheDocument()
  })

  it('reloads Pendientes on desktop', async () => {
    setViewport('desktop')
    let entries: Entry[] = [entry({ correctedText: 'She goes home.', pending: true })]
    serveEntries(() => entries, [])
    renderRoutes(routes, '/pendientes')
    expect((await screen.findAllByText(phrase('She goes home.')))[0]).toBeInTheDocument()

    entries = [entry({ correctedText: 'They were late.', pending: true }), ...entries]
    await userEvent.click(screen.getByRole('button', { name: 'Recargar' }))

    expect((await screen.findAllByText(phrase('They were late.')))[0]).toBeInTheDocument()
  })

  it('reloads Clases from the header on desktop', async () => {
    setViewport('desktop')
    let classes = [
      classSessionOverview({
        session: classSession({ title: 'Clase con Sarah', endedAt: new Date().toISOString() }),
      }),
    ]
    server.use(
      authHandlers.signedIn(),
      classSessionHandlers.none(),
      classSessionHandlers.list(() => classes),
      tagsHandlers.list(),
      entriesHandlers.pendingCount(0),
    )
    renderRoutes(routes, '/clases')
    expect(await screen.findByText('Clase con Sarah')).toBeInTheDocument()

    classes = [
      classSessionOverview({
        session: classSession({ title: 'Clase con Tom', endedAt: new Date().toISOString() }),
      }),
      ...classes,
    ]
    await userEvent.click(screen.getByRole('button', { name: 'Recargar' }))

    expect(await screen.findByText('Clase con Tom')).toBeInTheDocument()
  })
})
