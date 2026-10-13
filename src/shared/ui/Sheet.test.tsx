import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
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
})
