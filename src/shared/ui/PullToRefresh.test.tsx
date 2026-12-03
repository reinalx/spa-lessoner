import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PullToRefresh } from './PullToRefresh'

function pull(distance: number, { from = window }: { from?: Window | Element } = {}) {
  fireEvent.touchStart(from, { touches: [{ clientY: 100 }] })
  fireEvent.touchMove(from, { touches: [{ clientY: 100 + distance / 2 }] })
  fireEvent.touchMove(from, { touches: [{ clientY: 100 + distance }] })
  fireEvent.touchEnd(from, { touches: [] })
}

function renderPull(onRefresh = vi.fn(() => Promise.resolve())) {
  render(
    <PullToRefresh onRefresh={onRefresh}>
      <p>Lista</p>
    </PullToRefresh>,
  )
  return onRefresh
}

describe('PullToRefresh', () => {
  afterEach(() => {
    window.scrollY = 0
  })

  it('refreshes when pulled past the threshold from the top', async () => {
    let finish: (() => void) | undefined
    const onRefresh = renderPull(vi.fn(() => new Promise<void>((resolve) => (finish = resolve))))

    pull(160)

    expect(onRefresh).toHaveBeenCalledOnce()
    expect(await screen.findByRole('status')).toHaveTextContent('Recargando…')
    await act(async () => {
      finish?.()
      await Promise.resolve()
    })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('does nothing when released before the threshold', () => {
    const onRefresh = renderPull()

    pull(40)

    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('leaves a scrolled list alone', () => {
    const onRefresh = renderPull()
    window.scrollY = 300

    pull(160)

    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('ignores pulls inside a dialog and stops the browser from refreshing the page', () => {
    const onRefresh = renderPull()
    const dialog = document.createElement('dialog')
    document.body.append(dialog)

    pull(160, { from: dialog })

    expect(onRefresh).not.toHaveBeenCalled()
    expect(document.documentElement.style.overscrollBehaviorY).toBe('contain')
    dialog.remove()
  })
})
