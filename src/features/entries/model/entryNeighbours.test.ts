import { describe, expect, it } from 'vitest'
import { entry } from '../testing/entriesHandlers'
import { neighbours } from './entryNeighbours'

const [first, second, third] = [entry(), entry(), entry()]
const list = [first, second, third]

describe('neighbours', () => {
  it('finds the previous and the next entry of the list', () => {
    expect(neighbours(list, second.id)).toEqual({
      previous: first.id,
      next: third.id,
      isLast: false,
    })
  })

  it('has no previous entry for the first one', () => {
    expect(neighbours(list, first.id).previous).toBeUndefined()
  })

  it('has no next entry for the last one and says so', () => {
    expect(neighbours(list, third.id)).toEqual({
      previous: second.id,
      next: undefined,
      isLast: true,
    })
  })

  it('has neither neighbour for an entry that is not in the list', () => {
    expect(neighbours(list, 'other')).toEqual({ isLast: false })
  })
})
