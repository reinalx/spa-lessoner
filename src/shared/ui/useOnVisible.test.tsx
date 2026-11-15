import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { isObserved, reveal } from '@/shared/test/intersectionObserver'
import { useOnVisible } from './useOnVisible'

function Sentinel({ onVisible }: { onVisible: () => void }) {
  const ref = useOnVisible(onVisible)
  return <div ref={ref} data-testid="sentinel" />
}

describe('useOnVisible', () => {
  it('calls back when the element becomes visible, not when it leaves', () => {
    const onVisible = vi.fn()
    const { getByTestId } = render(<Sentinel onVisible={onVisible} />)

    reveal(getByTestId('sentinel'), false)
    expect(onVisible).not.toHaveBeenCalled()

    reveal(getByTestId('sentinel'))
    expect(onVisible).toHaveBeenCalledTimes(1)
  })

  it('calls the latest callback without observing again', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { getByTestId, rerender } = render(<Sentinel onVisible={first} />)
    const sentinel = getByTestId('sentinel')

    rerender(<Sentinel onVisible={second} />)
    reveal(sentinel)

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
    expect(getByTestId('sentinel')).toBe(sentinel)
  })

  it('stops observing when the element unmounts', () => {
    const { getByTestId, unmount } = render(<Sentinel onVisible={vi.fn()} />)
    const sentinel = getByTestId('sentinel')
    expect(isObserved(sentinel)).toBe(true)

    unmount()

    expect(isObserved(sentinel)).toBe(false)
  })
})
