import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Outlet } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setReducedMotion } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import type { Entry } from '../api/entriesApi'
import { flattenEntryPages } from '../model/entryList'
import { entriesHandlers, entry } from '../testing/entriesHandlers'
import { useDeleteEntry } from './useDeleteEntry'
import { useEntryList } from './useEntryList'

const first = entry({ correctedText: 'She explained the problem to me.' })
const second = entry({ correctedText: 'I am 30 years old.' })

let stored: Entry[]
let restored: string[]

function List() {
  const { data } = useEntryList()
  const deleteEntry = useDeleteEntry()
  if (!data) return <p>Cargando</p>
  return (
    <>
      <ul aria-label="Entradas">
        {flattenEntryPages(data.pages).map((shown) => (
          <li key={shown.id}>
            {shown.correctedText}
            <button
              type="button"
              onClick={() => {
                deleteEntry(shown)
              }}
            >
              Eliminar {shown.correctedText}
            </button>
          </li>
        ))}
      </ul>
      <Outlet />
    </>
  )
}

function renderList(path = '/') {
  return renderRoutes(
    [
      {
        path: '/',
        element: <List />,
        children: [{ path: 'entradas/:id', element: <p>Detalle</p> }],
      },
    ],
    path,
  )
}

const shown = () => screen.getByRole('list', { name: 'Entradas' })

function serverStore() {
  server.use(
    entriesHandlers.list(() => stored),
    entriesHandlers.remove((id) => {
      stored = stored.filter((kept) => kept.id !== id)
    }),
    http.post('/api/entries/:id/restore', ({ params }) => {
      const id = String(params.id)
      restored.push(id)
      const back = id === first.id ? first : second
      stored = [first, second].filter((known) => known === back || stored.includes(known))
      return HttpResponse.json(back)
    }),
  )
}

async function remove(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.click(await screen.findByRole('button', { name: `Eliminar ${text}` }))
}

describe('useDeleteEntry', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    stored = [first, second]
    restored = []
    serverStore()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('keeps the entry until the server confirms and then removes it with an undo notice', async () => {
    let answer: () => void = () => undefined
    server.use(
      http.delete(
        '/api/entries/:id',
        () =>
          new Promise<Response>((resolve) => {
            answer = () => {
              stored = [second]
              resolve(new HttpResponse(null, { status: 204 }))
            }
          }),
      ),
    )
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderList()

    await remove(user, first.correctedText)
    expect(shown()).toHaveTextContent(first.correctedText)

    answer()

    await waitFor(() => {
      expect(shown()).not.toHaveTextContent(first.correctedText)
    })
    expect(screen.getByText('Entrada eliminada')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Deshacer' })).toBeInTheDocument()
  })

  it('hides the notice after 6 seconds', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderList()

    await remove(user, first.correctedText)
    await screen.findByText('Entrada eliminada')

    act(() => {
      vi.advanceTimersByTime(5900)
    })
    expect(screen.getByText('Entrada eliminada')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(screen.queryByText('Entrada eliminada')).not.toBeInTheDocument()
  })

  it('undoes the deletion and brings the entry back', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderList()

    await remove(user, first.correctedText)
    await user.click(await screen.findByRole('button', { name: 'Deshacer' }))

    await waitFor(() => {
      expect(shown()).toHaveTextContent(first.correctedText)
    })
    expect(restored).toEqual([first.id])
    expect(screen.queryByText('Entrada eliminada')).not.toBeInTheDocument()
  })

  it('moves the notice to the last deleted entry', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderList()

    await remove(user, first.correctedText)
    await screen.findByText('Entrada eliminada')
    await remove(user, second.correctedText)
    await waitFor(() => {
      expect(shown()).not.toHaveTextContent(second.correctedText)
    })

    expect(screen.getAllByText('Entrada eliminada')).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Deshacer' }))
    await waitFor(() => {
      expect(restored).toEqual([second.id])
    })
  })

  it('keeps the entry and offers to retry when the deletion fails', async () => {
    server.use(entriesHandlers.removeUnavailable())
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderList()

    await remove(user, first.correctedText)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se ha podido eliminar. La entrada sigue ahí.',
    )
    expect(shown()).toHaveTextContent(first.correctedText)

    serverStore()
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    await waitFor(() => {
      expect(shown()).not.toHaveTextContent(first.correctedText)
    })
    expect(screen.getByText('Entrada eliminada')).toBeInTheDocument()
  })

  it('drops an entry that no longer exists', async () => {
    server.use(entriesHandlers.removeGone())
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderList()
    await screen.findByRole('button', { name: `Eliminar ${first.correctedText}` })
    stored = [second]

    await remove(user, first.correctedText)

    expect(await screen.findByText('Esta entrada ya no existe.')).toBeInTheDocument()
    expect(shown()).not.toHaveTextContent(first.correctedText)
  })

  it('keeps the entry deleted and offers to retry when the undo fails', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderList()

    await remove(user, first.correctedText)
    server.use(entriesHandlers.restoreUnavailable())
    await user.click(await screen.findByRole('button', { name: 'Deshacer' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se ha podido deshacer. La entrada sigue eliminada.',
    )
    expect(shown()).not.toHaveTextContent(first.correctedText)

    serverStore()
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    await waitFor(() => {
      expect(shown()).toHaveTextContent(first.correctedText)
    })
  })

  it('says the entry no longer exists when it can no longer be restored', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderList()

    await remove(user, first.correctedText)
    server.use(entriesHandlers.restoreGone())
    await user.click(await screen.findByRole('button', { name: 'Deshacer' }))

    expect(await screen.findByText('Esta entrada ya no existe.')).toBeInTheDocument()
  })

  it('closes the detail of the deleted entry', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    const { router } = renderList(`/entradas/${first.id}`)

    await remove(user, first.correctedText)

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/')
    })
    expect(screen.queryByText('Detalle')).not.toBeInTheDocument()
  })

  it('leaves the detail of another entry open', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    const { router } = renderList(`/entradas/${second.id}`)

    await remove(user, first.correctedText)
    await screen.findByText('Entrada eliminada')

    expect(router.state.location.pathname).toBe(`/entradas/${second.id}`)
  })

  describe('with motion', () => {
    beforeEach(() => {
      setReducedMotion(false)
    })

    it('keeps the entry on screen while it leaves for 200 ms', async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
      renderList()

      await remove(user, first.correctedText)
      await screen.findByText('Entrada eliminada')

      expect(shown()).toHaveTextContent(first.correctedText)
      act(() => {
        vi.advanceTimersByTime(200)
      })
      expect(shown()).not.toHaveTextContent(first.correctedText)
    })

    it('keeps the entry when it is undone while it leaves', async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
      renderList()

      await remove(user, first.correctedText)
      await user.click(await screen.findByRole('button', { name: 'Deshacer' }))
      act(() => {
        vi.advanceTimersByTime(200)
      })

      expect(shown()).toHaveTextContent(first.correctedText)
      await waitFor(() => {
        expect(restored).toEqual([first.id])
      })
    })

    it('drops the entry when an early undo fails', async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
      renderList()

      await remove(user, first.correctedText)
      server.use(entriesHandlers.restoreUnavailable())
      await user.click(await screen.findByRole('button', { name: 'Deshacer' }))

      expect(await screen.findByRole('alert')).toHaveTextContent('La entrada sigue eliminada.')
      expect(shown()).not.toHaveTextContent(first.correctedText)
    })
  })
})
