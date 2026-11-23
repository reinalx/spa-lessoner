import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ClampedText } from './ClampedText'

function measuring(scrollHeight: number, clientHeight: number) {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(scrollHeight)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(clientHeight)
}

const LONG = 'Una explicación muy larga que no cabe en tres líneas.'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ClampedText', () => {
  it('shows the full text in a tooltip while the mouse is over a clamped text', async () => {
    measuring(100, 60)
    render(
      <ClampedText lines={3} tooltip={LONG}>
        {LONG}
      </ClampedText>,
    )
    const text = screen.getByText(LONG, { selector: 'span[tabindex]' })

    const user = userEvent.setup()
    await user.hover(text)
    expect(screen.getAllByText(LONG)).toHaveLength(2)

    await user.unhover(text)
    expect(screen.getAllByText(LONG)).toHaveLength(1)
  })

  it('opens on focus and closes on Escape or blur', async () => {
    measuring(100, 60)
    render(
      <ClampedText lines={3} tooltip={LONG}>
        {LONG}
      </ClampedText>,
    )
    const user = userEvent.setup()

    await user.tab()
    expect(screen.getAllByText(LONG)).toHaveLength(2)
    await user.keyboard('{Escape}')
    expect(screen.getAllByText(LONG)).toHaveLength(1)

    await user.tab({ shift: true })
    await user.tab()
    expect(screen.getAllByText(LONG)).toHaveLength(2)
    act(() => {
      screen.getByText(LONG, { selector: 'span[tabindex]' }).blur()
    })
    expect(screen.getAllByText(LONG)).toHaveLength(1)
  })

  it('hides the tooltip from screen readers because the full text is already in the page', async () => {
    measuring(100, 60)
    render(
      <ClampedText lines={3} tooltip={LONG}>
        {LONG}
      </ClampedText>,
    )

    await userEvent.setup().tab()

    const [, tooltip] = screen.getAllByText(LONG)
    expect(tooltip).toHaveAttribute('aria-hidden', 'true')
  })

  it('has neither tooltip nor focus when the text fits', () => {
    measuring(40, 40)
    render(
      <ClampedText lines={3} tooltip="Corto">
        Corto
      </ClampedText>,
    )

    fireEvent.mouseEnter(screen.getByText('Corto'))

    expect(screen.getAllByText('Corto')).toHaveLength(1)
    expect(screen.getByText('Corto')).not.toHaveAttribute('tabindex')
  })
})
