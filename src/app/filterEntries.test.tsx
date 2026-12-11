import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { entriesHandlers, entry, entryDetail, type Entry } from '@/features/entries'
import { tagNamed, tagsHandlers } from '@/features/tags'
import { setReducedMotion, setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

const grammar = tagNamed('Gramática')
const tenses = tagNamed('Tiempos verbales')
const now = Date.now()
const hoursAgo = (hours: number) => new Date(now - hours * 3_600_000).toISOString()
const longAgo = new Date(new Date().getFullYear() - 2, 0, 15, 12).toISOString()

const thisMonth = [
  entry({
    originalText: 'She go home.',
    correctedText: 'She goes home.',
    tags: [grammar],
    occurredAt: hoursAgo(1),
  }),
  entry({
    originalText: 'I am agree.',
    type: 'IMPROVEMENT',
    tags: [tenses],
    occurredAt: hoursAgo(2),
  }),
  entry({
    originalText: 'He have a car.',
    correctedText: 'He has a car.',
    tags: [grammar],
    occurredAt: hoursAgo(3),
  }),
]
const old = entry({ originalText: 'Old one.', tags: [grammar], occurredAt: longAgo })
const ALL = [...thisMonth, old]

function serve(entries: readonly Entry[] = ALL, onList?: (query: URLSearchParams) => void) {
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    classSessionHandlers.listEmpty(),
    tagsHandlers.list(),
    entriesHandlers.pendingCount(entries.filter(({ pending }) => pending).length),
    entriesHandlers.list(entries, onList),
    entriesHandlers.detail((id) => entryDetail(entries.find((item) => item.id === id))),
  )
}

const filtersButton = (name: string | RegExp = /^Filtros/) => screen.findByRole('button', { name })

async function openPanel() {
  await userEvent.click(await filtersButton())
  return screen.getByRole('dialog', { name: 'Filtros' })
}

