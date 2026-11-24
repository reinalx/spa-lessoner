import { describe, expect, it } from 'vitest'
import { entry } from '@/features/entries'
import { tagNamed } from '@/features/tags'
import { classSessionEntries, classSessionSummary } from '../testing/classSessionHandlers'
import { pendingLabel, topTagBars, withEditedEntry, withPendingChange } from './classSessionSummary'

describe('pendingLabel', () => {
  it('uses the singular for one', () => {
    expect(pendingLabel(1)).toEqual({
      title: '1 entrada pendiente',
      hint: 'Le falta la explicación o las etiquetas. Mejor ahora, que aún te acuerdas.',
    })
  })

  it('uses the plural for more', () => {
    expect(pendingLabel(2)).toEqual({
      title: '2 entradas pendientes',
      hint: 'Les falta la explicación o las etiquetas. Mejor ahora, que aún te acuerdas.',
    })
  })
})

describe('topTagBars', () => {
  it('sizes every bar against the most repeated tag', () => {
    const bars = topTagBars([
      { tag: tagNamed('Gramática'), count: 2 },
      { tag: tagNamed('Preposiciones'), count: 1 },
      { tag: tagNamed('Traducción literal'), count: 1 },
    ])

    expect(bars.map(({ count, width }) => [count, width])).toEqual([
      [2, 100],
      [1, 50],
      [1, 50],
    ])
  })

  it('has no bars without tags', () => {
    expect(topTagBars([])).toEqual([])
  })
})

describe('withEditedEntry', () => {
  const first = entry({ pending: true })
  const second = entry({ pending: true })

  it('replaces the edited entry and keeps the order', () => {
    const edited = { ...first, explanation: 'Why', pending: false }

    const { entries } = withEditedEntry(classSessionEntries([first, second]), edited)

    expect(entries).toEqual([edited, second])
  })
})

describe('counters when the type changes', () => {
  it('moves one entry from errors to improvements in the entries and the summary', () => {
    const error = entry()
    const improvement = { ...error, type: 'IMPROVEMENT' as const }
    const data = classSessionEntries([error, entry()])

    const edited = withEditedEntry(data, improvement)
    const summary = withPendingChange(
      classSessionSummary({ errorCount: 2, improvementCount: 0 }),
      error,
      improvement,
    )

    expect([edited.errorCount, edited.improvementCount]).toEqual([1, 1])
    expect([summary.errorCount, summary.improvementCount]).toEqual([1, 1])
  })

  it('leaves the counters alone when the type does not change', () => {
    const error = entry()
    const data = classSessionEntries([error])

    expect(withEditedEntry(data, { ...error, explanation: 'Why' }).errorCount).toBe(1)
  })
})

describe('withPendingChange', () => {
  const pending = entry({ pending: true })
  const summary = classSessionSummary({ pendingCount: 2 })

  it('has one pending entry less when an entry is completed', () => {
    expect(withPendingChange(summary, pending, { ...pending, pending: false }).pendingCount).toBe(1)
  })

  it('has one more when an entry stops being complete', () => {
    const complete = entry({ pending: false })

    expect(withPendingChange(summary, complete, { ...complete, pending: true }).pendingCount).toBe(
      3,
    )
  })

  it('does not change when the entry stays as it was', () => {
    expect(withPendingChange(summary, pending, pending)).toBe(summary)
  })

  it('does not change when the previous entry is unknown', () => {
    expect(withPendingChange(summary, undefined, { ...pending, pending: false })).toBe(summary)
  })
})
