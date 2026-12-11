import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { classSessionHandlers } from '@/features/class-sessions'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import {
  DIFFERENT_LENGTH,
  metricsHandlers,
  NO_CLASSES,
  NO_COMPARISON,
  NOTHING_RECORDED,
} from '../testing/metricsHandlers'
import { MetricsPage } from './MetricsPage'

let requests: Record<string, string>[]

const record = (query: URLSearchParams) => {
  requests.push(Object.fromEntries(query))
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-10T10:00:00Z') })
  requests = []
  server.use(
    classSessionHandlers.none(),
    metricsHandlers.summary({}, record),
    metricsHandlers.noEvolution(),
    metricsHandlers.noErrorsByTag(),
  )
})

afterEach(() => {
  vi.useRealTimers()
})

function renderPage() {
  renderRoutes(
    [{ path: '/', element: <MetricsPage emptyAction={<button>Registrar un error</button>} /> }],
    '/',
  )
  return userEvent.setup()
}

const average = () => screen.findByRole('region', { name: 'Errores por clase' })
const total = (name: string) => screen.getByRole('group', { name })
const dates = (text: string) => screen.getByRole('button', { name: new RegExp(`^${text}`) })

async function openDates() {
  const user = renderPage()
  await average()
  await user.click(screen.getByRole('button', { name: /Cambiar$/ }))
  const dialog = screen.getByRole('dialog', { name: 'Elegir fechas' })
  const group = (name: string) => within(within(dialog).getByRole('group', { name }))
  return { user, dialog, group }
}

function write(input: HTMLElement, value: string) {
  fireEvent.change(input, { target: { value } })
}

const apply = () => screen.getByRole('button', { name: 'Ver métricas' })

