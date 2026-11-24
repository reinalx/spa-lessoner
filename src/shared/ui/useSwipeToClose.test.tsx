import { useRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useSwipeToClose } from './useSwipeToClose'

function Sheet({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const swipe = useSwipeToClose(ref, onClose)
  return (
    <section ref={ref} data-testid="sheet" {...swipe} style={{ height: '800px' }}>
      <header data-swipe-area="">
        <span>Cabecera</span>
        <button type="button">Cerrar</button>
      </header>
      <div>Cuerpo</div>
    </section>
  )
}

function pointer(type: string, clientY: number, timeStamp: number) {
  const event = new MouseEvent(type, { bubbles: true, clientY })
  Object.defineProperty(event, 'timeStamp', { value: timeStamp })
  return event
}

function drag(target: Element, from: number, to: number, milliseconds = 1000) {
  fireEvent(target, pointer('pointerdown', from, 100))
  fireEvent(target, pointer('pointermove', to, 100 + milliseconds / 2))
  fireEvent(target, pointer('pointerup', to, 100 + milliseconds))
}

function renderSheet() {
  const onClose = vi.fn()
  render(<Sheet onClose={onClose} />)
  const sheet = screen.getByTestId('sheet')
  Object.defineProperty(sheet, 'offsetHeight', { value: 800 })
  return { onClose, sheet }
}

describe('useSwipeToClose', () => {
  it('asks to close when the sheet is dragged down past 96 px from the header', () => {
    const { onClose } = renderSheet()

    drag(screen.getByText('Cabecera'), 100, 220)

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('puts the sheet back when it is released before the threshold', () => {
    const { onClose, sheet } = renderSheet()

    drag(screen.getByText('Cabecera'), 100, 140)

    expect(onClose).not.toHaveBeenCalled()
    expect(sheet.style.transform).toBe('')
  })

  it('follows the finger downwards but never above its place', () => {
    const { sheet } = renderSheet()
    const header = screen.getByText('Cabecera')

    fireEvent(header, pointer('pointerdown', 100, 100))
    fireEvent(header, pointer('pointermove', 130, 110))
    expect(sheet.style.transform).toBe('translateY(30px)')
    fireEvent(header, pointer('pointermove', 60, 120))
    expect(sheet.style.transform).toBe('')
  })

  it('does not start from the body nor from a button', () => {
    const { onClose } = renderSheet()

    drag(screen.getByText('Cuerpo'), 100, 400)
    drag(screen.getByRole('button', { name: 'Cerrar' }), 100, 400)

    expect(onClose).not.toHaveBeenCalled()
  })

  it('moves without animation when the user prefers reduced motion', () => {
    const { sheet } = renderSheet()

    drag(screen.getByText('Cabecera'), 100, 140)

    expect(sheet.style.transition).toBe('none')
  })
})
