import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCountdown } from './useCountdown'

describe('useCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('is at zero until it starts', () => {
    const { result } = renderHook(() => useCountdown())

    expect(result.current.secondsLeft).toBe(0)
  })

  it('counts down from the seconds it started with, once per second', () => {
    const { result } = renderHook(() => useCountdown())

    act(() => {
      result.current.start(900)
    })
    expect(result.current.secondsLeft).toBe(900)

    act(() => {
      vi.advanceTimersByTime(28_000)
    })
    expect(result.current.secondsLeft).toBe(872)
  })

  it('stops at zero', () => {
    const { result } = renderHook(() => useCountdown())

    act(() => {
      result.current.start(3)
    })
    act(() => {
      vi.advanceTimersByTime(10_000)
    })

    expect(result.current.secondsLeft).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('restarts with a new lock', () => {
    const { result } = renderHook(() => useCountdown())

    act(() => {
      result.current.start(5)
    })
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    act(() => {
      result.current.start(900)
    })

    expect(result.current.secondsLeft).toBe(900)
  })
})
