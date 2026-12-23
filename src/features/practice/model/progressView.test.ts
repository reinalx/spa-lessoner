import { describe, expect, it } from 'vitest'
import { pastTest, practiceProgress } from '../testing/practiceProgressHandlers'
import {
  levelSteps,
  masteredDetail,
  pastTestDay,
  pastTestDetail,
  pastTestsSummary,
  resultsChartLabel,
} from './progressView'

const NOW = new Date('2026-12-16T12:00:00Z')

const levels = (...entries: number[]) =>
  entries.map((count, i) => ({ level: i + 1, entries: count }))

describe('levelSteps', () => {
  const progress = practiceProgress({ newEntries: 6, levels: levels(8, 11, 7, 5, 0) })

  it('sizes each bar against the fullest step, with a line for an empty one', () => {
    expect(levelSteps(progress, false).map((step) => step.height)).toEqual([35, 45, 60, 40, 31, 4])
    expect(levelSteps(progress, true).map((step) => step.height)).toEqual([42, 54, 72, 48, 36, 4])
  })

  it('shortens the names of the levels on mobile', () => {
    expect(levelSteps(progress, false).map((step) => step.name)).toEqual([
      'Nuevas',
      'N1',
      'N2',
      'N3',
      'N4',
      'N5',
    ])
    expect(levelSteps(progress, true)[5]?.name).toBe('Nivel 5')
  })

  it('draws only lines when there is nothing at any step', () => {
    const heights = levelSteps(practiceProgress(), false).map((step) => step.height)

    expect(new Set(heights)).toEqual(new Set([4]))
  })
})

describe('past tests texts', () => {
  it('counts them, naming the incomplete ones only when there are', () => {
    expect(pastTestsSummary(14, 2)).toBe('14 repasos · 2 incompletos')
    expect(pastTestsSummary(1, 1)).toBe('1 repaso · 1 incompleto')
    expect(pastTestsSummary(3, 0)).toBe('3 repasos')
  })

  it('writes the day, with the year only when it is not the current one', () => {
    expect(pastTestDay('2026-12-16T10:00:00Z', 'UTC', NOW)).toBe('Mié 16 dic')
    expect(pastTestDay('2025-12-16T10:00:00Z', 'UTC', NOW)).toBe('Mar 16 dic 2025')
  })

  it('writes what was answered of an incomplete one', () => {
    expect(pastTestDetail(pastTest())).toBe('20 preguntas · 6 min')
    expect(pastTestDetail(pastTest({ status: 'ABANDONED', answered: 7, elapsedMs: 120_000 }))).toBe(
      '7 de 20 preguntas · 2 min',
    )
    expect(pastTestDetail(pastTest({ questions: 1, answered: 1 }))).toBe('1 pregunta · 6 min')
  })

  it('reads every percentage in order', () => {
    const tests = [pastTest({ scorePercentage: 60 }), pastTest({ scorePercentage: 85 })]

    expect(resultsChartLabel(tests)).toBe(
      'Porcentaje de aciertos de tus últimos 2 repasos, del más antiguo al más reciente: 60, 85',
    )
  })
})

describe('masteredDetail', () => {
  const detail = (masteredAt: string, dueAt: string) =>
    masteredDetail({ masteredAt, dueAt }, 'UTC', NOW)

  it('says when it was mastered and when it comes back', () => {
    expect(detail('2026-12-16T10:00:00Z', '2027-02-14T00:00:00Z')).toBe(
      'Dominada el 16 dic · Vuelve el 14 feb',
    )
    expect(detail('2025-11-01T10:00:00Z', '2027-02-14T00:00:00Z')).toBe(
      'Dominada el 1 nov 2025 · Vuelve el 14 feb',
    )
  })

  it('says that it comes back today once it is due', () => {
    expect(detail('2026-10-16T10:00:00Z', '2026-12-15T00:00:00Z')).toBe(
      'Dominada el 16 oct · Vuelve hoy',
    )
  })
})
