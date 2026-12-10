import { describe, expect, it } from 'vitest'
import type { MetricsEvolution } from '../api/metricsApi'
import {
  evolutionPeriods,
  monthlyEvolution,
  shortEvolution,
  weeklyEvolution,
} from '../testing/metricsHandlers'
import { evolutionView } from './evolutionView'

const view = (evolution: MetricsEvolution, today = '2026-12-10') =>
  evolutionView(evolution, { today, selectionLabel: 'Este mes' })

const named = (evolution: MetricsEvolution, name: string, today?: string) => {
  const found = view(evolution, today).periods.find((period) => period.name === name)
  if (!found) throw new Error(`no period named ${name}`)
  return found
}

const trendWith = (overrides: Partial<MetricsEvolution['trend']>) =>
  weeklyEvolution({ trend: { ...weeklyEvolution().trend, ...overrides } })

describe('the context line', () => {
  it('says how far back the series goes', () => {
    const weekly = weeklyEvolution()

    expect(view(weekly).subtitle).toBe('Por semanas · las últimas 12')
    expect(view({ ...weekly, periods: weekly.periods.slice(6) }).subtitle).toBe(
      'Por semanas · desde el 2 nov',
    )
    expect(view(monthlyEvolution()).subtitle).toBe('Por meses · desde abril')
    expect(view(monthlyEvolution(), '2027-01-05').subtitle).toBe('Por meses · desde abril de 2026')
  })
})

describe('the periods', () => {
  it('names weeks and months, with the year only when it is not this one', () => {
    const weeks = view(weeklyEvolution()).periods

    expect(weeks[0]).toMatchObject({ axisLabel: '21 sep', name: 'Semana del 21 sep' })
    expect(weeks.at(-1)).toMatchObject({ axisLabel: 'Esta', name: 'Esta semana' })
    expect(view(monthlyEvolution()).periods[5]).toMatchObject({
      axisLabel: 'sep',
      name: 'Septiembre',
    })
    expect(view(monthlyEvolution(), '2027-01-05').periods.at(-1)?.name).toBe('Diciembre de 2026')
  })

  it('cuts the period in progress at today', () => {
    const current = named(weeklyEvolution(), 'Esta semana')

    expect(current.detail).toBe('7–10 dic · 1 clase terminada')
    expect(current.records?.range).toEqual({ from: '2026-12-07', to: '2026-12-10' })
  })

  it('counts the classes, the average and the records of a past period', () => {
    expect(named(weeklyEvolution(), 'Semana del 16 nov')).toMatchObject({
      detail: '16–22 nov · 2 clases',
      average: '4,0',
      errors: 8,
      improvements: 3,
      accessibleLabel: 'Semana del 16 nov: 4,0 errores por clase',
      records: { label: 'Ver los 11 registros', range: { from: '2026-11-16', to: '2026-11-22' } },
    })
  })

  it('offers nothing to open without records, and the singular with one', () => {
    const periods = evolutionPeriods(
      [
        ['2026-11-23', '2026-11-29'],
        ['2026-11-30', '2026-12-06'],
      ],
      [
        [0, 0, 1],
        [1, 0, 0],
      ],
      4,
    )
    const [quiet, single] = view(weeklyEvolution({ periods })).periods

    expect(quiet).toMatchObject({ isGap: false, average: '0,0', records: null })
    expect(single).toMatchObject({ isGap: false, average: '—', comparison: null })
    expect(single?.accessibleLabel).toBe('Semana del 30 nov: sin clases')
    expect(single?.records?.label).toBe('Ver el registro')
    expect(single?.detail).toBe('30 nov – 6 dic · sin clases')
  })

  it('tells the empty periods apart from the ones with no errors', () => {
    expect(named(weeklyEvolution(), 'Semana del 12 oct')).toMatchObject({
      isGap: true,
      records: null,
      comparison: null,
    })
  })

  it('compares with the week before, an earlier week or a month', () => {
    expect(named(weeklyEvolution(), 'Semana del 16 nov').comparison).toEqual({
      verdict: { tone: 'better', arrow: '↓', label: 'A mejor' },
      sentence: '1,0 menos por clase que la semana anterior (5,0).',
    })
    expect(named(weeklyEvolution(), 'Semana del 19 oct').comparison?.sentence).toContain(
      'que la semana del 5 oct (6,0).',
    )
    expect(named(monthlyEvolution(), 'Noviembre').comparison?.sentence).toContain(
      'por clase que en octubre (5,0).',
    )
    expect(named(weeklyEvolution(), 'Semana del 9 nov').comparison?.sentence).toContain(
      'por clase que la semana anterior',
    )
  })

  it('does not judge a difference the server calls the same', () => {
    const periods = evolutionPeriods(
      [
        ['2026-11-23', '2026-11-29'],
        ['2026-11-30', '2026-12-06'],
      ],
      [
        [10, 0, 2],
        [10, 0, 2],
      ],
      4,
    )

    expect(view(weeklyEvolution({ periods })).periods[1]?.comparison).toEqual({
      verdict: { tone: 'neutral', arrow: '=', label: 'Igual' },
      sentence: 'Casi lo mismo por clase que la semana anterior (5,0).',
    })
  })
})

