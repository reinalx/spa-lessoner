import { describe, expect, it } from 'vitest'
import { CATALOG } from '../testing/tagsHandlers'
import { visibleTags } from './visibleTags'

const names = (tags: readonly { name: string }[]) => tags.map(({ name }) => name)

describe('visibleTags', () => {
  it('shows the first six of the server order', () => {
    expect(visibleTags(CATALOG, [], false)).toEqual(CATALOG.slice(0, 6))
  })

  it('shows all of them once expanded', () => {
    expect(visibleTags(CATALOG, [], true)).toEqual(CATALOG)
  })

  it('adds the selected ones that are not among the first, in their place', () => {
    const eleventh = CATALOG[10]
    if (!eleventh) throw new Error('The catalog has fewer than eleven tags')

    const shown = visibleTags(CATALOG, [eleventh.id], false)

    expect(shown).toHaveLength(7)
    expect(shown.at(-1)).toBe(eleventh)
    expect(names(shown.slice(0, 6))).toEqual(names(CATALOG.slice(0, 6)))
  })

  it('shows everything when there are no more than the limit', () => {
    const few = CATALOG.slice(0, 4)

    expect(visibleTags(few, [], false)).toEqual(few)
  })

  it('ignores selected ids that are not in the catalog', () => {
    expect(visibleTags(CATALOG, ['gone'], false)).toHaveLength(6)
  })
})
