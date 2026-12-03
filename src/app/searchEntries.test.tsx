import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { entriesHandlers, entry, entryDetail, type Entry } from '@/features/entries'
import { tagNamed, tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

const now = Date.now()
const hoursAgo = (hours: number) => new Date(now - hours * 3_600_000).toISOString()

const expected = entry({
  originalText: 'It is expected that the guys will come.',
  correctedText: 'The guys are expected to come.',
  explanation: 'Use "be expected to" for what people think will happen.',
  tags: [tagNamed('Gramática')],
  pending: false,
  occurredAt: hoursAgo(1),
})
const homes = [
  entry({ originalText: 'She go home.', correctedText: 'She goes home.', occurredAt: hoursAgo(2) }),
  entry({
    originalText: 'I went to home.',
    correctedText: 'I went home.',
    pending: false,
    occurredAt: hoursAgo(3),
  }),
  entry({
    originalText: 'He stay home.',
    correctedText: 'He stays home.',
    pending: false,
    occurredAt: hoursAgo(4),
  }),
]
const agree = entry({
  originalText: 'I am agree.',
  correctedText: 'I agree.',
  occurredAt: hoursAgo(5),
})
const ALL: readonly Entry[] = [expected, ...homes, agree]
const BANNER = /entradas por completar/
const expectedLink = { name: 'Ver el detalle: The guys are expected to come.' }

function serve(onList?: (query: URLSearchParams) => void) {
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    classSessionHandlers.listEmpty(),
    tagsHandlers.list(),
    entriesHandlers.pendingCount(ALL.filter(({ pending }) => pending).length),
    entriesHandlers.searchExpectd(ALL, onList),
    entriesHandlers.detail((id) => entryDetail(ALL.find((item) => item.id === id))),
  )
}

function searches(queries: URLSearchParams[]) {
  return queries.map((query) => query.get('q')).filter((q) => q !== null)
}

const searchField = () => screen.findByRole('searchbox', { name: 'Buscar en mis entradas' })

async function openSearch() {
  await userEvent.click(await screen.findByRole('button', { name: 'Buscar' }))
  return screen.getByRole('searchbox', { name: 'Buscar en mis entradas' })
}

