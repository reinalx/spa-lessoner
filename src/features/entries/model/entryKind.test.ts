import { describe, expect, it } from 'vitest'
import { entry } from '../testing/entriesHandlers'
import { entryKind } from './entryKind'

describe('entryKind', () => {
  it('counts every entry as an error while entries have no type', () => {
    expect(entryKind(entry())).toBe('error')
  })
})
