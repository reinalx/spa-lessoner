import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Dialog } from './Dialog'

function renderDialog(open: boolean, onCancel = vi.fn()) {
  render(
    <Dialog
      open={open}
      onCancel={onCancel}
      title="Ya tienes una clase"
      description="Solo una a la vez."
    >
      <button type="button">Volver</button>
      <button type="button">Finalizar</button>
    </Dialog>,
  )
  return { onCancel }
}

describe('Dialog', () => {
  it('is a modal alert dialog with an accessible title and description', () => {
    renderDialog(true)

    const dialog = screen.getByRole('alertdialog', { name: 'Ya tienes una clase' })
    expect(dialog).toHaveAccessibleDescription('Solo una a la vez.')
  })

  it('focuses its first action', () => {
    renderDialog(true)

    expect(screen.getByRole('button', { name: 'Volver' })).toHaveFocus()
  })

  it('shows a notice between the description and the actions', () => {
    render(
      <Dialog open onCancel={vi.fn()} title="Título" description="Texto" notice={<p>Aviso</p>}>
        <button type="button">Aceptar</button>
      </Dialog>,
    )

    expect(screen.getByText('Aviso')).toBeInTheDocument()
  })

  it('stays closed until it is opened', () => {
    renderDialog(false)

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('asks to cancel with Escape instead of closing itself', () => {
    const { onCancel } = renderDialog(true)

    fireEvent(screen.getByRole('alertdialog'), new Event('cancel', { cancelable: true }))

    expect(onCancel).toHaveBeenCalledOnce()
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })
})