describe('Search on mobile', () => {
  beforeEach(() => {
    setViewport('mobile')
  })

  it('replaces the header with the search bar and focuses the field', async () => {
    serve()
    renderRoutes(routes, '/')
    await screen.findByText('She go home.')

    const field = await openSearch()

    const bar = screen.getByRole('search')
    expect(field).toHaveFocus()
    expect(field).toHaveAttribute('placeholder', 'Buscar en frases y explicaciones')
    expect(within(bar).getByRole('button', { name: 'Salir de la búsqueda' })).toBeInTheDocument()
    expect(within(bar).getByRole('button', { name: /^Filtros/ })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1, name: 'Registros' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Más opciones' })).not.toBeInTheDocument()
  })

  it('searches after a pause, counts the results and hides the pending banner', async () => {
    const queries: URLSearchParams[] = []
    serve((query) => queries.push(query))
    renderRoutes(routes, '/')
    expect(await screen.findByRole('link', { name: BANNER })).toBeInTheDocument()

    await userEvent.type(await openSearch(), 'expectd')

    await waitFor(() => {
      expect(screen.queryByText('She go home.')).not.toBeInTheDocument()
    })
    expect(screen.getByText('1 entrada')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: BANNER })).not.toBeInTheDocument()
    expect(searches(queries)).toEqual(['expectd'])
    const card = screen.getByRole('article')
    expect(card.querySelectorAll('mark[class*="match"]')).toHaveLength(3)
  })

  it('does not search with a single character', async () => {
    const queries: URLSearchParams[] = []
    serve((query) => queries.push(query))
    renderRoutes(routes, '/')

    await userEvent.type(await openSearch(), 'e')
    await act(() => new Promise((resolve) => setTimeout(resolve, 400)))

    expect(screen.getByText('She go home.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: BANNER })).toBeInTheDocument()
    expect(searches(queries)).toEqual([])
  })

  it('clears the text and keeps the bar open', async () => {
    serve()
    renderRoutes(routes, '/')
    const field = await openSearch()
    await userEvent.type(field, 'expectd')
    await waitFor(() => {
      expect(screen.queryByText('She go home.')).not.toBeInTheDocument()
    })

    await userEvent.click(screen.getByRole('button', { name: 'Borrar la búsqueda' }))

    expect(field).toHaveValue('')
    expect(field).toHaveFocus()
    expect(screen.getByRole('search')).toBeInTheDocument()
    expect(await screen.findByText('She go home.')).toBeInTheDocument()
  })

  it('leaves the search, giving back the header and the focus to Buscar', async () => {
    serve()
    renderRoutes(routes, '/')
    await userEvent.type(await openSearch(), 'expectd')

    await userEvent.click(screen.getByRole('button', { name: 'Salir de la búsqueda' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Registros' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Más opciones' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Buscar' })).toHaveFocus()
    expect(await screen.findByText('She go home.')).toBeInTheDocument()
  })

  it('says that nothing matches, without offering to clear filters', async () => {
    serve()
    server.use(entriesHandlers.searchNoMatches())
    renderRoutes(routes, '/')

    await userEvent.type(await openSearch(), 'phrasal verb')

    expect(
      await screen.findByRole('heading', { name: 'Nada coincide con «phrasal verb»' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Revisa lo que has escrito o prueba con otra palabra.')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Quitar filtros' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Aún no hay entradas' })).not.toBeInTheDocument()
  })

  it('retries a failed search without losing the text', async () => {
    const failed: URLSearchParams[] = []
    serve()
    server.use(entriesHandlers.searchUnavailable((query) => failed.push(query)))
    renderRoutes(routes, '/')
    const field = await openSearch()
    await userEvent.type(field, 'expectd')

    expect(await screen.findByText('No se han podido cargar tus entradas.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    await waitFor(() => {
      expect(searches(failed)).toEqual(['expectd', 'expectd'])
    })
    expect(field).toHaveValue('expectd')
  })

  it('remembers the search when going to Clases and back, and forgets it on reload', async () => {
    serve()
    const { router } = renderRoutes(routes, '/')
    await userEvent.type(await openSearch(), 'expectd')
    await waitFor(() => {
      expect(screen.queryByText('She go home.')).not.toBeInTheDocument()
    })

    await act(() => router.navigate('/clases'))
    await act(() => router.navigate('/'))

    expect(await searchField()).toHaveValue('expectd')
    expect(await screen.findByRole('link', expectedLink)).toBeInTheDocument()
    expect(screen.queryByText('She go home.')).not.toBeInTheDocument()
  })
})

describe('Search on desktop', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('shows the field first in the filter bar instead of the Buscar button', async () => {
    serve()
    renderRoutes(routes, '/')

    const field = await searchField()

    const header = screen.getByRole('banner')
    expect(within(header).getByRole('heading', { name: 'Registros' })).toBeInTheDocument()
    expect(header).not.toContainElement(field)
    const bar = screen.getByRole('group', { name: 'Filtros' })
    expect(bar).toContainElement(field)
    expect(bar.querySelector('input, button')).toBe(field)
    expect(screen.queryByRole('button', { name: 'Buscar' })).not.toBeInTheDocument()
    expect(field).toHaveAttribute('title', 'Buscar (/)')
    expect(bar.querySelector('kbd')).toBeNull()
  })

  it('focuses the field with / without typing it', async () => {
    serve()
    renderRoutes(routes, '/')
    const field = await searchField()
    await userEvent.type(field, 'expectd')
    field.blur()

    await userEvent.keyboard('/')

    expect(field).toHaveFocus()
    expect(field).toHaveValue('expectd')
  })

  it('leaves / alone while typing elsewhere or with a filter menu open', async () => {
    serve()
    renderRoutes(routes, '/')
    const field = await searchField()
    const bar = await screen.findByRole('group', { name: 'Filtros' })

    await userEvent.click(within(bar).getByRole('button', { name: 'Tipo' }))
    await userEvent.keyboard('/')

    expect(field).not.toHaveFocus()
    expect(screen.getByRole('dialog', { name: 'Tipo' })).toBeInTheDocument()
  })

  it('counts search and filters together in the filter bar', async () => {
    const queries: URLSearchParams[] = []
    serve((query) => queries.push(query))
    renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })
    await userEvent.click(within(bar).getByRole('button', { name: 'Pendientes' }))

    await userEvent.type(await searchField(), 'home')

    await waitFor(() => {
      expect(within(bar).getByRole('status')).toHaveTextContent('1 entrada')
    })
    const last = queries.at(-1)
    expect(last?.get('q')).toBe('home')
    expect(last?.get('pending')).toBe('true')
  })

  it('offers to clear the filters when nothing matches, keeping the search', async () => {
    serve()
    renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })
    await userEvent.click(within(bar).getByRole('button', { name: 'Pendientes' }))
    await userEvent.type(await searchField(), 'expectd')

    await screen.findByRole('heading', { name: 'Nada coincide con «expectd»' })
    const notice =
      screen.getByRole('heading', { name: 'Nada coincide con «expectd»' }).parentElement ??
      document.body
    await userEvent.click(within(notice).getByRole('button', { name: 'Quitar filtros' }))

    expect(await screen.findByRole('link', expectedLink)).toBeInTheDocument()
    expect(await searchField()).toHaveValue('expectd')
    expect(within(bar).getByRole('button', { name: 'Pendientes' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('moves only through the results from the detail', async () => {
    serve()
    const { router } = renderRoutes(routes, '/')
    await userEvent.type(await searchField(), 'home')
    await waitFor(() => {
      expect(screen.queryByRole('link', expectedLink)).not.toBeInTheDocument()
    })

    await userEvent.click(screen.getByRole('link', { name: 'Ver el detalle: I went home.' }))
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Entrada siguiente (→)' })).toBeEnabled()
    })
    await userEvent.click(screen.getByRole('button', { name: 'Entrada siguiente (→)' }))

    expect(router.state.location.pathname).toBe(`/entradas/${homes[2]?.id ?? ''}`)
  })
})