describe('Filters on mobile', () => {
  beforeEach(() => {
    setViewport('mobile')
  })

  it('shows the button between Buscar and Más opciones', async () => {
    serve()
    renderRoutes(routes, '/')

    const button = await filtersButton('Filtros')
    const actions = button.parentElement
    const names = Array.from(actions?.querySelectorAll('button') ?? []).map((item) =>
      item.getAttribute('aria-label'),
    )
    expect(names.slice(0, 3)).toEqual(['Buscar', 'Filtros', 'Más opciones'])
  })

  it('opens the panel with its sections in order', async () => {
    serve()
    renderRoutes(routes, '/')
    const panel = await openPanel()

    const titles = within(panel)
      .getAllByText(/^(Periodo|Tipo|Etiquetas|Clase|Pendientes)$/)
      .map((title) => title.textContent)
    expect(titles).toEqual(['Periodo', 'Tipo', 'Etiquetas', 'Clase', 'Pendientes'])
    expect(within(panel).getByRole('radio', { name: 'Todos' })).toBeChecked()
    expect(within(panel).getByRole('button', { name: 'Cerrar sin aplicar' })).toBeInTheDocument()
    expect(within(panel).getByRole('combobox', { name: 'Clase: Todas las clases' })).toBeVisible()
    expect(within(panel).getByText('Con cualquiera de ellas')).toBeInTheDocument()
    expect(within(panel).queryByRole('button', { name: 'Quitar filtros' })).not.toBeInTheDocument()
    expect(within(panel).getByRole('switch', { name: 'Pendientes' })).toHaveAttribute(
      'aria-checked',
      'false',
    )
    expect(await within(panel).findByRole('button', { name: 'Ver 4 entradas' })).toBeVisible()
  })

  it('applies from the footer: list, badge and active chips', async () => {
    const queries: URLSearchParams[] = []
    serve(ALL, (query) => queries.push(query))
    renderRoutes(routes, '/')
    const panel = await openPanel()

    await userEvent.click(within(panel).getByRole('radio', { name: 'Este mes' }))
    await userEvent.click(await within(panel).findByRole('button', { name: 'Gramática' }))
    const apply = await within(panel).findByRole('button', { name: 'Ver 2 entradas' })

    await userEvent.click(apply)

    expect(screen.queryByRole('dialog', { name: 'Filtros' })).not.toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByText('Old one.')).not.toBeInTheDocument()
    })
    expect(screen.getByText('She go home.')).toBeInTheDocument()
    expect(screen.queryByText('I am agree.')).not.toBeInTheDocument()
    expect(await filtersButton('Filtros, 2 activos')).toHaveTextContent('2')
    const chips = screen.getByRole('group', { name: 'Filtros activos' })
    expect(
      within(chips)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toHaveLength(2)
    expect(chips).toHaveTextContent('Este mes')
    expect(chips).toHaveTextContent('Gramática')
    expect(screen.getByText('2 entradas')).toBeInTheDocument()
    const last = queries.at(-1)
    expect(last?.get('occurredFrom')).toMatch(/-01$/)
    expect(last?.get('timeZone')).toBeTruthy()
    expect(last?.getAll('tagId')).toEqual([grammar.id])
  })

  it('removes one filter from its chip and all of them at once', async () => {
    serve()
    renderRoutes(routes, '/')
    const panel = await openPanel()
    await userEvent.click(within(panel).getByRole('radio', { name: 'Este mes' }))
    await userEvent.click(await within(panel).findByRole('button', { name: 'Gramática' }))
    await userEvent.click(await within(panel).findByRole('button', { name: /^Ver/ }))

    await userEvent.click(await screen.findByRole('button', { name: 'Quitar filtro Gramática' }))

    expect(await filtersButton('Filtros, 1 activo')).toBeInTheDocument()
    expect(await screen.findByText('3 entradas')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Quitar filtros' }))

    expect(await filtersButton('Filtros')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Filtros activos' })).not.toBeInTheDocument()
  })

  it('closes without applying and reopens with the applied filters', async () => {
    serve()
    renderRoutes(routes, '/')
    let panel = await openPanel()
    await userEvent.click(within(panel).getByRole('radio', { name: 'Error' }))
    await userEvent.click(within(panel).getByRole('button', { name: 'Cerrar sin aplicar' }))

    expect(await filtersButton('Filtros')).toBeInTheDocument()
    panel = await openPanel()
    expect(within(panel).getByRole('radio', { name: 'Todos' })).toBeChecked()
  })

  it('unchecks the checked period and limits Hasta to Desde', async () => {
    serve()
    renderRoutes(routes, '/')
    const panel = await openPanel()
    const week = within(panel).getByRole('radio', { name: 'Esta semana' })

    await userEvent.click(week)
    expect(week).toBeChecked()
    await userEvent.click(week)
    expect(week).not.toBeChecked()

    await userEvent.click(within(panel).getByRole('radio', { name: 'Personalizado' }))
    const from = within(panel).getByLabelText('Desde')
    await userEvent.type(from, '2026-10-15')

    expect(within(panel).getByLabelText('Hasta')).toHaveAttribute('min', '2026-10-15')
  })

  it('offers Quitar filtros only with something marked in the panel', async () => {
    serve()
    renderRoutes(routes, '/')
    const panel = await openPanel()
    expect(within(panel).queryByRole('button', { name: 'Quitar filtros' })).not.toBeInTheDocument()

    await userEvent.click(within(panel).getByRole('radio', { name: 'Este mes' }))

    expect(within(panel).getByRole('button', { name: 'Quitar filtros' })).toBeVisible()
  })

  it('says Ninguna entrada and clears the panel without applying', async () => {
    serve()
    renderRoutes(routes, '/')
    const panel = await openPanel()
    await userEvent.click(within(panel).getByRole('radio', { name: 'Mejora' }))
    await userEvent.click(await within(panel).findByRole('button', { name: 'Gramática' }))

    expect(await within(panel).findByRole('button', { name: 'Ninguna entrada' })).toBeVisible()

    await userEvent.click(within(panel).getByRole('button', { name: 'Quitar filtros' }))
    expect(within(panel).getByRole('radio', { name: 'Todos' })).toBeChecked()
    expect(await within(panel).findByRole('button', { name: 'Ver 4 entradas' })).toBeVisible()
  })
})

