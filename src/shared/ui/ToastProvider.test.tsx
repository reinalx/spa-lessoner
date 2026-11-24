import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useToast, type ToastOptions } from './toastContext'
import { ToastProvider } from './ToastProvider'

function Trigger({ options }: { options: ToastOptions }) {
  const toast = useToast()
  return (
    <button
      type="button"
      onClick={() => {
        toast.show(options)
      }}
    >
      Avisar
    </button>
  )
}

function renderWithToasts(options: ToastOptions) {
  render(
    <ToastProvider>
      <Trigger options={options} />
    </ToastProvider>,
  )
}

describe('ToastProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('announces the message and hides it after its duration', async () => {
    renderWithToasts({ message: 'Guardado en la clase de hoy', duration: 3000 })

    await userEvent.click(screen.getByRole('button', { name: 'Avisar' }))
    expect(screen.getByRole('status')).toHaveTextContent('Guardado en la clase de hoy')

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(screen.queryByText('Guardado en la clase de hoy')).not.toBeInTheDocument()
  })

  it('runs its action and closes', async () => {
    const undo = vi.fn()
    renderWithToasts({ message: 'Entrada eliminada', action: { label: 'Deshacer', onClick: undo } })

    await userEvent.click(screen.getByRole('button', { name: 'Avisar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Deshacer' }))

    expect(undo).toHaveBeenCalledOnce()
    expect(screen.queryByText('Entrada eliminada')).not.toBeInTheDocument()
  })
})

describe('ToastProvider icon', () => {
  it('draws the icon before the message only when one is given', async () => {
    renderWithToasts({ message: 'Entrada completada', tone: 'success', icon: 'check' })

    await userEvent.click(screen.getByRole('button', { name: 'Avisar' }))

    expect(screen.getByRole('status').querySelector('svg')).toBeInTheDocument()
  })

  it('draws no icon by default', async () => {
    renderWithToasts({ message: 'Guardado' })

    await userEvent.click(screen.getByRole('button', { name: 'Avisar' }))

    expect(screen.getByRole('status').querySelector('svg')).not.toBeInTheDocument()
  })
})