describe('the trend', () => {
  it('sums up the last weeks or months against the ones before', () => {
    expect(view(weeklyEvolution()).trend).toMatchObject({
      title: 'Tendencia de 4 semanas',
      average: '4,2',
      change: '0,8 menos que las 4 anteriores (5,0).',
      verdict: { label: 'A mejor', arrow: '↓' },
    })
    expect(view(monthlyEvolution()).trend).toMatchObject({
      title: 'Tendencia de 3 meses',
      average: '4,3',
      change: '1,5 menos que los 3 anteriores (5,8).',
    })
  })

  it('says it is going worse or about the same', () => {
    expect(view(trendWith({ trend: 'WORSE', difference: 0.8 })).trend).toMatchObject({
      change: '0,8 más que las 4 anteriores (5,0).',
      verdict: { label: 'A repasar', arrow: '↑' },
    })
    expect(view(trendWith({ trend: 'SAME', difference: -0.4 })).trend).toMatchObject({
      change: 'casi lo mismo que las 4 anteriores (5,0).',
      verdict: { label: 'Igual', arrow: '=' },
    })
  })

  it('explains that there is not enough history yet', () => {
    const weekly = weeklyEvolution({ trend: { ...weeklyEvolution().trend, trend: null } })

    expect(view(shortEvolution()).trend).toEqual({
      kind: 'missing',
      reason:
        'La tendencia compara tus últimos 3 meses con los 3 anteriores, y empezaste en noviembre.',
    })
    expect(view({ ...weekly, periods: weekly.periods.slice(6) }).trend).toMatchObject({
      reason:
        'La tendencia compara tus últimas 4 semanas con las 4 anteriores, y aún no tienes tantas.',
    })
  })

  it('names the block without finished classes', () => {
    const { recent, previous } = weeklyEvolution().trend
    const none = { trend: null, difference: null }
    const noneBefore = { ...previous, classes: 0, errorsPerClass: null }
    const noneRecently = { ...recent, classes: 0, errorsPerClass: null }

    expect(view(trendWith({ ...none, previous: noneBefore })).trend).toMatchObject({
      reason:
        'La tendencia compara tus últimas 4 semanas con las 4 anteriores, y en las 4 semanas anteriores no terminaste ninguna clase.',
    })
    expect(view(trendWith({ ...none, recent: noneRecently })).trend).toMatchObject({
      reason:
        'La tendencia compara tus últimas 4 semanas con las 4 anteriores, y en las últimas 4 semanas no has terminado ninguna clase.',
    })
  })
})

describe('the descriptions of the charts', () => {
  it('sums up the course and names the periods without classes', () => {
    expect(view(weeklyEvolution()).descriptions).toEqual({
      average:
        'Media de errores por clase en las últimas 12 semanas: baja de 6,5 a 4,0 y esta semana, en curso, va por 6,0. La semana del 12 de octubre no hubo clases.',
      bars: 'Errores y mejoras por semana en las últimas 12 semanas. La semana del 12 de octubre no hubo clases.',
    })
    expect(view(monthlyEvolution()).descriptions).toEqual({
      average:
        'Media de errores por clase desde abril: baja de 7,2 a 3,5. En agosto no hubo clases.',
      bars: 'Errores y mejoras por mes desde abril. En agosto no hubo clases.',
    })
  })

  it('reads both values of a series of two periods', () => {
    expect(view(shortEvolution()).descriptions).toEqual({
      average:
        'Media de errores por clase desde noviembre: 5,0 en noviembre y 3,5 en diciembre, en curso.',
      bars: 'Errores y mejoras desde noviembre.',
    })
  })
})