const untagged = entry({ originalText: 'Loose one.', tags: [], occurredAt: hoursAgo(4) })

describe('«Sin etiqueta» on mobile', () => {
  beforeEach(() => {
    setViewport('mobile')
  })

  it('filters the untagged entries, keeps its chip and unchecks on Limpiar', async () => {
    const queries: URLSearchParams[] = []
    serve([...ALL, untagged], (query) => queries.push(query))
    renderRoutes(routes, '/')
    const panel = await openPanel()

    await userEvent.click(await within(panel).findByRole('button', { name: 'Sin etiqueta' }))
    await userEvent.click(await within(panel).findByRole('button', { name: 'Ver 1 entrada' }))

    await waitFor(() => {
      expect(screen.queryByText('She go home.')).not.toBeInTheDocument()
    })
    expect(screen.getByText('Loose one.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Quitar filtro Sin etiqueta' })).toBeInTheDocument()
    expect(queries.at(-1)?.get('untagged')).toBe('true')
    expect(queries.at(-1)?.getAll('tagId')).toEqual([])
  })
})

describe('Filters on desktop', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('shows the five chips, then Recargar, and applies each menu at once', async () => {
    serve()
    renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })

    expect(
      within(bar)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label') ?? button.textContent),
    ).toEqual(['Periodo', 'Tipo', 'Etiquetas', 'Clase', 'Pendientes', 'Recargar'])

    await userEvent.click(within(bar).getByRole('button', { name: 'Etiquetas' }))
    const menu = screen.getByRole('dialog', { name: 'Etiquetas' })
    await userEvent.click(await within(menu).findByRole('checkbox', { name: 'Gramática' }))
    await userEvent.click(within(menu).getByRole('checkbox', { name: 'Tiempos verbales' }))

    expect(screen.getByRole('dialog', { name: 'Etiquetas' })).toBeInTheDocument()
    expect(within(bar).getByRole('button', { name: 'Etiquetas · 2' })).toBeInTheDocument()
    expect(await within(bar).findByText('4 entradas')).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Etiquetas' })).not.toBeInTheDocument()
    expect(within(bar).getByRole('button', { name: 'Etiquetas · 2' })).toHaveFocus()

    await userEvent.click(within(bar).getByRole('button', { name: 'Tipo' }))
    await userEvent.click(
      within(screen.getByRole('dialog', { name: 'Tipo' })).getByRole('menuitemradio', {
        name: 'Mejora',
      }),
    )
    expect(screen.queryByRole('dialog', { name: 'Tipo' })).not.toBeInTheDocument()
    expect(await within(bar).findByText('1 entrada')).toBeInTheDocument()

    await userEvent.click(within(bar).getByRole('button', { name: 'Pendientes' }))
    expect(within(bar).getByRole('button', { name: 'Pendientes' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('names a custom period by its days', async () => {
    serve()
    renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })

    await userEvent.click(within(bar).getByRole('button', { name: 'Periodo' }))
    const menu = screen.getByRole('dialog', { name: 'Periodo' })
    await userEvent.click(within(menu).getByRole('menuitemradio', { name: 'Personalizado' }))
    await userEvent.type(within(menu).getByLabelText('Desde'), '2026-10-01')
    await userEvent.type(within(menu).getByLabelText('Hasta'), '2026-10-31')

    expect(screen.getByRole('dialog', { name: 'Periodo' })).toBeInTheDocument()
    expect(
      within(bar).getByRole('button', { name: 'Periodo · 1 oct – 31 oct' }),
    ).toBeInTheDocument()
  })

  it('closes a single choice menu on choosing and names the chip with its value', async () => {
    serve()
    renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })

    await userEvent.click(within(bar).getByRole('button', { name: 'Tipo' }))
    const error = within(screen.getByRole('dialog', { name: 'Tipo' })).getByRole('menuitemradio', {
      name: 'Error',
    })
    await userEvent.click(error)

    expect(screen.queryByRole('dialog', { name: 'Tipo' })).not.toBeInTheDocument()
    const chip = within(bar).getByRole('button', { name: 'Tipo · Error' })
    expect(chip).toHaveFocus()

    await userEvent.click(chip)
    expect(
      within(screen.getByRole('dialog', { name: 'Tipo' })).getByRole('menuitemradio', {
        name: 'Error',
      }),
    ).toHaveAttribute('aria-checked', 'true')
  })

  it('names one tag, keeps the menu open while checking and clears them all', async () => {
    serve()
    renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })
    await userEvent.click(within(bar).getByRole('button', { name: 'Etiquetas' }))
    const menu = screen.getByRole('dialog', { name: 'Etiquetas' })

    const grammarBox = await within(menu).findByRole('checkbox', { name: 'Gramática' })
    await userEvent.click(grammarBox)
    expect(within(bar).getByRole('button', { name: 'Etiquetas · Gramática' })).toBeInTheDocument()

    await userEvent.tab()
    expect(within(menu).getByRole('checkbox', { name: 'Orden de palabras' })).toHaveFocus()
    await userEvent.keyboard(' ')
    expect(menu).toBeInTheDocument()
    expect(within(bar).getByRole('button', { name: 'Etiquetas · 2' })).toBeInTheDocument()
    expect(within(menu).getByText('Con cualquiera de ellas')).toBeInTheDocument()

    await userEvent.click(within(menu).getByRole('button', { name: 'Limpiar' }))

    expect(within(menu).getByRole('checkbox', { name: 'Gramática' })).not.toBeChecked()
    expect(within(menu).getByRole('checkbox', { name: 'Orden de palabras' })).not.toBeChecked()
    expect(within(bar).getByRole('button', { name: 'Etiquetas' })).toBeInTheDocument()
  })

  it('adds «Sin etiqueta» to the chosen tags and Limpiar unchecks it', async () => {
    const queries: URLSearchParams[] = []
    serve([...ALL, untagged], (query) => queries.push(query))
    renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })
    await userEvent.click(within(bar).getByRole('button', { name: 'Etiquetas' }))
    const menu = screen.getByRole('dialog', { name: 'Etiquetas' })

    await userEvent.click(await within(menu).findByRole('checkbox', { name: 'Gramática' }))
    await userEvent.click(within(menu).getByRole('checkbox', { name: 'Sin etiqueta' }))

    expect(within(bar).getByRole('button', { name: 'Etiquetas · 2' })).toBeInTheDocument()
    await waitFor(() => {
      expect(queries.at(-1)?.get('untagged')).toBe('true')
    })
    expect(queries.at(-1)?.getAll('tagId')).toEqual([grammar.id])
    expect(await screen.findByText('Loose one.')).toBeInTheDocument()
    expect(screen.getByText('She go home.')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByText('I am agree.')).not.toBeInTheDocument()
    })

    await userEvent.click(within(menu).getByRole('button', { name: 'Limpiar' }))

    expect(within(menu).getByRole('checkbox', { name: 'Sin etiqueta' })).not.toBeChecked()
  })

  it('names the chosen class on its chip', async () => {
    serve()
    renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })

    await userEvent.click(within(bar).getByRole('button', { name: 'Clase' }))
    await userEvent.click(
      await within(screen.getByRole('dialog', { name: 'Clase' })).findByRole('option', {
        name: 'Sin clase',
      }),
    )

    expect(screen.queryByRole('dialog', { name: 'Clase' })).not.toBeInTheDocument()
    expect(within(bar).getByRole('button', { name: 'Clase · Sin clase' })).toHaveFocus()
  })

  it('shows no matching entries and clears every filter', async () => {
    serve()
    renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })
    await userEvent.click(within(bar).getByRole('button', { name: 'Periodo' }))
    await userEvent.click(
      within(screen.getByRole('dialog', { name: 'Periodo' })).getByRole('menuitemradio', {
        name: 'Esta semana',
      }),
    )
    await userEvent.click(within(bar).getByRole('button', { name: 'Tipo' }))
    await userEvent.click(
      within(screen.getByRole('dialog', { name: 'Tipo' })).getByRole('menuitemradio', {
        name: 'Mejora',
      }),
    )
    await userEvent.click(within(bar).getByRole('button', { name: 'Etiquetas' }))
    await userEvent.click(
      await within(screen.getByRole('dialog', { name: 'Etiquetas' })).findByRole('checkbox', {
        name: 'Gramática',
      }),
    )

    expect(
      await screen.findByRole('heading', { name: 'Ninguna entrada con estos filtros' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Aún no hay entradas')).not.toBeInTheDocument()
    expect(within(bar).getByText('0 entradas')).toBeInTheDocument()

    const card = screen
      .getByRole('heading', { name: 'Ninguna entrada con estos filtros' })
      .closest('div') as HTMLElement
    await userEvent.click(within(card).getByRole('button', { name: 'Quitar filtros' }))

    expect(await screen.findByText('Old one.')).toBeInTheDocument()
  })
})

