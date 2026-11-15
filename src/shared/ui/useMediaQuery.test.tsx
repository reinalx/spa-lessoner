import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { setViewport } from '@/shared/test/matchMedia'
import { useMediaQuery } from './useMediaQuery'

describe('useMediaQuery', () => {
  it('is false on a phone and true on a desktop width', () => {
    const { result } = renderHook(() => useMediaQuery('(min-width: 900px)'))

    expect(result.current).toBe(false)

    act(() => {
      setViewport('desktop')
    })

    expect(result.current).toBe(true)
  })

  it('follows the width back to a phone', () => {
    setViewport('desktop')
    const { result } = renderHook(() => useMediaQuery('(min-width: 900px)'))
    expect(result.current).toBe(true)

    act(() => {
      setViewport('mobile')
    })

    expect(result.current).toBe(false)
  })

  it('matches the queries it does not measure', () => {
    const { result } = renderHook(() => useMediaQuery('(prefers-reduced-motion: reduce)'))

    expect(result.current).toBe(true)
  })
})
