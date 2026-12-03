import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { tagNamed, tagsHandlers } from '@/features/tags'
import { revealObserved } from '@/shared/test/intersectionObserver'
import { setReducedMotion, setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { entriesHandlers, entry } from '../testing/entriesHandlers'
import { EntriesPage } from './EntriesPage'

const daysAgo = (days: number, hour: number, minute: number) =>
  new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    new Date().getDate() - days,
    hour,
    minute,
  ).toISOString()

const pendingToday = entry({
  originalText: 'Everybody were happy.',
  correctedText: 'Everybody was happy.',
  occurredAt: daysAgo(0, 18, 43),
})
const completeToday = entry({
  originalText: 'I have 30 years.',
  correctedText: 'I am 30 years old.',
  explanation: 'Use «to be» for age.',
  tags: [tagNamed('Tiempos verbales')],
  pending: false,
  occurredAt: daysAgo(0, 18, 20),
})
const yesterday = entry({
  originalText: 'She go to school.',
  correctedText: 'She goes to school.',
  occurredAt: daysAgo(1, 19, 5),
})
const entries = [pendingToday, completeToday, yesterday]
const manyEntries = Array.from({ length: 45 }, () => entry({ occurredAt: daysAgo(0, 12, 0) }))

function renderPage(emptyAction?: React.ReactNode) {
  return renderRoutes(
    [
      {
        path: '/',
        element: <EntriesPage emptyAction={emptyAction} />,
        children: [{ path: 'entradas/:id', element: <p>Detalle abierto</p> }],
      },
    ],
    '/',
  )
}

beforeEach(() => {
  server.use(tagsHandlers.list())
})

