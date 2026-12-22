import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useKeyboardInset } from './useKeyboardInset'

const inset = () => document.documentElement.style.getPropertyValue('--keyboard-inset')

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useKeyboardInset', () => {
  it('follows how much of the page the keyboard covers, and cleans up', () => {
    const viewport = Object.assign(new EventTarget(), { height: 800, offsetTop: 0 })
    vi.stubGlobal('visualViewport', viewport)
    vi.stubGlobal('innerHeight', 800)

    const { unmount } = renderHook(() => {
      useKeyboardInset()
    })
    expect(inset()).toBe('0px')

    viewport.height = 500
    viewport.dispatchEvent(new Event('resize'))
    expect(inset()).toBe('300px')

    unmount()
    expect(inset()).toBe('')
  })
})