describe('Changing a filter without emptying the list', () => {
  const progressBar = () => screen.queryByRole('progressbar', { name: 'Filtrando entradas' })

  it('keeps the previous entries dimmed with «Filtrando…» on desktop until the new ones arrive', async () => {
    setViewport('desktop')
    serve()
    renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })
    const chooseType = async (name: string) => {
      await userEvent.click(within(bar).getByRole('button', { name: /^Tipo/ }))
      const menu = screen.getByRole('dialog', { name: 'Tipo' })
      await userEvent.click(within(menu).getByRole('menuitemradio', { name }))
    }
    await chooseType('Mejora')
    expect(await within(bar).findByText('1 entrada')).toBeInTheDocument()
    const { handler, release } = entriesHandlers.listHeld()
    server.use(handler)

    await chooseType('Error')

    expect(within(bar).getByRole('status')).toHaveTextContent('Filtrando…')
    expect(within(bar).queryByText('1 entrada')).not.toBeInTheDocument()
    expect(screen.getByText('I am agree.')).toBeInTheDocument()
    expect(progressBar()?.parentElement).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText('Cargando tus entradas…')).not.toBeInTheDocument()

    release()

    expect(await screen.findByText('She go home.')).toBeInTheDocument()
    expect(within(bar).getByRole('status')).toHaveTextContent('3 entradas')
    expect(screen.queryByText('I am agree.')).not.toBeInTheDocument()
    expect(progressBar()).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Entradas' }).parentElement).not.toHaveAttribute(
      'aria-busy',
    )
  })

  it('keeps the previous cards dimmed with «Filtrando…» on mobile until the new ones arrive', async () => {
    setViewport('mobile')
    serve()
    renderRoutes(routes, '/')
    const chooseType = async (name: string) => {
      const panel = await openPanel()
      await userEvent.click(within(panel).getByRole('radio', { name }))
      await userEvent.click(await within(panel).findByRole('button', { name: /^Ver/ }))
    }
    await chooseType('Mejora')
    expect(await screen.findByText('1 entrada')).toBeInTheDocument()
    const { handler, release } = entriesHandlers.listHeld()
    server.use(handler)

    await chooseType('Error')

    expect(await screen.findByText('Filtrando…')).toBeInTheDocument()
    expect(screen.queryByText('1 entrada')).not.toBeInTheDocument()
    expect(screen.getByText('I am agree.')).toBeInTheDocument()
    expect(progressBar()?.parentElement).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText('Cargando tus entradas…')).not.toBeInTheDocument()

    release()

    expect(await screen.findByText('She go home.')).toBeInTheDocument()
    expect(screen.getByText('3 entradas')).toBeInTheDocument()
    expect(progressBar()).not.toBeInTheDocument()
  })

  it('shows the error of Registros when the new filter fails', async () => {
    setViewport('desktop')
    serve()
    renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })
    await screen.findByText('Old one.')
    server.use(entriesHandlers.listUnavailable())

    await userEvent.click(within(bar).getByRole('button', { name: 'Pendientes' }))

    expect(await screen.findByText('No se han podido cargar tus entradas.')).toBeInTheDocument()
    expect(screen.queryByText('Old one.')).not.toBeInTheDocument()
    expect(progressBar()).not.toBeInTheDocument()
  })
})

