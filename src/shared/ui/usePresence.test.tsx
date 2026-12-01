import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setReducedMotion } from '@/shared/test/matchMedia'
import { usePresence } from './usePresence'

describe('usePresence', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('keeps the element mounted while it leaves and unmounts it afterwards', () => {
    setReducedMotion(false)
    const { result, rerender } = renderHook(({ open }) => usePresence(open, 200), {
      initialProps: { open: true },
    })

    rerender({ open: false })
    expect(result.current).toBe(true)

    act(() => {
      vi.advanceTimersByTime(199)
    })
    expect(result.current).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe(false)
  })

  it('stays mounted when it opens again while leaving', () => {
    setReducedMotion(false)
    const { result, rerender } = renderHook(({ open }) => usePresence(open, 200), {
      initialProps: { open: true },
    })

    rerender({ open: false })
    act(() => {
      vi.advanceTimersByTime(100)
    })
    rerender({ open: true })
    act(() => {
      vi.advanceTimersByTime(200)
    })

    expect(result.current).toBe(true)
  })

  it('unmounts at once with reduced motion', () => {
    const { result, rerender } = renderHook(({ open }) => usePresence(open, 200), {
      initialProps: { open: true },
    })

    rerender({ open: false })

    expect(result.current).toBe(false)
  })
})
