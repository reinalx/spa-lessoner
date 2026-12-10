import { describe, expect, it } from 'vitest'
import {
  DIFFERENT_LENGTH,
  metricsSummary,
  NO_CLASSES,
  NO_COMPARISON,
  NOTHING_RECORDED,
} from '../testing/metricsHandlers'
import { summaryView } from './summaryView'

const view = (overrides: Parameters<typeof metricsSummary>[0] = {}) =>
  summaryView(metricsSummary(overrides), '1–10 nov')

const totalsText = (result: ReturnType<typeof view>) =>
  result.totals.map(({ value, previous, change }) =>
    [value, previous, change?.label].filter((part) => part !== undefined).join(' · '),
  )

describe('summaryView', () => {
  it('judges an average that went down', () => {
    expect(view().average).toEqual({
      value: '3,5',
      verdict: { tone: 'better', arrow: '↓', label: 'A mejor' },
      sentence: '1,5 menos por clase que en 1–10 nov.',
      bar: {
        previousLabel: '5,0',
        currentLabel: '3,5',
        previousPosition: expect.closeTo(86.96) as number,
        currentPosition: expect.closeTo(60.87) as number,
      },
    })
  })

  it('asks to review an average that went up', () => {
    const { average } = view({
      changes: {
        ...DIFFERENT_LENGTH.changes,
        errorsPerClass: { difference: 2, trend: 'WORSE' },
      },
    })

    expect(average.verdict).toEqual({ tone: 'worse', arrow: '↑', label: 'A repasar' })
    expect(average.sentence).toBe('2,0 más por clase que en 1–10 nov.')
  })

  it('says when the average is the same', () => {
    const { average } = view({
      changes: {
        ...DIFFERENT_LENGTH.changes,
        errorsPerClass: { difference: 0, trend: 'SAME' },
      },
    })

    expect(average.verdict).toEqual({ tone: 'neutral', arrow: '=', label: 'Igual' })
    expect(average.sentence).toBe('Igual que en 1–10 nov.')
  })

  it('has no average without finished classes', () => {
    expect(view(NO_CLASSES).average).toEqual({
      value: null,
      verdict: null,
      sentence: 'Aún no has terminado ninguna clase en este periodo.',
      bar: null,
    })
  })

  it('does not compare the average when the comparison has no classes', () => {
    const { average } = view({
      previous: {
        errors: 3,
        improvements: 0,
        classes: 0,
        errorsPerClass: null,
        errorsPerImprovement: null,
      },
      changes: { ...DIFFERENT_LENGTH.changes, errorsPerClass: null },
    })

    expect(average).toMatchObject({
      value: '3,5',
      verdict: null,
      sentence: 'Sin datos de 1–10 nov para comparar.',
      bar: null,
    })
  })

  it('compares the errors for each improvement', () => {
    expect(view().ratio).toEqual({
      value: '2,3',
      previous: '6,7',
      verdict: { tone: 'better', arrow: '↓', label: 'A mejor' },
      errorShare: 0.7,
      errorsLabel: '14 errores',
      improvementsLabel: '6 mejoras',
    })
  })

  it('has no ratio without improvements', () => {
    const { ratio } = view({
      current: {
        errors: 1,
        improvements: 0,
        classes: 1,
        errorsPerClass: 1,
        errorsPerImprovement: null,
      },
      changes: { ...DIFFERENT_LENGTH.changes, errorsPerImprovement: null },
    })

    expect(ratio).toMatchObject({
      value: '—',
      verdict: null,
      errorShare: 1,
      errorsLabel: '1 error',
      improvementsLabel: '0 mejoras',
    })
  })

  it('judges the errors and only counts the improvements and classes', () => {
    const result = view()

    expect(totalsText(result)).toEqual([
      '14 · antes 20 · ↓ 6 · mejor',
      '6 · antes 3 · ↑ 3 · más',
      '4 · antes 4 · = igual',
    ])
    expect(result.totals.map(({ change }) => change?.tone)).toEqual([
      'better',
      'neutral',
      'neutral',
    ])
  })

  it('asks to review more errors', () => {
    const { totals } = view({
      changes: { ...DIFFERENT_LENGTH.changes, errors: { difference: 6, trend: 'WORSE' } },
    })

    expect(totals[0]?.change).toEqual({ tone: 'worse', label: '↑ 6 · a repasar' })
  })

  it('does not judge the errors of ranges that do not last the same', () => {
    expect(view(DIFFERENT_LENGTH).totals[0]?.change).toEqual({
      tone: 'neutral',
      label: '↓ 6 · menos',
    })
  })

  it('compares nothing without data to compare with', () => {
    const result = view(NO_COMPARISON)

    expect(result.average).toMatchObject({
      verdict: null,
      sentence: 'Sin datos de 1–10 nov para comparar.',
      bar: null,
    })
    expect(result.ratio).toMatchObject({ previous: null, verdict: null })
    expect(totalsText(result)).toEqual([
      '14 · sin comparar',
      '6 · sin comparar',
      '4 · sin comparar',
    ])
  })

  it('is empty only without entries and finished classes', () => {
    expect(view(NOTHING_RECORDED).isEmpty).toBe(true)
    expect(view().isEmpty).toBe(false)
    expect(view(NO_CLASSES).isEmpty).toBe(false)
  })
})