describe('Rest of Registros with filters', () => {
  beforeEach(() => {
    setViewport('mobile')
  })

  async function applyType(name: string) {
    const panel = await openPanel()
    await userEvent.click(within(panel).getByRole('radio', { name }))
    await userEvent.click(await within(panel).findByRole('button', { name: /^Ver|Ninguna/ }))
  }

  it('keeps the filters when going to Clases and back, and forgets them on reload', async () => {
    serve()
    const { router } = renderRoutes(routes, '/')
    await applyType('Mejora')
    expect(await filtersButton('Filtros, 1 activo')).toBeInTheDocument()

    await act(() => router.navigate('/clases'))
    await act(() => router.navigate('/'))

    expect(await filtersButton('Filtros, 1 activo')).toBeInTheDocument()
    expect(await screen.findByText('I am agree.')).toBeInTheDocument()
    expect(screen.queryByText('She go home.')).not.toBeInTheDocument()
  })

  it('keeps the pending banner with filters and hides it without results', async () => {
    serve()
    renderRoutes(routes, '/')
    await applyType('Mejora')

    expect(await screen.findByRole('link', { name: /entradas por completar/ })).toBeInTheDocument()

    const panel = await openPanel()
    await userEvent.click(await within(panel).findByRole('button', { name: 'Gramática' }))
    await userEvent.click(await within(panel).findByRole('button', { name: 'Ninguna entrada' }))

    expect(
      await screen.findByRole('heading', { name: 'Ninguna entrada con estos filtros' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /entradas por completar/ })).not.toBeInTheDocument()
    expect(screen.getByText('0 entradas')).toBeInTheDocument()
  })

  it('retries a failed load with the same filters', async () => {
    serve()
    renderRoutes(routes, '/')
    await screen.findByText('Old one.')
    server.use(entriesHandlers.listUnavailable())
    await applyType('Mejora')

    expect(await screen.findByText('No se han podido cargar tus entradas.')).toBeInTheDocument()
    expect(await filtersButton('Filtros, 1 activo')).toBeInTheDocument()

    const queries: URLSearchParams[] = []
    serve(ALL, (query) => queries.push(query))
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('I am agree.')).toBeInTheDocument()
    expect(queries[0]?.get('type')).toBe('IMPROVEMENT')
  })

  it('moves to the next filtered entry from the detail', async () => {
    setViewport('desktop')
    serve()
    const { router } = renderRoutes(routes, '/')
    const bar = await screen.findByRole('group', { name: 'Filtros' })
    await userEvent.click(within(bar).getByRole('button', { name: 'Etiquetas' }))
    await userEvent.click(
      await within(screen.getByRole('dialog', { name: 'Etiquetas' })).findByRole('checkbox', {
        name: 'Gramática',
      }),
    )
    await waitFor(() => {
      expect(screen.queryByText('I am agree.')).not.toBeInTheDocument()
    })
    await userEvent.keyboard('{Escape}')

    await userEvent.click(screen.getByRole('link', { name: 'Ver el detalle: She goes home.' }))
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Entrada siguiente (→)' })).toBeEnabled()
    })
    await userEvent.click(screen.getByRole('button', { name: 'Entrada siguiente (→)' }))

    expect(router.state.location.pathname).toBe(`/entradas/${thisMonth[2]?.id ?? ''}`)
  })
})

describe('Filters with motion', () => {
  it('lets the panel slide out when it closes', async () => {
    serve()
    renderRoutes(routes, '/')
    const panel = await openPanel()

    // The app splash only lets go of the screen with reduced motion.
    act(() => {
      setReducedMotion(false)
    })
    await userEvent.click(within(panel).getByRole('button', { name: 'Cerrar sin aplicar' }))

    expect(panel).toHaveAttribute('data-closing')
    await waitFor(() => {
      expect(panel).not.toBeInTheDocument()
    })
  })
})
