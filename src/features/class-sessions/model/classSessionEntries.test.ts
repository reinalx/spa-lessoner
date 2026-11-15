import { describe, expect, it } from 'vitest'
import { entry } from '@/features/entries'
import { classSessionEntries } from '../testing/classSessionHandlers'
import { countLabel, withSavedEntry } from './classSessionEntries'

describe('withSavedEntry', () => {
  it('puts the entry first and counts one more error', () => {
    const older = entry()
    const saved = entry()

    const result = withSavedEntry(classSessionEntries([older]), saved)

    expect(result.entries).toEqual([saved, older])
    expect(result.errorCount).toBe(2)
    expect(result.improvementCount).toBe(0)
  })

  it('does not add an entry that is already there', () => {
    const existing = entry()
    const data = classSessionEntries([existing])

    expect(withSavedEntry(data, existing)).toBe(data)
  })
})

describe('countLabel', () => {
  it.each([
    [1, 'error', '1 error'],
    [2, 'error', '2 errores'],
    [0, 'error', '0 errores'],
    [1, 'improvement', '1 mejora'],
    [0, 'improvement', '0 mejoras'],
  ] as const)('writes %s %s as "%s"', (count, kind, label) => {
    expect(countLabel(count, kind)).toBe(label)
  })
})
