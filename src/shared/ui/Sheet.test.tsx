import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { setReducedMotion } from '@/shared/test/matchMedia'
import { Sheet } from './Sheet'

function renderSheet(open: boolean, onClose = vi.fn()) {
  const view = render(
    <Sheet open={open} onClose={onClose} title="Nueva entrada">
      <p>Contenido</p>
    </Sheet>,
  )
  return { ...view, onClose }
}

describe('Sheet', () => {
  it('opens as a dialog named by its title', () => {
    renderSheet(true)

    expect(screen.getByRole('dialog', { name: 'Nueva entrada' })).toHaveAttribute('open')
  })

  it('stays closed until it is opened', () => {
    const { rerender, onClose } = renderSheet(false)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    rerender(
      <Sheet open onClose={onClose} title="Nueva entrada">
        <p>Contenido</p>
      </Sheet>,
    )

    expect(screen.getByRole('dialog', { name: 'Nueva entrada' })).toBeInTheDocument()
  })

  it('asks to close from the close button and from Escape', async () => {
    const { onClose } = renderSheet(true)

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))

    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('is a bottom sheet by default and takes the whole screen when it is full', () => {
    const { rerender, onClose } = renderSheet(true)
    expect(screen.getByRole('dialog').className).not.toMatch(/full/)

    rerender(
      <Sheet open onClose={onClose} title="Nueva entrada" size="full">
        <p>Contenido</p>
      </Sheet>,
    )

    expect(screen.getByRole('dialog').className).toMatch(/full/)
  })

  it('puts content in the header, can drop the close button and still closes with Escape', () => {
    const onClose = vi.fn()
    render(
      <Sheet
        open
        onClose={onClose}
        title="Nueva entrada"
        size="wide"
        showClose={false}
        headerAside={<span>Aparte</span>}
        headerNote={<p>Nota</p>}
      >
        <p>Contenido</p>
      </Sheet>,
    )

    expect(screen.getByText('Aparte')).toBeInTheDocument()
    expect(screen.getByText('Nota')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cerrar' })).not.toBeInTheDocument()
    expect(screen.getByRole('dialog').className).toMatch(/wide/)
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('names the close button as asked', async () => {
    const onClose = vi.fn()
    render(
      <Sheet open onClose={onClose} title="Completar" closeLabel="Cerrar y volver al resumen">
        <p>Contenido</p>
      </Sheet>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar y volver al resumen' }))

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('is tall with a fixed footer outside the scrolling content', () => {
    render(
      <Sheet open onClose={vi.fn()} title="Filtros" size="tall" footer={<button>Ver</button>}>
        <p>Contenido</p>
      </Sheet>,
    )

    const dialog = screen.getByRole('dialog', { name: 'Filtros' })
    expect(dialog.className).toMatch(/tall/)
    expect(screen.getByRole('button', { name: 'Ver' }).closest('footer')?.parentElement).toBe(
      dialog,
    )
  })

  describe('when it closes', () => {
    function closeSheet(content: (open: boolean) => ReactNode = () => <p>Contenido</p>) {
      const onClose = vi.fn()
      const { rerender } = render(
        <Sheet open onClose={onClose} title="Nueva entrada">
          {content(true)}
        </Sheet>,
      )
      const dialog = screen.getByRole('dialog', { hidden: true })
      rerender(
        <Sheet open={false} onClose={onClose} title="Nueva entrada">
          {content(false)}
        </Sheet>,
      )
      return dialog
    }

    it('slides out before closing the dialog', () => {
      vi.useFakeTimers()
      setReducedMotion(false)
      const dialog = closeSheet()

      expect(dialog).toHaveAttribute('open')
      expect(dialog).toHaveAttribute('data-closing')

      act(() => {
        vi.advanceTimersByTime(250)
      })

      expect(dialog).not.toHaveAttribute('open')
      expect(dialog).not.toHaveAttribute('data-closing')
      vi.useRealTimers()
    })

    it('closes as soon as its exit transition ends', () => {
      setReducedMotion(false)
      const dialog = closeSheet()

      fireEvent.transitionEnd(dialog)

      expect(dialog).not.toHaveAttribute('open')
    })

    it('keeps showing its content while it leaves', () => {
      setReducedMotion(false)
      const dialog = closeSheet((open) => open && <p>Formulario</p>)

      expect(screen.getByText('Formulario')).toBeInTheDocument()

      fireEvent.transitionEnd(dialog)

      expect(screen.queryByText('Formulario')).not.toBeInTheDocument()
    })

    it('closes at once with reduced motion', () => {
      const dialog = closeSheet()

      expect(dialog).not.toHaveAttribute('open')
      expect(dialog).not.toHaveAttribute('data-closing')
    })
  })
})
