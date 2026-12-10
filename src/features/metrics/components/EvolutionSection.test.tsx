import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { setViewport } from '@/shared/test/matchMedia'
import type { MetricsEvolution } from '../api/metricsApi'
import type { useMetricsEvolution } from '../hooks/useMetricsEvolution'
import { monthlyEvolution, shortEvolution, weeklyEvolution } from '../testing/metricsHandlers'
import { EvolutionSection } from './EvolutionSection'

type Query = ReturnType<typeof useMetricsEvolution>

const refetch = vi.fn()
const open = vi.fn()

function queryOf(state: Partial<Pick<Query, 'data' | 'isError' | 'isPlaceholderData'>>) {
  return {
    data: undefined,
    isError: false,
    isPlaceholderData: false,
    ...state,
    refetch,
  } as unknown as Query
}

const section = (query: Query, selectionLabel = 'Este mes') => (
  <EvolutionSection
    query={query}
    today="2026-12-10"
    selectionLabel={selectionLabel}
    onOpenEntries={open}
  />
)

function show(data: MetricsEvolution) {
  const view = render(section(queryOf({ data })))
  return { ...view, user: userEvent.setup() }
}

const period = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}:`) })
const chart = () => screen.getByRole('img')
const marks = (mark: string) => chart().querySelectorAll(`[data-mark="${mark}"]`)

describe('EvolutionSection', () => {
  it('holds the shape of the card while it loads', () => {
    render(section(queryOf({})))

    expect(screen.getByRole('region', { name: 'Evolución' })).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Cargando tu evolución' })).toBeInTheDocument()
  })

  it('offers to retry when it cannot load', async () => {
    render(section(queryOf({ isError: true })))

    expect(screen.getByRole('alert')).toHaveTextContent('No se ha podido cargar tu evolución.')
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(refetch).toHaveBeenCalledOnce()
  })

  it('is not there without activity', () => {
    const { container } = render(section(queryOf({ data: monthlyEvolution({ periods: [] }) })))

    expect(container).toBeEmptyDOMElement()
  })

  it('draws the average with its gaps, blocks, open point and selection', () => {
    show(weeklyEvolution())

    expect(screen.getByText('Por semanas · las últimas 12')).toBeInTheDocument()
    expect(chart()).toHaveAccessibleName(/^Media de errores por clase .* no hubo clases\.$/)
    expect(marks('gap')).toHaveLength(1)
    expect(marks('block')).toHaveLength(2)
    expect(marks('point')).toHaveLength(10)
    expect(marks('open-point')).toHaveLength(1)
    expect(screen.getByText('Media de 4 semanas')).toBeInTheDocument()
    expect(screen.getByText('Sin clases')).toBeInTheDocument()
    expect(screen.getByText('En curso')).toBeInTheDocument()
  })

  it('draws bars, striped for the period in progress', async () => {
    const { user } = show(weeklyEvolution())

    await user.click(screen.getByRole('tab', { name: 'Errores y mejoras' }))

    expect(chart()).toHaveAccessibleName(/^Errores y mejoras por semana/)
    expect(marks('errors')).toHaveLength(10)
    expect(marks('improvements')).toHaveLength(10)
    expect(marks('striped-errors')).toHaveLength(1)
    expect(marks('striped-improvements')).toHaveLength(1)
    expect(marks('gap')).toHaveLength(1)
    expect(screen.getByRole('tabpanel')).toHaveTextContent('ErroresMejorasEn cursoSin clases')
  })

  it('sums up the trend until a period is tapped, and again once closed', async () => {
    const { user } = show(weeklyEvolution())
    const section = screen.getByRole('region', { name: 'Evolución' })
    const trend =
      'Tendencia de 4 semanas: 4,2 errores por clase, 0,8 menos que las 4 anteriores (5,0).'
    expect(section).toHaveTextContent('↓A mejor')
    expect(section).toHaveTextContent(trend)

    await user.click(period('Semana del 16 nov'))

    const figures = screen.getByRole('region', { name: 'Semana del 16 nov' })
    expect(period('Semana del 16 nov')).toHaveAttribute('aria-pressed', 'true')
    expect(figures).toHaveTextContent('16–22 nov · 2 clases')
    expect(figures).toHaveTextContent('Por clase4,0')
    expect(figures).toHaveTextContent('Errores8')
    expect(figures).toHaveTextContent('Mejoras3')
    expect(figures).toHaveTextContent('1,0 menos por clase que la semana anterior (5,0).')
    expect(section).not.toHaveTextContent(trend)

    await user.click(within(figures).getByRole('button', { name: 'Ver los 11 registros' }))
    expect(open).toHaveBeenCalledWith({ from: '2026-11-16', to: '2026-11-22' })

    await user.click(within(figures).getByRole('button', { name: 'Cerrar las cifras' }))
    expect(section).toHaveTextContent(trend)

    await user.click(period('Semana del 16 nov'))
    await user.click(period('Semana del 16 nov'))
    expect(period('Semana del 16 nov')).toHaveAttribute('aria-pressed', 'false')
    expect(section).toHaveTextContent(trend)
  })

  it('marks the week in progress and a week without anything', async () => {
    const { user } = show(weeklyEvolution())

    await user.click(period('Esta semana'))
    const current = screen.getByRole('region', { name: 'Esta semana' })
    expect(current).toHaveTextContent('En curso7–10 dic · 1 clase terminada')

    await user.click(period('Semana del 12 oct'))
    const empty = screen.getByRole('region', { name: 'Semana del 12 oct' })
    expect(empty).toHaveTextContent('Esa semana no hubo clases ni apuntaste nada.')
    expect(empty).not.toHaveTextContent('Por clase')
    expect(within(empty).getAllByRole('button')).toHaveLength(1)
  })

  it('speaks of the month without anything', async () => {
    const { user } = show(monthlyEvolution())

    await user.click(period('Agosto'))

    expect(screen.getByRole('region', { name: 'Agosto' })).toHaveTextContent(
      'Este mes no hubo clases ni apuntaste nada.',
    )
  })

  it('is picked with the keyboard', async () => {
    const { user } = show(weeklyEvolution())

    period('Semana del 9 nov').focus()
    await user.keyboard('{Enter}')

    expect(screen.getByRole('region', { name: 'Semana del 9 nov' })).toBeInTheDocument()
  })

  it('follows the finger when it drags, but not when the page scrolls', () => {
    show(weeklyEvolution())
    const columns = screen.getByRole('group', { name: 'Toca un periodo para ver sus cifras' })
    const finger = (clientX: number, clientY = 0) => ({ clientX, clientY, pointerId: 1 })

    fireEvent.pointerDown(columns, finger(10))
    fireEvent.pointerMove(columns, finger(12, 80))
    expect(screen.queryByRole('region', { name: /^Semana/ })).not.toBeInTheDocument()

    fireEvent.pointerMove(columns, finger(40))
    expect(screen.getByRole('region', { name: 'Semana del 28 sep' })).toBeInTheDocument()

    fireEvent.pointerMove(columns, finger(200))
    expect(screen.getByRole('region', { name: 'Semana del 16 nov' })).toBeInTheDocument()

    fireEvent.pointerUp(columns, finger(200))
    fireEvent.click(period('Semana del 16 nov'), { detail: 1 })
    expect(period('Semana del 16 nov')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.pointerMove(columns, finger(10))
    expect(period('Semana del 16 nov')).toHaveAttribute('aria-pressed', 'true')
  })

  it('forgets the picked period when the series changes from weeks to months', async () => {
    function Switching() {
      const [weekly, setWeekly] = useState(true)
      const data = weekly ? weeklyEvolution() : monthlyEvolution()
      return (
        <>
          <button
            onClick={() => {
              setWeekly(!weekly)
            }}
          >
            cambiar
          </button>
          {section(queryOf({ data }))}
        </>
      )
    }
    const user = userEvent.setup()
    render(<Switching />)
    await user.click(period('Semana del 16 nov'))

    await user.click(screen.getByRole('button', { name: 'cambiar' }))
    await user.click(screen.getByRole('button', { name: 'cambiar' }))

    expect(period('Semana del 16 nov')).toHaveAttribute('aria-pressed', 'false')
  })

  it('keeps the name of the band until the new series arrives', () => {
    const series = monthlyEvolution()
    const data = {
      ...series,
      periods: series.periods.map((each) => ({ ...each, inSelection: each.inProgress })),
    }
    const { rerender } = render(section(queryOf({ data }), 'Este mes'))

    rerender(section(queryOf({ data, isPlaceholderData: true }), 'Este año'))
    expect(within(chart()).getByText('Este mes')).toBeInTheDocument()

    rerender(section(queryOf({ data }), 'Este año'))
    expect(within(chart()).getByText('Este año')).toBeInTheDocument()
  })

  it('says why there is no trend yet', () => {
    show(shortEvolution())

    expect(screen.getByText('Aún faltan clases para ver tu evolución')).toBeInTheDocument()
    expect(
      screen.getByText(
        'La tendencia compara tus últimos 3 meses con los 3 anteriores, y empezaste en noviembre.',
      ),
    ).toBeInTheDocument()
    expect(marks('block')).toHaveLength(0)
    expect(screen.queryByText('Media de 3 meses')).not.toBeInTheDocument()
  })

  it('puts the trend in a column with a hint on desktop', () => {
    setViewport('desktop')
    show(weeklyEvolution())

    expect(screen.getByText('Tendencia de 4 semanas')).toBeInTheDocument()
    expect(screen.getByText('0,8 menos que las 4 anteriores (5,0).')).toBeInTheDocument()
    expect(
      screen.getByText('Haz clic en una semana de la gráfica para ver sus cifras.'),
    ).toBeInTheDocument()
  })
})
