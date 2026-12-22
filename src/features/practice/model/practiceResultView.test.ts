import { describe, expect, it } from 'vitest'
import { practiceResult } from '../testing/practiceResultHandlers'
import { confetti } from './confetti'
import {
  answerGroups,
  formatElapsed,
  responseText,
  resultDay,
  resultDetail,
  resultLegend,
  resultMessage,
  resultSegments,
} from './practiceResultView'

const ENCOURAGEMENT =
  'Los fallos son los que más te enseñan, y volverán pronto para que los practiques.'

describe('message', () => {
  it.each([
    [practiceResult({ right: 20, hinted: 0, failed: 0 }), '¡Perfecto!'],
    [practiceResult({ right: 19, hinted: 1, failed: 0 }), '¡Muy bien!'],
    [practiceResult({ right: 5, hinted: 0, failed: 0, status: 'ABANDONED' }), '¡Muy bien!'],
    [practiceResult({ scorePercentage: 80 }), '¡Muy bien!'],
    [practiceResult({ scorePercentage: 79 }), 'Vas por buen camino'],
    [practiceResult({ scorePercentage: 50 }), 'Vas por buen camino'],
    [practiceResult({ scorePercentage: 49 }), 'Venga, ánimo'],
  ])('goes with the score', (result, message) => {
    expect(resultMessage(result)).toBe(message)
  })
})

describe('detail', () => {
  const abandoned = (right: number, failed: number, questions = 20) =>
    practiceResult({ right, failed, hinted: 0, status: 'ABANDONED', questions })

  it.each([
    [practiceResult({ right: 20, hinted: 0, failed: 0 }), '20 de 20, y sin pedir ni una pista.'],
    [practiceResult({ right: 19, hinted: 0, failed: 0 }), '19 de 19, y sin pedir ni una pista.'],
    [practiceResult(), 'Has acertado 17 de 20.'],
    [practiceResult({ right: 19, hinted: 1, failed: 0 }), 'Has acertado 20 de 20.'],
    [practiceResult({ right: 8, hinted: 1, failed: 11 }), ENCOURAGEMENT],
    [
      abandoned(5, 2),
      'Has acertado 5 de las 7 que respondiste. Las 13 que faltan siguen para repasar.',
    ],
    [abandoned(1, 0, 2), 'Has acertado la única que respondiste. La que falta sigue para repasar.'],
    [abandoned(0, 1), `${ENCOURAGEMENT} Las 19 que faltan siguen para repasar.`],
  ])('explains the score', (result, detail) => {
    expect(resultDetail(result)).toBe(detail)
  })
})

describe('bar, groups and legend', () => {
  it('has a segment per question, with the unanswered at the end', () => {
    const result = practiceResult({
      right: 1,
      hinted: 0,
      failed: 1,
      status: 'ABANDONED',
      questions: 4,
    })

    expect(resultSegments(result)).toEqual(['WRONG', 'CORRECT', 'UNANSWERED', 'UNANSWERED'])
  })

  it('groups the failed first and leaves the empty groups out', () => {
    const result = practiceResult({ right: 1, hinted: 0, failed: 1 })
    result.answers.reverse()

    expect(answerGroups(result).map((group) => group.name)).toEqual(['Falladas', 'Acertadas'])
  })

  it('does not mention what there was none of', () => {
    const legend = resultLegend(practiceResult({ right: 2, hinted: 0, failed: 1 }))

    expect(legend.map((entry) => entry.text)).toEqual(['2 bien', '1 fallo'])
  })
})

describe('time, response and day', () => {
  it.each([
    [40_000, '40 s'],
    [360_000, '6 min'],
    [3_900_000, '1 h 5 min'],
    [3_600_000, '1 h'],
  ])('formats %i ms', (milliseconds, text) => {
    expect(formatElapsed(milliseconds)).toBe(text)
  })

  it('writes an empty gap as nothing and separates two gaps', () => {
    expect(responseText(['have been', ''])).toBe('have been · (nada)')
  })

  const now = new Date('2026-12-21T12:00:00Z')

  it.each([
    ['2026-12-16T10:00:00Z', 'miércoles 16'],
    ['2026-12-15T10:00:00Z', 'martes 15'],
    ['2026-12-14T10:00:00Z', 'lunes 14 de diciembre'],
    ['2026-12-02T10:00:00Z', 'miércoles 2 de diciembre'],
    ['2025-12-31T10:00:00Z', 'miércoles 31 de diciembre de 2025'],
  ])('names the day of %s', (finishedAt, day) => {
    expect(resultDay(finishedAt, 'UTC', now)).toBe(day)
  })

  it('takes the day in the time zone of the device', () => {
    expect(resultDay('2026-12-20T23:30:00Z', 'Europe/Madrid', now)).toBe('lunes 21')
  })
})

describe('confetti', () => {
  it('is the same forty pieces of the artboard', () => {
    expect(confetti).toHaveLength(40)
    expect(confetti[0]).toEqual({
      left: '0%',
      x: '-27px',
      rise: '-115px',
      fall: '179px',
      spin: '-260deg',
      width: 13,
      color: '#166534',
      delay: '647ms',
    })
    expect(new Set(confetti.map((piece) => piece.width))).toEqual(new Set([13, 8]))
  })
})
