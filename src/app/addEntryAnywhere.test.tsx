import { useQuery } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useSearchParams, type RouteObject } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AddEntryButton, entriesHandlers } from '@/features/entries'
import { tagsHandlers } from '@/features/tags'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { AppLayout } from './layout/AppLayout'

const SAVED = 'Guardada. Ya puedes apuntar la siguiente.'
const FIXTURE = { said: 'I have 30 years', right: 'I am 30 years old' }

interface World {
  saved: string[]
  requests: { table: number; dependent: number; independent: number }
  hold: Promise<void> | null
  failing: boolean
}

let world: World

beforeEach(() => {
  server.use(tagsHandlers.list())
  world = {
    saved: [],
    requests: { table: 0, dependent: 0, independent: 0 },
    hold: null,
    failing: false,
  }
})

afterEach(() => {
  localStorage.clear()
})

async function load<T>(view: keyof World['requests'], read: () => T): Promise<T> {
  world.requests[view] += 1
  await world.hold
  if (world.failing) throw new Error('The view could not be refreshed')
  return read()
}

function slowResponse() {
  let resolve!: () => void
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

const never = { staleTime: Infinity }

function EntriesTable() {
  const [params] = useSearchParams()
  const text = params.get('texto') ?? ''
  const { data } = useQuery({
    queryKey: ['entries', 'probe', text],
    queryFn: () => load('table', () => world.saved.filter((saved) => saved.includes(text))),
    ...never,
  })

  if (!data) return <p>Cargando tabla</p>
  return (
    <ul aria-label="Tabla">
      {data.map((saved) => (
        <li key={saved}>{saved}</li>
      ))}
    </ul>
  )
}

function ClassCounter() {
  const { data } = useQuery({
    queryKey: ['class-sessions', 'active'],
    queryFn: () => load('dependent', () => world.saved.length),
    meta: { dependsOn: ['entries'] },
    ...never,
  })

  return <p>{data === undefined ? 'Cargando clase' : `Clase: ${String(data)} entradas`}</p>
}

function Independent() {
  const { data } = useQuery({
    queryKey: ['probe-other'],
    queryFn: () => load('independent', () => 'ready'),
    ...never,
  })

  return <p>{data ?? 'Cargando otros'}</p>
}

const routes: RouteObject[] = [
  {
    element: <AppLayout primaryAction={<AddEntryButton />} />,
    children: [
      { index: true, handle: { title: 'Registros' }, element: <EntriesTable /> },
      {
        path: 'metricas',
        handle: { title: 'Métricas' },
        element: (
          <>
            <ClassCounter />
            <Independent />
          </>
        ),
      },
    ],
  },
]

function recordSavedEntries() {
  return (registration: { body: { originalText: string } }) =>
    world.saved.push(registration.body.originalText)
}

async function saveEntry(user: ReturnType<typeof userEvent.setup>, said = FIXTURE.said) {
  await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))
  await user.type(screen.getByLabelText('Lo que dije'), said)
  await user.type(screen.getByLabelText('Cómo se dice'), `${FIXTURE.right}{Enter}`)
}