describe('MetricsPage', () => {
  it('shows this month against the same days of the previous one', async () => {
    renderPage()

    const card = await average()
    expect(screen.getByRole('radio', { name: 'Mes' })).toBeChecked()
    expect(dates('1–10 dic frente a 1–10 nov')).toBeInTheDocument()
    expect(card).toHaveTextContent('3,5')
    expect(card).toHaveTextContent('↓A mejor')
    expect(card).toHaveTextContent('1,5 menos por clase que en 1–10 nov.')
    expect(card).toHaveTextContent('antes 5,0')
    expect(card).toHaveTextContent('ahora 3,5')
  })

  it('shows the ratio and the three totals against the comparison', async () => {
    renderPage()
    await average()

    const ratio = screen.getByRole('region', { name: 'Errores frente a mejoras' })
    expect(ratio).toHaveTextContent('2,3 errores por cada mejora · antes 6,7')
    expect(ratio).toHaveTextContent('14 errores6 mejoras')
    expect(total('Errores')).toHaveTextContent('14antes 20↓ 6 · mejor')
    expect(total('Mejoras')).toHaveTextContent('6antes 3↑ 3 · más')
    expect(total('Clases')).toHaveTextContent('4antes 4= igual')
  })

  it.each([
    ['Semana', '7–10 dic frente a 30 nov – 3 dic', '2026-12-07', '2026-11-30', '2026-12-03'],
    [
      '3 meses',
      '10 sep – 10 dic frente a 10 jun – 9 sep',
      '2026-09-10',
      '2026-06-10',
      '2026-09-09',
    ],
    [
      'Año',
      '1 ene – 10 dic frente a 1 ene – 10 dic 2025',
      '2026-01-01',
      '2025-01-01',
      '2025-12-10',
    ],
  ])('asks for the days of «%s»', async (name, line, from, compareFrom, compareTo) => {
    const user = renderPage()
    await average()

    await user.click(screen.getByRole('radio', { name }))

    expect(dates(line)).toBeInTheDocument()
    await waitFor(() => {
      expect(requests.at(-1)).toMatchObject({ from, to: '2026-12-10', compareFrom, compareTo })
    })
  })

  it('does not judge the errors of ranges that do not last the same', async () => {
    server.use(metricsHandlers.summary(DIFFERENT_LENGTH))

    renderPage()
    await average()

    expect(total('Errores')).toHaveTextContent('↓ 6 · menos')
  })

  it('shows no variation without data to compare with', async () => {
    server.use(metricsHandlers.summary(NO_COMPARISON))

    renderPage()
    const card = await average()

    expect(card).toHaveTextContent('Sin datos de 1–10 nov para comparar.')
    expect(card).not.toHaveTextContent(/antes|ahora|A mejor/)
    expect(screen.queryByText(/A mejor|· antes/)).not.toBeInTheDocument()
    for (const name of ['Errores', 'Mejoras', 'Clases']) {
      expect(total(name)).toHaveTextContent('sin comparar')
      expect(total(name)).not.toHaveTextContent('·')
    }
  })

  it('says there are no classes instead of the average', async () => {
    server.use(metricsHandlers.summary(NO_CLASSES))

    renderPage()
    const card = await average()

    expect(card).toHaveTextContent('Sin clases')
    expect(card).toHaveTextContent('Aún no has terminado ninguna clase en este periodo.')
    expect(card).not.toHaveTextContent(/A mejor|ahora/)
  })

  it('shows a skeleton while it loads', () => {
    server.use(http.get('/api/metrics/summary', () => delay('infinite')))

    renderPage()

    expect(screen.getByRole('status', { name: 'Cargando métricas' })).toBeInTheDocument()
  })

  it('offers to record an error when the period has nothing', async () => {
    server.use(metricsHandlers.summary(NOTHING_RECORDED))

    renderPage()

    expect(await screen.findByText('Nada apuntado en este periodo')).toBeInTheDocument()
    expect(
      screen.getByText('Prueba con otro periodo, o apunta tu próximo error en clase.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Registrar un error' })).toBeInTheDocument()
  })

  it('says the metrics could not be loaded and asks again', async () => {
    server.use(metricsHandlers.serverError())
    const user = renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se han podido cargar las métricas.',
    )
    server.use(metricsHandlers.summary())

    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await average()).toHaveTextContent('3,5')
  })

  it('has the title, the periods and the button to choose dates on desktop', async () => {
    setViewport('desktop')
    const user = renderPage()
    await average()

    expect(screen.getByRole('heading', { level: 1, name: 'Métricas' })).toBeInTheDocument()
    expect(screen.getByText('1–10 dic').closest('p')).toHaveTextContent(
      '1–10 dic frente a 1–10 nov',
    )
    expect(screen.queryByRole('button', { name: /Cambiar/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Elegir fechas' }))

    const dialog = screen.getByRole('dialog', { name: 'Elegir fechas' })
    expect(within(dialog).getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
  })
})

describe('choosing the dates', () => {
  it('opens with the period on screen and the automatic comparison', async () => {
    const { dialog, group } = await openDates()

    expect(group('Periodo').getByLabelText('Desde')).toHaveValue('2026-12-01')
    expect(group('Periodo').getByLabelText('Hasta')).toHaveValue('2026-12-10')
    expect(group('Comparar con').getByLabelText('Desde')).toHaveValue('2026-11-21')
    expect(group('Comparar con').getByLabelText('Hasta')).toHaveValue('2026-11-30')
    expect(dialog).toHaveTextContent('Automática: los 10 días anteriores (21 nov – 30 nov).')
    for (const input of within(dialog).getAllByLabelText(/Desde|Hasta/)) {
      expect(input).toHaveAttribute('max', '2026-12-10')
    }
  })

  it('moves the automatic comparison with the period', async () => {
    const { dialog, group } = await openDates()

    write(group('Periodo').getByLabelText('Desde'), '2026-12-10')

    expect(dialog).toHaveTextContent('Automática: el día anterior (9 dic).')
  })

  it('writes the year of an automatic comparison from another one', async () => {
    const { dialog, group } = await openDates()

    write(group('Periodo').getByLabelText('Desde'), '2025-12-11')

    expect(dialog).toHaveTextContent(
      'Automática: los 365 días anteriores (11 dic 2024 – 10 dic 2025).',
    )
  })

  it('does not apply a day after today, and keeps what is being typed', async () => {
    const { group } = await openDates()
    const to = group('Periodo').getByLabelText('Hasta')

    write(to, '2026-12-25')

    expect(to).toHaveValue('2026-12-25')
    expect(to).toHaveAttribute('aria-invalid', 'true')
    expect(apply()).toBeDisabled()

    write(to, '2026-11-25')

    expect(to).not.toHaveAttribute('aria-invalid')
  })

  it('waits for the whole year to be typed', async () => {
    const { dialog, group } = await openDates()

    write(group('Periodo').getByLabelText('Desde'), '0002-12-01')

    expect(dialog).toHaveTextContent('Se rellena cuando el periodo es correcto.')
    expect(apply()).toBeDisabled()
  })

  it('warns about a chosen comparison that lasts differently, and goes back', async () => {
    const { user, dialog, group } = await openDates()

    write(group('Comparar con').getByLabelText('Desde'), '2026-11-01')

    expect(dialog).toHaveTextContent('Fechas elegidas por ti.')
    const lengths = within(dialog).getByRole('region', { name: 'Duración de los dos tramos' })
    expect(lengths).toHaveTextContent('Periodo10 días')
    expect(lengths).toHaveTextContent('Comparación30 días')
    expect(within(dialog).getByRole('status')).toHaveTextContent(
      'Los tramos no duran lo mismo. Verás la media y la proporción comparadas, pero no si el ' +
        'total de errores va a mejor o a peor.',
    )

    await user.click(within(dialog).getByRole('button', { name: 'Usar la automática' }))

    expect(group('Comparar con').getByLabelText('Desde')).toHaveValue('2026-11-21')
    expect(within(dialog).queryByRole('status')).not.toBeInTheDocument()
  })

  it.each(['Periodo', 'Comparar con'])('does not accept «%s» the wrong way round', async (name) => {
    const { dialog, group } = await openDates()

    write(group(name).getByLabelText('Hasta'), '2026-11-01')

    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      '«Desde» tiene que ser anterior a «Hasta».',
    )
    expect(group(name).getByLabelText('Desde')).toHaveAttribute('aria-invalid', 'true')
    expect(apply()).toBeDisabled()
  })

  it('applies a range of the user, with no preset marked', async () => {
    const { user, group } = await openDates()
    write(group('Periodo').getByLabelText('Desde'), '2026-10-01')
    write(group('Periodo').getByLabelText('Hasta'), '2026-10-31')

    await user.click(apply())

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument()
    expect(dates('1–31 oct frente a 31 ago – 30 sep')).toBeInTheDocument()
    await waitFor(() => {
      expect(requests.at(-1)).toMatchObject({
        from: '2026-10-01',
        to: '2026-10-31',
        compareFrom: '2026-08-31',
        compareTo: '2026-09-30',
      })
    })

    await user.click(screen.getByRole('radio', { name: 'Mes' }))

    expect(dates('1–10 dic frente a 1–10 nov')).toBeInTheDocument()
  })

  it('keeps the chosen comparison the next time it opens', async () => {
    const { user, group } = await openDates()
    write(group('Comparar con').getByLabelText('Desde'), '2026-11-01')
    await user.click(apply())

    await user.click(screen.getByRole('button', { name: /Cambiar$/ }))

    const dialog = screen.getByRole('dialog', { name: 'Elegir fechas' })
    expect(dialog).toHaveTextContent('Fechas elegidas por ti.')
  })

  it('changes nothing when it is closed without applying', async () => {
    const { user, group } = await openDates()
    write(group('Periodo').getByLabelText('Desde'), '2026-10-01')

    await user.click(screen.getByRole('button', { name: 'Cerrar sin cambiar' }))

    expect(dates('1–10 dic frente a 1–10 nov')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Mes' })).toBeChecked()
    expect(requests).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: /Cambiar$/ }))

    expect(group('Periodo').getByLabelText('Desde')).toHaveValue('2026-12-01')
  })
})
