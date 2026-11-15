import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useNewlyAdded } from './useNewlyAdded'

describe('useNewlyAdded', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not highlight what was there on the first load', () => {
    const { result } = renderHook(() => useNewlyAdded(['a', 'b']))

    expect(result.current.size).toBe(0)
  })

  it('highlights an id that appears later and lets go of it after 4 seconds', () => {
    const { result, rerender } = renderHook(({ ids }) => useNewlyAdded(ids), {
      initialProps: { ids: ['a', 'b'] },
    })

    rerender({ ids: ['c', 'a', 'b'] })

    expect([...result.current]).toEqual(['c'])

    act(() => {
      vi.advanceTimersByTime(3999)
    })
    expect([...result.current]).toEqual(['c'])

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current.size).toBe(0)
  })

  it('does not highlight an id again once it has been seen', () => {
    const { result, rerender } = renderHook(({ ids }) => useNewlyAdded(ids), {
      initialProps: { ids: ['a'] },
    })
    rerender({ ids: ['b', 'a'] })
    act(() => {
      vi.advanceTimersByTime(4000)
    })

    rerender({ ids: ['b', 'a'] })
    rerender({ ids: ['a', 'b'] })

    expect(result.current.size).toBe(0)
  })
})