describe('EntriesPage on mobile', () => {
  it('groups the cards by day, most recent first', async () => {
    server.use(entriesHandlers.list(entries))

    renderPage()

    await screen.findByRole('heading', { name: 'Hoy' })
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(['Hoy', 'Ayer'])
    expect(
      within(screen.getByRole('region', { name: 'Hoy' })).getAllByRole('article'),
    ).toHaveLength(2)
    expect(
      within(screen.getByRole('region', { name: 'Ayer' })).getAllByRole('article'),
    ).toHaveLength(1)
  })

  it('shows a pending entry without explanation or tags as the design does', async () => {
    server.use(entriesHandlers.list([pendingToday]))

    renderPage()

    const card = await screen.findByRole('article')
    expect(within(card).getByText('Error')).toBeInTheDocument()
    expect(within(card).getByRole('img', { name: 'Pendiente' })).toBeInTheDocument()
    expect(within(card).getByText('18:43')).toBeInTheDocument()
    expect(within(card).getByText('Everybody were happy.').tagName).toBe('DEL')
    expect(within(card).getByText('was').tagName).toBe('MARK')
    expect(within(card).queryByRole('list', { name: 'Etiquetas' })).not.toBeInTheDocument()
    expect(card.querySelectorAll('p')).toHaveLength(2)
  })

  it('shows the explanation and the tags of a complete entry', async () => {
    server.use(entriesHandlers.list([completeToday]))

    renderPage()

    const card = await screen.findByRole('article')
    expect(within(card).getByText('Use «to be» for age.')).toBeInTheDocument()
    expect(within(card).getByRole('list', { name: 'Etiquetas' })).toHaveTextContent(
      'Tiempos verbales',
    )
    expect(within(card).queryByRole('img', { name: 'Pendiente' })).not.toBeInTheDocument()
  })

  it('opens the detail from the link and from the card without leaving the list', async () => {
    server.use(entriesHandlers.list(entries))
    const { router } = renderPage()
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('link', { name: 'Ver el detalle: Everybody was happy.' }),
    )
    expect(router.state.location.pathname).toBe(`/entradas/${pendingToday.id}`)
    expect(screen.getByText('Detalle abierto')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)

    await router.navigate('/')
    await user.click(screen.getByText('18:20'))
    expect(router.state.location.pathname).toBe(`/entradas/${completeToday.id}`)
  })

  it('opens the menu without opening the detail, and edits from it', async () => {
    server.use(entriesHandlers.list([pendingToday]))
    const { router } = renderPage()
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Opciones de la entrada' }))
    expect(router.state.location.pathname).toBe('/')

    await user.click(screen.getByRole('menuitem', { name: 'Editar entrada' }))
    expect(await screen.findByRole('dialog', { name: 'Editar entrada' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })

  it('keeps the cards when the page is not an entry list state', async () => {
    server.use(entriesHandlers.list(entries))

    renderPage()

    expect(await screen.findAllByRole('article')).toHaveLength(3)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
})

describe('EntriesPage on desktop', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('shows the table with the six columns and the dates of the design', async () => {
    server.use(entriesHandlers.list(entries))

    renderPage()

    await screen.findByText('Hoy 18:43')
    expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Fecha',
      'Tipo',
      'Lo que dije',
      'Cómo se dice',
      'Etiquetas',
      'Acciones',
    ])
    const rowOf = (date: string) => within(screen.getByText(date).closest('tr') ?? document.body)
    expect(rowOf('Hoy 18:43').getByText('Pendiente')).toBeInTheDocument()
    expect(rowOf('Hoy 18:43').getByText('Everybody were happy.').tagName).toBe('DEL')
    expect(rowOf('Hoy 18:43').getByText('was').tagName).toBe('MARK')
    expect(screen.getByText('Ayer 19:05')).toBeInTheDocument()
  })

  it('opens the detail from any cell of the row except the menu', async () => {
    server.use(entriesHandlers.list(entries))
    const { router } = renderPage()
    const user = userEvent.setup()

    await user.click(await screen.findByText('Hoy 18:43'))
    expect(router.state.location.pathname).toBe(`/entradas/${pendingToday.id}`)

    await router.navigate('/')
    await user.click(
      await within(screen.getByText('Hoy 18:43').closest('tr') ?? document.body).findByRole(
        'button',
        { name: 'Opciones de la entrada' },
      ),
    )
    expect(router.state.location.pathname).toBe('/')
  })

  it('shows the table skeleton while loading', () => {
    server.use(entriesHandlers.listPending())

    renderPage()

    expect(screen.getByText('Cargando tus entradas…')).toBeInTheDocument()
    expect(screen.getAllByRole('row', { hidden: true })).toHaveLength(6)
  })
})

describe('EntriesPage states', () => {
  it('shows three skeleton cards while the first page arrives', () => {
    server.use(entriesHandlers.listPending())

    renderPage()

    expect(screen.getByText('Cargando tus entradas…')).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('invites to add the first entry when there are none', async () => {
    server.use(entriesHandlers.listEmpty())

    renderPage(<button type="button">Añadir entrada</button>)

    expect(await screen.findByText('Aún no hay entradas')).toBeInTheDocument()
    expect(
      screen.getByText('Equivocarse es parte de aprender. Apunta la primera en tu próxima clase.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Añadir entrada' })).toBeInTheDocument()
  })

  it('offers to retry when the first page fails', async () => {
    server.use(entriesHandlers.listUnavailable())
    renderPage()
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('No se han podido cargar tus entradas.')

    server.use(entriesHandlers.list(entries))
    await userEvent.setup().click(within(alert).getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findAllByRole('article')).toHaveLength(3)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('EntriesPage loading by pages', () => {
  it('loads the next page at the end of the list and none after the last one', async () => {
    const pages: string[] = []
    server.use(entriesHandlers.list(manyEntries, (query) => pages.push(query.get('page') ?? '')))
    renderPage()
    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(20)
    })

    revealObserved()
    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(40)
    })
    revealObserved()
    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(45)
    })
    revealObserved()

    expect(pages).toEqual(['0', '1', '2'])
    expect(screen.queryByText('Cargando más entradas…')).not.toBeInTheDocument()
  })

  it('keeps what is loaded and offers to retry when the next page fails', async () => {
    server.use(entriesHandlers.listPageUnavailable(1), entriesHandlers.list(manyEntries))
    renderPage()
    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(20)
    })

    revealObserved()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('No se han podido cargar más entradas.')
    expect(screen.getAllByRole('article')).toHaveLength(20)

    server.resetHandlers()
    server.use(tagsHandlers.list(), entriesHandlers.list(manyEntries))
    await userEvent.setup().click(within(alert).getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(40)
    })
  })
})

describe('EntriesPage with motion', () => {
  it('lets the edit sheet opened from the menu slide out', async () => {
    setReducedMotion(false)
    server.use(entriesHandlers.list([pendingToday]))
    renderPage()
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Opciones de la entrada' }))
    await user.click(screen.getByRole('menuitem', { name: 'Editar entrada' }))
    const sheet = await screen.findByRole('dialog', { name: 'Editar entrada' })

    await user.click(within(sheet).getByRole('button', { name: 'Cerrar' }))

    expect(sheet).toHaveAttribute('data-closing')
    await waitFor(() => {
      expect(sheet).not.toBeInTheDocument()
    })
  })
})