describe('adding an entry from any screen', () => {
  it('shows the new entry in a filtered table when it meets the filter', async () => {
    const user = userEvent.setup()
    server.use(entriesHandlers.registered(recordSavedEntries()))
    renderRoutes(routes, '/?texto=years')
    expect(await screen.findByRole('list', { name: 'Tabla' })).toBeEmptyDOMElement()

    await saveEntry(user)

    expect(await screen.findByRole('listitem')).toHaveTextContent(FIXTURE.said)
    expect(world.requests.table).toBe(2)
  })

  it('asks for the filtered table again and leaves out an entry that does not meet the filter', async () => {
    const user = userEvent.setup()
    server.use(entriesHandlers.registered(recordSavedEntries()))
    renderRoutes(routes, '/?texto=years')
    await screen.findByRole('list', { name: 'Tabla' })

    await saveEntry(user, 'She go home')

    await waitFor(() => {
      expect(world.requests.table).toBe(2)
    })
    expect(await screen.findByText(SAVED)).toBeInTheDocument()
    expect(screen.queryByText('She go home', { selector: 'li' })).not.toBeInTheDocument()
  })

  it('asks again for what depends on entries and not for what does not', async () => {
    const user = userEvent.setup()
    server.use(entriesHandlers.registered(recordSavedEntries()))
    renderRoutes(routes, '/metricas')
    await screen.findByText('Clase: 0 entradas')

    await saveEntry(user)

    expect(await screen.findByText('Clase: 1 entradas')).toBeInTheDocument()
    expect(world.requests).toEqual({ table: 0, dependent: 2, independent: 1 })
  })

  it('refreshes the same when the server answers a retry that was already registered', async () => {
    const user = userEvent.setup()
    server.use(entriesHandlers.replayed(recordSavedEntries()))
    renderRoutes(routes, '/metricas')
    await screen.findByText('Clase: 0 entradas')

    await saveEntry(user)

    expect(await screen.findByText('Clase: 1 entradas')).toBeInTheDocument()
  })

  it('asks again for a table that was not on screen when it comes back', async () => {
    const user = userEvent.setup()
    server.use(entriesHandlers.registered(recordSavedEntries()))
    renderRoutes(routes, '/')
    await screen.findByRole('list', { name: 'Tabla' })
    await user.click(screen.getByRole('link', { name: 'Métricas' }))
    await screen.findByText('Clase: 0 entradas')
    await saveEntry(user)
    await screen.findByText(SAVED)
    expect(world.requests.table).toBe(1)
    await user.click(screen.getByRole('button', { name: 'Cerrar' }))

    await user.click(screen.getByRole('link', { name: 'Registros' }))

    expect(await screen.findByText(FIXTURE.said, { selector: 'li' })).toBeInTheDocument()
    expect(world.requests.table).toBe(2)
  })

  it('confirms the save without waiting for a slow view, which keeps what it had', async () => {
    const user = userEvent.setup()
    server.use(entriesHandlers.registered(recordSavedEntries()))
    renderRoutes(routes, '/metricas')
    await screen.findByText('Clase: 0 entradas')
    const slow = slowResponse()
    world.hold = slow.promise

    await saveEntry(user)

    expect(await screen.findByText(SAVED)).toBeInTheDocument()
    expect(screen.getByText('Clase: 0 entradas')).toBeInTheDocument()
    expect(screen.queryByText('Cargando clase')).not.toBeInTheDocument()

    slow.resolve()

    expect(await screen.findByText('Clase: 1 entradas')).toBeInTheDocument()
  })

  it('keeps what a view had when it cannot be refreshed', async () => {
    const user = userEvent.setup()
    server.use(entriesHandlers.registered(recordSavedEntries()))
    renderRoutes(routes, '/metricas')
    await screen.findByText('Clase: 0 entradas')
    world.failing = true

    await saveEntry(user)

    await waitFor(() => {
      expect(world.requests.dependent).toBe(2)
    })
    expect(await screen.findByText(SAVED)).toBeInTheDocument()
    expect(screen.getByText('Clase: 0 entradas')).toBeInTheDocument()
  })

  it.each([
    ['the network fails', entriesHandlers.offline],
    ['the server fails', entriesHandlers.serverError],
  ])('asks for nothing again when %s', async (_cause, failing) => {
    const user = userEvent.setup()
    server.use(failing())
    renderRoutes(routes, '/metricas')
    await screen.findByText('Clase: 0 entradas')

    await saveEntry(user)

    await screen.findByRole('button', { name: 'Reintentar' })
    expect(world.requests).toEqual({ table: 0, dependent: 1, independent: 1 })
  })

  it('stays on the same screen with its filters after opening, saving and closing', async () => {
    const user = userEvent.setup()
    server.use(entriesHandlers.registered(recordSavedEntries()))
    const { router } = renderRoutes(routes, '/?tipo=error')
    await screen.findByRole('list', { name: 'Tabla' })

    await saveEntry(user)
    await screen.findByText(SAVED)
    await user.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(router.state.location.pathname).toBe('/')
    expect(router.state.location.search).toBe('?tipo=error')
  })
})
