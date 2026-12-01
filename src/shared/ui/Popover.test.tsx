import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { setReducedMotion } from '@/shared/test/matchMedia'
import { Popover } from './Popover'

function Example() {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  return (
    <>
      <Popover
        open={open}
        onClose={() => {
          setOpen(false)
        }}
        returnFocusTo={trigger}
        role="dialog"
        aria-label="Opciones"
        anchor={
          <button
            ref={trigger}
            type="button"
            onClick={() => {
              setOpen(true)
            }}
          >
            Abrir
          </button>
        }
      >
        <button type="button">Dentro</button>
      </Popover>
      <button type="button">Fuera</button>
    </>
  )
}

const panel = () => screen.queryByRole('dialog', { name: 'Opciones' })

describe('Popover', () => {
  it('shows its content only while open', async () => {
    const user = userEvent.setup()
    render(<Example />)
    expect(panel()).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Abrir' }))

    expect(panel()).toBeInTheDocument()
  })

  it('closes when pressing outside of it, and not when pressing inside', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole('button', { name: 'Abrir' }))

    await user.click(screen.getByRole('button', { name: 'Dentro' }))
    expect(panel()).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Fuera' }))
    expect(panel()).not.toBeInTheDocument()
  })

  it('closes with Escape and gives the focus back to the trigger', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    screen.getByRole('button', { name: 'Dentro' }).focus()

    await user.keyboard('{Escape}')

    expect(panel()).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir' })).toHaveFocus()
  })

  it('closes with Tab', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    screen.getByRole('button', { name: 'Dentro' }).focus()

    await user.tab()

    expect(panel()).not.toBeInTheDocument()
  })

  it('leaves in 120 ms without taking focus or clicks', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    setReducedMotion(false)
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    render(<Example />)
    await user.click(screen.getByRole('button', { name: 'Abrir' }))

    await user.click(screen.getByRole('button', { name: 'Fuera' }))

    const leaving = screen.getByText('Dentro').parentElement
    expect(leaving).toHaveAttribute('data-state', 'closed')
    expect(leaving).toHaveAttribute('inert')
    act(() => {
      vi.advanceTimersByTime(120)
    })
    expect(screen.queryByText('Dentro')).not.toBeInTheDocument()
    vi.useRealTimers()
  })
})
