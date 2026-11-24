import { useEffect } from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useToast, type ToastApi, type ToastOptions } from './toastContext'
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

  it('replaces the shown toast with the same key and restarts its time', () => {
    const toast = renderWithToastApi()

    act(() => {
      toast.current?.show({ key: 'deletion', message: 'Entrada A eliminada', duration: 6000 })
    })
    act(() => {
      vi.advanceTimersByTime(4000)
    })
    act(() => {
      toast.current?.show({ key: 'deletion', message: 'Entrada B eliminada', duration: 6000 })
    })

    expect(screen.queryByText('Entrada A eliminada')).not.toBeInTheDocument()
    expect(screen.getByText('Entrada B eliminada')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(4000)
    })
    expect(screen.getByText('Entrada B eliminada')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.queryByText('Entrada B eliminada')).not.toBeInTheDocument()
  })

  it('stacks toasts without a key', () => {
    const toast = renderWithToastApi()

    act(() => {
      toast.current?.show({ message: 'Cambios guardados.' })
      toast.current?.show({ message: 'Movida a la clase de hoy' })
    })

    expect(screen.getByText('Cambios guardados.')).toBeInTheDocument()
    expect(screen.getByText('Movida a la clase de hoy')).toBeInTheDocument()
  })

  it('announces an error toast as an alert', () => {
    const toast = renderWithToastApi()

    act(() => {
      toast.current?.show({
        tone: 'error',
        message: 'No se ha podido eliminar. La entrada sigue ahí.',
        action: { label: 'Reintentar', onClick: vi.fn() },
      })
    })

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se ha podido eliminar. La entrada sigue ahí.',
    )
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

function renderWithToastApi() {
  const toast: { current: ToastApi | null } = { current: null }
  render(
    <ToastProvider>
      <Capture
        onApi={(api) => {
          toast.current = api
        }}
      />
    </ToastProvider>,
  )
  return toast
}

function Capture({ onApi }: { onApi: (api: ToastApi) => void }) {
  const api = useToast()
  useEffect(() => {
    onApi(api)
  }, [api, onApi])
  return null
}
