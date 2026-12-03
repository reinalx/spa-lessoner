import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RefreshButton } from './RefreshButton'
import { useRefresh } from './useRefresh'

describe('RefreshButton', () => {
  it('refreshes on click and says when it is busy', async () => {
    const onRefresh = vi.fn()
    const { rerender } = render(<RefreshButton refreshing={false} onRefresh={onRefresh} />)

    const button = screen.getByRole('button', { name: 'Recargar' })
    await userEvent.click(button)
    expect(onRefresh).toHaveBeenCalledOnce()
    expect(button).toHaveAttribute('aria-busy', 'false')
    expect(button).toHaveAttribute('title', 'Recargar')

    rerender(<RefreshButton refreshing onRefresh={onRefresh} />)
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toHaveAttribute('title', 'Recargando…')
  })
})

describe('useRefresh', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('stays refreshing for at least 500 ms and ignores a second call meanwhile', async () => {
    vi.useFakeTimers()
    const refetch = vi.fn(() => Promise.resolve())
    const { result } = renderHook(() => useRefresh(refetch))

    let done: Promise<void> | undefined
    act(() => {
      done = result.current.refresh()
      void result.current.refresh()
    })
    expect(result.current.refreshing).toBe(true)
    expect(refetch).toHaveBeenCalledOnce()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(499)
    })
    expect(result.current.refreshing).toBe(true)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1)
      await done
    })
    expect(result.current.refreshing).toBe(false)
  })
})
