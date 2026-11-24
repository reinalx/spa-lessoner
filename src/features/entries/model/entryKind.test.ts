import { describe, expect, it } from 'vitest'
import { entry } from '../testing/entriesHandlers'
import { entryKind } from './entryKind'

describe('entryKind', () => {
  it('reads the type of the entry', () => {
    expect(entryKind(entry({ type: 'ERROR' }))).toBe('error')
    expect(entryKind(entry({ type: 'IMPROVEMENT' }))).toBe('improvement')
  })
})
